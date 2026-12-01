import { NextResponse, type NextRequest } from "next/server";
import { isEmailEnabled, isValidEmail, sendLicenseEmail } from "@/lib/email";
import { linkPaymentToEmail, normalizeEmail } from "@/lib/emailIndex";
import { getLicenseSecrets } from "@/lib/license";
import { getMessageStore, isRateLimited } from "@/lib/messageStore";
import { displayCodeForPayment } from "@/lib/purchase";
import { paymentForPurchaseCode } from "@/lib/shortCode";
import { getSiteOrigin } from "@/lib/siteUrl";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const store = await getMessageStore();
  const secret = process.env.LICENSE_SECRET;

  if (!store || !secret || !isEmailEnabled()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as {
    code?: unknown;
    email?: unknown;
  } | null;

  const code =
    typeof body?.code === "string" ? body.code.trim().slice(0, 80) : "";
  const email =
    typeof body?.email === "string" ? normalizeEmail(body.email) : "";

  if (!code || !isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "input" }, { status: 400 });
  }

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";

  if (await isRateLimited(store, `link:${ip}`)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const paymentId = await paymentForPurchaseCode(
    store,
    code,
    getLicenseSecrets(),
  );
  const displayCode = paymentId ? await displayCodeForPayment(paymentId) : null;

  if (!paymentId || !displayCode) {
    return NextResponse.json({ ok: false, error: "code" }, { status: 400 });
  }

  await linkPaymentToEmail(store, email, paymentId, secret);

  const sent = await sendLicenseEmail({
    to: email,
    code: displayCode,
    origin: getSiteOrigin(request.nextUrl.origin),
  });

  return NextResponse.json({ ok: true, sent });
}
