import type { KvStore } from "@/lib/messageStore";
import { PRICING, getCurrentPrice, toHalalas } from "@/lib/pricing";

const PREFIX = "ref:";
const SALE_PREFIX = "refsale:";
const ALIAS_PREFIX = "refalias:";

export const REF_COOKIE = "kn_ref";

export type Referral = {
  code: string;
  name: string;
  alias?: string;
  discount: number;
  commission: number;
  createdAt: string;
  sales: number;
  earned: number;
  paid: number;
};

export function normalizeRefCode(input: unknown) {
  if (typeof input !== "string") {
    return null;
  }

  const code = input.toUpperCase().replace(/[\s-]/g, "");

  return /^[A-Z0-9]{3,16}$/.test(code) ? code : null;
}

export function normalizeRefAlias(input: unknown) {
  if (typeof input !== "string") {
    return null;
  }

  const alias = input
    .normalize("NFC")
    .replace(/[\u064B-\u065F\u0670\u0640\s-]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647");

  return /^[\u0621-\u063A\u0641-\u064A]{2,20}$/.test(alias) ? alias : null;
}

async function codeForAlias(store: KvStore, input: unknown) {
  const alias = normalizeRefAlias(input);

  return alias
    ? normalizeRefCode(await store.get(`${ALIAS_PREFIX}${alias}`))
    : null;
}

export function maxDiscount() {
  return Math.max(0, getCurrentPrice() - 1);
}

export async function getReferral(store: KvStore, input: unknown) {
  const code = normalizeRefCode(input) ?? (await codeForAlias(store, input));

  if (!code) {
    return null;
  }

  const raw = await store.get(`${PREFIX}${code}`);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as Referral;
  } catch {
    return null;
  }
}

async function saveReferral(store: KvStore, referral: Referral) {
  await store.put(`${PREFIX}${referral.code}`, JSON.stringify(referral));
}

export async function createReferral(
  store: KvStore,
  {
    code,
    name,
    alias = "",
    discount,
    commission,
    now = Date.now(),
  }: {
    code: string;
    name: string;
    alias?: string;
    discount: number;
    commission: number;
    now?: number;
  },
) {
  const clean = normalizeRefCode(code);

  const cleanAlias = alias.trim() ? normalizeRefAlias(alias) : null;

  if (
    !clean ||
    (alias.trim() && !cleanAlias) ||
    (await getReferral(store, clean)) ||
    (cleanAlias && (await store.get(`${ALIAS_PREFIX}${cleanAlias}`)))
  ) {
    return null;
  }

  const referral: Referral = {
    code: clean,
    name: name.trim().slice(0, 80),
    ...(cleanAlias ? { alias: alias.trim() } : {}),
    discount: Math.min(Math.max(0, Math.floor(discount)), maxDiscount()),
    commission: Math.min(
      Math.max(0, Math.floor(commission)),
      PRICING.basePrice,
    ),
    createdAt: new Date(now).toISOString(),
    sales: 0,
    earned: 0,
    paid: 0,
  };

  if (cleanAlias) {
    await store.put(`${ALIAS_PREFIX}${cleanAlias}`, clean);
  }

  await saveReferral(store, referral);

  return referral;
}

export async function listReferrals(store: KvStore) {
  const keys: string[] = [];
  let cursor: string | undefined;

  do {
    const page = await store.list({ prefix: PREFIX, cursor });

    keys.push(...page.keys.map((key) => key.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor && keys.length < 500);

  const values = await Promise.all(keys.map((key) => store.get(key)));

  return values
    .map((value) => {
      try {
        return value ? (JSON.parse(value) as Referral) : null;
      } catch {
        return null;
      }
    })
    .filter((item): item is Referral => item !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteReferral(store: KvStore, code: string) {
  const referral = await getReferral(store, code);

  if (!referral) {
    return;
  }

  const alias = normalizeRefAlias(referral.alias);

  if (alias && (await store.get(`${ALIAS_PREFIX}${alias}`)) === referral.code) {
    await store.delete(`${ALIAS_PREFIX}${alias}`);
  }

  await store.delete(`${PREFIX}${referral.code}`);
}

export async function updateReferralTerms(
  store: KvStore,
  code: string,
  { discount, commission }: { discount: number; commission: number },
) {
  const referral = await getReferral(store, code);

  if (!referral) {
    return null;
  }

  referral.discount = Math.min(
    Math.max(0, Math.floor(discount)),
    maxDiscount(),
  );
  referral.commission = Math.min(
    Math.max(0, Math.floor(commission)),
    PRICING.basePrice,
  );
  await saveReferral(store, referral);

  return referral;
}

export async function markReferralPaid(store: KvStore, code: string) {
  const referral = await getReferral(store, code);

  if (!referral) {
    return null;
  }

  referral.paid = referral.earned;
  await saveReferral(store, referral);

  return referral;
}

export async function recordReferralSale(
  store: KvStore,
  paymentId: string,
  code: unknown,
  qty = 1,
) {
  const referral = await getReferral(store, code);

  if (!referral || (await store.get(`${SALE_PREFIX}${paymentId}`))) {
    return false;
  }

  await store.put(
    `${SALE_PREFIX}${paymentId}`,
    JSON.stringify({
      code: referral.code,
      commission: referral.commission * qty,
      qty,
      at: new Date().toISOString(),
    }),
  );

  referral.sales += qty;
  referral.earned += referral.commission * qty;
  await saveReferral(store, referral);

  return true;
}

export function lowestAmountFor(referral: Referral) {
  return toHalalas(Math.max(1, getCurrentPrice() - referral.discount));
}
