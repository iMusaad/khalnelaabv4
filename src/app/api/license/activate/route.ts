import { NextResponse, type NextRequest } from "next/server";
import { grantAccess } from "@/lib/access";
import { claimDevice } from "@/lib/devices";
import { normalizeGiftCode, redeemGift } from "@/lib/giftStore";
import {
  createLicenseCode,
  getLicenseSecrets,
  randomId,
  verifyLicenseCode,
} from "@/lib/license";
import { LICENSE_COOKIE, licenseCookieOptions } from "@/lib/licenseCookie";
import { getMessageStore } from "@/lib/messageStore";
import { licenseForPayment } from "@/lib/purchase";
import { clientIp, overLimit } from "@/lib/rateLimit";
import { normalizeShortCode, paymentForShortCode } from "@/lib/shortCode";

export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;

async function redeemShortGift(input: string) {
  const raw = normalizeGiftCode(input);
  const secret = process.env.GIFT_SECRET;

  if (!raw || !secret) {
    return null;
  }

  const store = await getMessageStore();

  if (!store) {
    return null;
  }

  const gift = await redeemGift(store, raw);

  if (!gift) {
    return null;
  }

  const expiresAt = gift.expiresAt ? new Date(gift.expiresAt) : null;

  return createLicenseCode({
    type: "gift",
    id: randomId(),
    secret,
    validDays: expiresAt
      ? Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / DAY_MS))
      : undefined,
  });
}

async function purchaseCodeFromShort(input: string) {
  if (!normalizeShortCode(input)) {
    return null;
  }

  const store = await getMessageStore();
  const paymentId = store ? await paymentForShortCode(store, input) : null;

  return paymentId ? licenseForPayment(paymentId) : null;
}

export async function POST(request: NextRequest) {
  if (await overLimit("ACTIVATE_LIMITER", `activate:${clientIp(request)}`)) {
    return NextResponse.json({ ok: false, reason: "busy" }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    code?: unknown;
  } | null;

  const input = typeof body?.code === "string" ? body.code.slice(0, 80) : "";

  const purchaseCode = await purchaseCodeFromShort(input);
  const gift = purchaseCode ? null : await redeemShortGift(input);
  const code = gift ?? purchaseCode ?? input.trim().toUpperCase();
  const check = await verifyLicenseCode(code, getLicenseSecrets());

  if (!check.valid) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const device = await claimDevice(request, check.id);

  if (!device.allowed) {
    return NextResponse.json({ ok: false, reason: "devices" }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    LICENSE_COOKIE,
    code,
    licenseCookieOptions(check.expiresAt),
  );
  await grantAccess(response, check, device.deviceId);

  return response;
}
