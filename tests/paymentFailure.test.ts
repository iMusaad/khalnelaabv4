import { describe, expect, it } from "vitest";
import { failureFromPayment } from "@/lib/paymentFailure";

describe("failureFromPayment", () => {
  it("keeps the bank reason for failed payments", () => {
    const failure = failureFromPayment(
      {
        id: "pay_abc12345",
        status: "failed",
        amount: 3900,
        currency: "SAR",
        metadata: { src: "instagram.15games" },
        source: {
          type: "creditcard",
          company: "mada",
          message: "INSUFFICIENT FUNDS",
        },
      },
      Date.parse("2026-12-18T10:00:00Z"),
    );

    expect(failure).toEqual({
      id: "pay_abc12345",
      at: "2026-12-18T10:00:00.000Z",
      amount: 3900,
      method: "creditcard",
      company: "mada",
      message: "INSUFFICIENT FUNDS",
      source: "instagram",
    });
  });

  it("ignores payments that did not fail", () => {
    expect(
      failureFromPayment({
        id: "pay_abc12345",
        status: "paid",
        amount: 4900,
        currency: "SAR",
      }),
    ).toBeNull();
  });
});
