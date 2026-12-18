import { NextResponse, type NextRequest } from "next/server";
import { grantAccess } from "@/lib/access";
import { claimDevice } from "@/lib/devices";
import { isValidEmail, sendLicenseEmail } from "@/lib/email";
import { linkPaymentToEmail } from "@/lib/emailIndex";
import { LICENSE_COOKIE, LICENSE_COOKIE_OPTIONS } from "@/lib/licenseCookie";
import { PURCHASE_COOKIE } from "@/lib/purchaseEvent";
import { getMessageStore } from "@/lib/messageStore";
import { fetchMoyasarPayment, isValidPaymentId } from "@/lib/payment";
import { recordPaymentFailure } from "@/lib/paymentFailure";
import {
  canConfirmPayments,
  displayCodeForPayment,
  findPaidPayment,
  giftCodesForPayment,
  licenseForPayment,
  licenseIdForPayment,
} from "@/lib/purchase";
import { getSiteOrigin } from "@/lib/siteUrl";

export const dynamic = "force-dynamic";

function redirectTo(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
}

export async function GET(request: NextRequest) {
  const paymentId = request.nextUrl.searchParams.get("id") ?? "";
  const status = request.nextUrl.searchParams.get("status");
  const from = request.nextUrl.searchParams.get("from");
  const restore = from === "restore";
  const failedPath = restore ? "/unlock?error=payment" : "/buy?error=payment";

  if (!process.env.LICENSE_SECRET || !canConfirmPayments()) {
    return redirectTo(request, "/buy?error=config");
  }

  if (!isValidPaymentId(paymentId)) {
    return redirectTo(request, failedPath);
  }

  if (status && status !== "paid") {
    const store = await getMessageStore();
    const failed = store ? await fetchMoyasarPayment(paymentId) : null;

    if (store && failed) {
      await recordPaymentFailure(store, failed).catch(() => {});
    }

    return redirectTo(request, failedPath);
  }

  const payment = await findPaidPayment(paymentId);

  if (!payment) {
    const params = new URLSearchParams({ id: paymentId });

    if (restore) {
      params.set("from", "restore");
    }

    return redirectTo(request, `/buy/pending?${params}`);
  }

  const code = await licenseForPayment(payment.id);
  const licenseId = await licenseIdForPayment(payment.id);

  if (!code || !licenseId) {
    return redirectTo(request, "/buy?error=config");
  }

  const device = await claimDevice(request, licenseId);

  if (!device.allowed) {
    return redirectTo(request, "/unlock?error=devices");
  }

  const email = payment.metadata?.email;
  const store = await getMessageStore();

  if (email && isValidEmail(email) && store && !restore) {
    await linkPaymentToEmail(
      store,
      email,
      payment.id,
      process.env.LICENSE_SECRET,
    ).catch(() => {});
  }

  const displayCode = await displayCodeForPayment(payment.id);

  if (email && displayCode && !restore && !process.env.MOYASAR_WEBHOOK_SECRET) {
    await sendLicenseEmail({
      to: email,
      code: displayCode,
      giftCodes: await giftCodesForPayment(payment),
      origin: getSiteOrigin(request.nextUrl.origin),
    });
  }

  const response = redirectTo(request, "/buy/success");
  response.cookies.set(LICENSE_COOKIE, code, LICENSE_COOKIE_OPTIONS);

  if (!restore) {
    response.cookies.set(PURCHASE_COOKIE, `${payment.id}.${payment.amount}`, {
      path: "/",
      maxAge: 60 * 10,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
  }
  await grantAccess(
    response,
    { type: "purchase", id: licenseId, expiresAt: null },
    device.deviceId,
  );

  return response;
}
