import { describe, expect, it } from "vitest";
import type { KvStore } from "@/lib/messageStore";
import { isPaidPurchaseWithReferral, type MoyasarPayment } from "@/lib/payment";
import { getCurrentPrice, toHalalas } from "@/lib/pricing";
import {
  createReferral,
  deleteReferral,
  getReferral,
  listReferrals,
  markReferralPaid,
  normalizeRefAlias,
  normalizeRefCode,
  recordReferralSale,
  updateReferralTerms,
} from "@/lib/referral";

function memoryStore(): KvStore {
  const data = new Map<string, string>();

  return {
    async get(key) {
      return data.get(key) ?? null;
    },
    async put(key, value) {
      data.set(key, value);
    },
    async delete(key) {
      data.delete(key);
    },
    async list({ prefix }) {
      return {
        keys: [...data.keys()]
          .filter((key) => key.startsWith(prefix))
          .map((name) => ({ name })),
        list_complete: true,
      };
    },
  };
}

const price = getCurrentPrice();

function payment(amount: number, ref?: string): MoyasarPayment {
  const metadata: Record<string, string> = ref ? { ref } : {};

  return {
    id: "pay_aaaaaaaa",
    status: "paid",
    amount,
    currency: "SAR",
    metadata,
  };
}

describe("referral codes", () => {
  it("normalizes codes and rejects bad ones", () => {
    expect(normalizeRefCode(" saad-1 ")).toBe("SAAD1");
    expect(normalizeRefCode("ab")).toBeNull();
    expect(normalizeRefCode("سعد")).toBeNull();
  });

  it("creates a code once and keeps the discount below the price", async () => {
    const store = memoryStore();

    const created = await createReferral(store, {
      code: "saad",
      name: "سعد",
      discount: 999,
      commission: 10,
    });

    expect(created?.discount).toBe(price - 1);
    expect(
      await createReferral(store, {
        code: "SAAD",
        name: "",
        discount: 5,
        commission: 10,
      }),
    ).toBeNull();
    expect(await listReferrals(store)).toHaveLength(1);
  });

  it("counts each payment once and tracks what is owed", async () => {
    const store = memoryStore();

    await createReferral(store, {
      code: "SAAD",
      name: "",
      discount: 5,
      commission: 10,
    });

    expect(await recordReferralSale(store, "pay_1", "saad")).toBe(true);
    expect(await recordReferralSale(store, "pay_1", "saad")).toBe(false);
    expect(await recordReferralSale(store, "pay_2", "SAAD")).toBe(true);
    expect(await recordReferralSale(store, "pay_3", "NOPE")).toBe(false);

    const before = await getReferral(store, "SAAD");
    expect(before?.sales).toBe(2);
    expect(before?.earned).toBe(20);

    await markReferralPaid(store, "SAAD");

    expect((await getReferral(store, "SAAD"))?.paid).toBe(20);
  });
});

describe("editing a referral", () => {
  it("changes the discount and commission and keeps the sales", async () => {
    const store = memoryStore();
    await createReferral(store, {
      code: "3ASL",
      name: "عسل",
      alias: "عسل",
      discount: 5,
      commission: 10,
    });
    await recordReferralSale(store, "pay_edit_1", "3ASL");

    const updated = await updateReferralTerms(store, "3asl", {
      discount: 10,
      commission: 12,
    });

    expect(updated?.discount).toBe(10);
    expect(updated?.commission).toBe(12);
    expect(updated?.sales).toBe(1);
    expect((await getReferral(store, "عسل"))?.discount).toBe(10);
  });

  it("keeps the discount below the price and ignores unknown codes", async () => {
    const store = memoryStore();
    await createReferral(store, {
      code: "SAAD",
      name: "",
      discount: 0,
      commission: 0,
    });

    const updated = await updateReferralTerms(store, "SAAD", {
      discount: 1000,
      commission: 0,
    });

    expect(updated?.discount).toBe(price - 1);
    expect(
      await updateReferralTerms(store, "NOPE", { discount: 1, commission: 1 }),
    ).toBeNull();
  });
});

