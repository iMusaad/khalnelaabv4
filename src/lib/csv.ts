import type { MoneySummary } from "@/lib/money";

export const DAILY_CSV_HEADERS = [
  "Date",
  "Visitors (GA4)",
  "Sessions",
  "Pricing page views",
  "Checkouts started",
  "Purchases",
  "Purchases with code",
  "Purchases full price",
  "Conversion rate",
  "Gross revenue (SAR)",
  "Net revenue (SAR)",
  "Ad spend (SAR)",
  "CAC (SAR)",
  "ROAS",
];

function cell(value: string | number) {
  const text = String(value);

  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

export function dailyCsv(days: MoneySummary["days"]) {
  const rows = days.map((day) => [
    day.date,
    "",
    day.sessions,
    day.buyViews,
    day.checkouts,
    day.sales,
    day.codeSales,
    day.sales - day.codeSales,
    day.buyViews ? `${Math.round((day.sales / day.buyViews) * 100)}%` : "",
    round(day.gross),
    round(day.net),
    round(day.spend),
    day.spend && day.sales ? round(day.spend / day.sales) : "",
    day.spend ? `${(day.net / day.spend).toFixed(2)}x` : "",
  ]);

  return [DAILY_CSV_HEADERS, ...rows]
    .map((row) => row.map(cell).join(","))
    .join("\n");
}
