import { describe, expect, it } from "vitest";
import { DAILY_CSV_HEADERS, dailyCsv } from "@/lib/csv";

const empty = {
  sales: 0,
  codeSales: 0,
  gross: 0,
  net: 0,
  spend: 0,
  sessions: 0,
  buyViews: 0,
  checkouts: 0,
  adjust: { sessions: 0, buyViews: 0, checkouts: 0 },
};

describe("daily csv export", () => {
  it("writes english headers and one row per day", () => {
    const lines = dailyCsv([
      { ...empty, date: "2026-11-30" },
      {
        date: "2026-12-01",
        sales: 7,
        codeSales: 4,
        gross: 303,
        net: 290,
        spend: 100,
        sessions: 16,
        buyViews: 20,
        checkouts: 10,
        adjust: { sessions: 0, buyViews: 0, checkouts: 0 },
      },
    ]).split("\n");

    expect(lines[0]).toBe(DAILY_CSV_HEADERS.join(","));
    expect(lines[1]).toBe("2026-11-30,,0,0,0,0,0,0,,0,0,0,,");
    expect(lines[2]).toBe(
      "2026-12-01,,16,20,10,7,4,3,35%,303,290,100,14.29,2.90x",
    );
  });

  it("quotes cells that contain commas", () => {
    const csv = dailyCsv([{ ...empty, date: "a,b" }]);

    expect(csv.split("\n")[1].startsWith('"a,b",')).toBe(true);
  });
});