describe("payment check with a referral discount", () => {
  it("accepts the full price without a code", async () => {
    expect(
      await isPaidPurchaseWithReferral(payment(toHalalas(price)), null),
    ).toBe(true);
  });

  it("accepts the discounted price only with a real code", async () => {
    const store = memoryStore();

    await createReferral(store, {
      code: "SAAD",
      name: "",
      discount: 5,
      commission: 10,
    });

    const discounted = toHalalas(price - 5);

    expect(
      await isPaidPurchaseWithReferral(payment(discounted, "SAAD"), store),
    ).toBe(true);
    expect(
      await isPaidPurchaseWithReferral(payment(discounted, "OTHER"), store),
    ).toBe(false);
    expect(await isPaidPurchaseWithReferral(payment(discounted), store)).toBe(
      false,
    );
    expect(
      await isPaidPurchaseWithReferral(
        payment(toHalalas(price - 10), "SAAD"),
        store,
      ),
    ).toBe(false);
  });

  it("counts every code in a multi-code purchase", async () => {
    const store = memoryStore();

    await createReferral(store, {
      code: "TEAM",
      name: "",
      discount: 5,
      commission: 10,
    });

    expect(await recordReferralSale(store, "pay_9", "TEAM", 3)).toBe(true);

    const referral = await getReferral(store, "TEAM");
    expect(referral?.sales).toBe(3);
    expect(referral?.earned).toBe(30);
  });
});

describe("arabic referral words", () => {
  it("normalizes arabic spelling variants", () => {
    expect(normalizeRefAlias(" عَسَل ")).toBe("عسل");
    expect(normalizeRefAlias("عســل")).toBe("عسل");
    expect(normalizeRefAlias("أحمد")).toBe(normalizeRefAlias("احمد"));
    expect(normalizeRefAlias("قطة")).toBe(normalizeRefAlias("قطه"));
    expect(normalizeRefAlias("3asl")).toBeNull();
    expect(normalizeRefAlias("ع")).toBeNull();
  });

  it("finds the code from its arabic word and credits the sale", async () => {
    const store = memoryStore();

    await createReferral(store, {
      code: "3asl",
      name: "عسل",
      alias: "عسل",
      discount: 0,
      commission: 20,
    });

    expect((await getReferral(store, "عسل"))?.code).toBe("3ASL");
    expect((await getReferral(store, "عَسَل"))?.code).toBe("3ASL");
    expect((await getReferral(store, "3asl"))?.alias).toBe("عسل");

    await recordReferralSale(store, "pay_bbbbbbbb", "عسل");
    expect((await getReferral(store, "3ASL"))?.earned).toBe(20);
  });

  it("refuses a taken or invalid arabic word", async () => {
    const store = memoryStore();

    await createReferral(store, {
      code: "AAA",
      name: "",
      alias: "عسل",
      discount: 0,
      commission: 0,
    });

    expect(
      await createReferral(store, {
        code: "BBB",
        name: "",
        alias: "عَسل",
        discount: 0,
        commission: 0,
      }),
    ).toBeNull();
    expect(
      await createReferral(store, {
        code: "CCC",
        name: "",
        alias: "honey",
        discount: 0,
        commission: 0,
      }),
    ).toBeNull();
    expect(await getReferral(store, "BBB")).toBeNull();
  });

  it("frees the arabic word when the code is deleted", async () => {
    const store = memoryStore();

    await createReferral(store, {
      code: "AAA",
      name: "",
      alias: "عسل",
      discount: 0,
      commission: 0,
    });
    await deleteReferral(store, "AAA");

    expect(await getReferral(store, "عسل")).toBeNull();
    expect(
      await createReferral(store, {
        code: "BBB",
        name: "",
        alias: "عسل",
        discount: 0,
        commission: 0,
      }),
    ).not.toBeNull();
  });
});
