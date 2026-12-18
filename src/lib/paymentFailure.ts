import { parseSource } from "@/lib/attribution";
import type { KvStore } from "@/lib/messageStore";
import type { MoyasarPayment } from "@/lib/payment";

export const FAIL_PREFIX = "fail:";

const FAIL_TTL_SECONDS = 120 * 24 * 60 * 60;

export type PaymentFailure = {
  id: string;
  at: string;
  amount: number;
  method: string;
  company: string;
  message: string;
  source: string;
};

function clean(value: unknown, max = 40) {
  return typeof value === "string"
    ? value
        .replace(/[\u0000-\u001f]/g, " ")
        .trim()
        .slice(0, max)
    : "";
}

export function failureFromPayment(
  payment: MoyasarPayment,
  now = Date.now(),
): PaymentFailure | null {
  if (payment.status !== "failed") {
    return null;
  }

  const source = payment.source ?? {};

  return {
    id: payment.id,
    at: new Date(now).toISOString(),
    amount: payment.amount,
    method: clean(source.type),
    company: clean(source.company),
    message: clean(source.message, 160),
    source: parseSource(payment.metadata?.src).source,
  };
}

export async function recordPaymentFailure(
  store: KvStore,
  payment: MoyasarPayment,
) {
  const failure = failureFromPayment(payment);

  if (!failure) {
    return false;
  }

  const key = `${FAIL_PREFIX}${failure.id}`;

  if (await store.get(key)) {
    return false;
  }

  await store.put(key, JSON.stringify(failure), {
    expirationTtl: FAIL_TTL_SECONDS,
  });

  return true;
}
