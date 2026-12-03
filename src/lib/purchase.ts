import { getMessageStore } from "@/lib/messageStore";
import { createLicenseCode, derivePurchaseId, toHex } from "@/lib/license";
import {
  fetchMoyasarPayment,
  isPaidPurchaseWithReferral,
  purchaseQty,
  type MoyasarPayment,
} from "@/lib/payment";
import { recordSale } from "@/lib/money";
import { getStoredPayment } from "@/lib/paymentStore";
import { recordReferralSale } from "@/lib/referral";
import { ensureShortCode } from "@/lib/shortCode";

export async function findPaidPayment(
  id: string,
): Promise<MoyasarPayment | null> {
  const store = await getMessageStore();

  if (store) {
    const stored = await getStoredPayment(store, id);

    if (stored && (await isPaidPurchaseWithReferral(stored, store))) {
      return stored;
    }
  }

  const fetched = await fetchMoyasarPayment(id);

  if (!fetched || !(await isPaidPurchaseWithReferral(fetched, store))) {
    return null;
  }

  if (store && fetched.metadata?.ref) {
    await recordReferralSale(
      store,
      fetched.id,
      fetched.metadata.ref,
      purchaseQty(fetched),
    );
  }

  if (store) {
    await recordSale(store, fetched).catch(() => {});
  }

  return fetched;
}

export async function licenseForPayment(paymentId: string) {
  const secret = process.env.LICENSE_SECRET;

  if (!secret) {
    return null;
  }

  return createLicenseCode({
    type: "purchase",
    id: await derivePurchaseId(secret, paymentId),
    secret,
  });
}

export async function licenseIdForPayment(paymentId: string) {
  const secret = process.env.LICENSE_SECRET;

  return secret ? toHex(await derivePurchaseId(secret, paymentId)) : null;
}

export async function displayCodeForPayment(paymentId: string) {
  const store = await getMessageStore();
  const licenseId = await licenseIdForPayment(paymentId);

  if (store && licenseId) {
    return ensureShortCode(store, paymentId, licenseId);
  }

  return licenseForPayment(paymentId);
}

export function canConfirmPayments() {
  return Boolean(
    process.env.MOYASAR_SECRET_KEY || process.env.MOYASAR_WEBHOOK_SECRET,
  );
}

export function giftSlotId(paymentId: string, index: number) {
  return `${paymentId}~${index}`;
}

export async function giftCodesForPayment(payment: MoyasarPayment) {
  const codes: string[] = [];

  for (let index = 2; index <= purchaseQty(payment); index += 1) {
    const code = await displayCodeForPayment(giftSlotId(payment.id, index));

    if (code) {
      codes.push(code);
    }
  }

  return codes;
}

export async function giftCodesForPaymentId(paymentId: string) {
  const payment = await findPaidPayment(paymentId).catch(() => null);

  return payment ? giftCodesForPayment(payment) : [];
}
