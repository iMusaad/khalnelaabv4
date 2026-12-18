import { NextResponse, type NextRequest } from "next/server";
import { isValidEmail, sendLicenseEmail } from "@/lib/email";
import { linkPaymentToEmail } from "@/lib/emailIndex";
import { getMessageStore } from "@/lib/messageStore";
import {
  isPaidPurchaseWithReferral,
  purchaseQty,
  type MoyasarPayment,
} from "@/lib/payment";
import { recordReferralSale } from "@/lib/referral";
import { recordSale } from "@/lib/money";
import { recordPaymentFailure } from "@/lib/paymentFailure";
import { savePayment, webhookSecretMatches } from "@/lib/paymentStore";
import { displayCodeForPayment, giftCodesForPayment } from "@/lib/purchase";
import { getSiteOrigin } from "@/lib/siteUrl";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const raw = (await request.text().catch(() => "")).slice(0, 4000);

  let body: {
    type?: unknown;
    secret_token?: unknown;
    data?: MoyasarPayment;
  } | null = null;

  try {
    body = JSON.parse(raw);
  } catch {}

  const isFailedEvent =
    body?.type === "payment_failed" && typeof body.data?.id === "string";

  const isPaymentEvent =
    body?.type === "payment_paid" && typeof body.data?.id === "string";

  const isVerification = body?.type === "webhook_verification";

  if (!isPaymentEvent && !isVerification && !isFailedEvent) {
    return NextResponse.json({ ok: true });
  }

  if (!webhookSecretMatches(body?.secret_token)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  if (isVerification) {
    const store = await getMessageStore();

    await store?.put(
      "hook:last",
      JSON.stringify({
        at: new Date().toISOString(),
        body: JSON.stringify(
          { ...body, secret_token: undefined },
          null,
          1,
        ).slice(0, 2000),
      }),
      { expirationTtl: 60 * 60 * 24 * 7 },
    );

    return NextResponse.json({ ok: true });
  }

  const payment = body?.data;

  if (!payment) {
    return NextResponse.json({ ok: true });
  }

  const store = await getMessageStore();

  if (!store) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  if (isFailedEvent) {
    await recordPaymentFailure(store, payment).catch(() => {});
    return NextResponse.json({ ok: true });
  }

  if (!(await isPaidPurchaseWithReferral(payment, store))) {
    return NextResponse.json({ ok: true });
  }

  await savePayment(store, payment);
  await recordSale(store, payment).catch(() => {});

  if (payment.metadata?.ref) {
    await recordReferralSale(
      store,
      payment.id,
      payment.metadata.ref,
      purchaseQty(payment),
    );
  }

  const email = payment.metadata?.email;
  const licenseSecret = process.env.LICENSE_SECRET;

  if (email && isValidEmail(email) && licenseSecret) {
    await linkPaymentToEmail(store, email, payment.id, licenseSecret);
  }
  const code = await displayCodeForPayment(payment.id);

  if (email && code) {
    await sendLicenseEmail({
      to: email,
      code,
      giftCodes: await giftCodesForPayment(payment),
      origin: getSiteOrigin(request.nextUrl.origin),
    });
  }

  return NextResponse.json({ ok: true });
}
