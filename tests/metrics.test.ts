import { describe, expect, it } from "vitest";
import { buildMetrics } from "@/lib/metrics";
import type { MoneySummary } from "@/lib/money";
import type { StatSummary } from "@/lib/sessionStats";

function money(overrides: Partial<MoneySummary> = {}): MoneySummary {
  return {
    sales: 7,
    gross: 303,
    fees: 13,
    commissions: 0,
    net: 290,
    spend: 0,
    expenses: 1313,
    profit: -1023,
    today: { sales: 7, net: 290 },
    week: { sales: 7, net: 290 },
    month: { sales: 7, net: 290 },
    days: [
      {
        date: "2026-12-01",
        sales: 7,
        codeSales: 4,
        gross: 303,
        net: 290,
        spend: 0,
        sessions: 16,
        buyViews: 20,
        checkouts: 10,
        adjust: { sessions: 0, buyViews: 0, checkouts: 0 },
      },
    ],
    sources: [],
    recent: [],
    spends: [],
    expenseList: [],
    ...overrides,
  };
}

const stats: StatSummary = {
  starts: 16,
  finishes: 5,
  today: 16,
  week: 16,
  trialStarts: 13,
  paidStarts: 3,
  sessionStarts: 5,
  quickStarts: 11,
  games: [],
  days: [],
};

function byTerm(m: MoneySummary) {
  return Object.fromEntries(
    buildMetrics(m, stats).map((metric) => [metric.term, metric]),
  );
}

describe("marketing metrics", () => {
  it("computes order value, conversion, abandonment and margin", () => {
    const metrics = byTerm(money());

    expect(metrics.AOV.value).toBe("43.29");
    expect(metrics["Conversion rate"].value).toBe("35%");
    expect(metrics["Checkout abandonment"].value).toBe("30%");
    expect(metrics["Gross margin"].value).toBe("96%");
    expect(metrics["Completion rate"].value).toBe("31%");
    expect(metrics["Trial share"].value).toBe("81%");
  });

  it("counts what is left to break even and how many sales that takes", () => {
    const metrics = byTerm(money());

    expect(metrics["Break-even"].value).toBe("1,023");
    expect(metrics["Break-even"].formula).toContain("25 بيعة");
  });

  it("shows ad metrics only when there is ad spend", () => {
    expect(byTerm(money()).CAC.value).toBe("-");
    expect(byTerm(money()).ROAS.value).toBe("-");

    const withSpend = byTerm(money({ spend: 100 }));

    expect(withSpend.CAC.value).toBe("14.29");
    expect(withSpend.ROAS.value).toBe("2.9x");
  });

  it("does not divide by zero before the first sale", () => {
    const metrics = byTerm(
      money({ sales: 0, gross: 0, net: 0, fees: 0, days: [] }),
    );

    expect(metrics.AOV.value).toBe("-");
    expect(metrics["Conversion rate"].value).toBe("-");
    expect(metrics["Checkout abandonment"].value).toBe("-");
    expect(metrics.Activation.value).toBe("-");
  });
});
