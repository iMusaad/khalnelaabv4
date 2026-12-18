import type { KvStore } from "@/lib/messageStore";
import { MAX_CODES, PRICING, isAcceptedAmount, toHalalas } from "@/lib/pricing";
import { getReferral, lowestAmountFor } from "@/lib/referral";

export type MoyasarPayment = {
  id: string;
  status: string;
  amount: number;
  currency: string;
  fee?: number;
  metadata?: Record<string, string> | null;
  source?: {
    type?: string;
    company?: string;
    message?: string | null;
  } | null;
};

export function purchaseQty(payment: Pick<MoyasarPayment, "metadata">) {
  const qty = Number(payment.metadata?.qty ?? 1);

  return Number.isInteger(qty) && qty >= 1 && qty <= MAX_CODES ? qty : 1;
}

export function unitAmount(payment: MoyasarPayment) {
  const qty = purchaseQty(payment);

  return payment.amount % qty === 0 ? payment.amount / qty : -1;
}

export function isPaidPurchase(payment: MoyasarPayment) {
  return (
    payment.status === "paid" &&
    payment.currency === PRICING.currency &&
    isAcceptedAmount(unitAmount(payment))
  );
}

export async function isPaidPurchaseWithReferral(
  payment: MoyasarPayment,
  store: KvStore | null,
) {
  if (isPaidPurchase(payment)) {
    return true;
  }

  const ref = payment.metadata?.ref;

  if (
    payment.status !== "paid" ||
    payment.currency !== PRICING.currency ||
    !ref ||
    !store
  ) {
    return false;
  }

  const referral = await getReferral(store, ref);

  const unit = unitAmount(payment);

  return Boolean(
    referral &&
    unit >= lowestAmountFor(referral) &&
    unit <= toHalalas(PRICING.basePrice),
  );
}

export function isValidPaymentId(id: string) {
  return /^[A-Za-z0-9_-]{8,64}$/.test(id);
}

export async function fetchMoyasarPayment(
  id: string,
): Promise<MoyasarPayment | null> {
  const secretKey = process.env.MOYASAR_SECRET_KEY;

  if (!secretKey || !isValidPaymentId(id)) {
    return null;
  }

  const base = process.env.MOYASAR_API_BASE || "https://api.moyasar.com/v1";

  try {
    const response = await fetch(`${base}/payments/${encodeURIComponent(id)}`, {
      headers: {
        Authorization: `Basic ${btoa(`${secretKey}:`)}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as MoyasarPayment;
  } catch {
    return null;
  }
}
