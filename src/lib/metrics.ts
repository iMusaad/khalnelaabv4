import type { MoneySummary } from "@/lib/money";
import { getCurrentPrice } from "@/lib/pricing";
import type { StatSummary } from "@/lib/sessionStats";

export type Metric = {
  label: string;
  term: string;
  value: string;
  formula: string;
};

function riyal(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function percent(part: number, whole: number) {
  return whole ? `${Math.round((part / whole) * 100)}%` : "-";
}

export function buildMetrics(
  money: MoneySummary,
  stats: StatSummary,
): Metric[] {
  const buyViews = money.days.reduce((sum, day) => sum + day.buyViews, 0);
  const checkouts = money.days.reduce((sum, day) => sum + day.checkouts, 0);
  const recentSales = money.days.reduce((sum, day) => sum + day.sales, 0);
  const netPerSale = money.sales ? money.net / money.sales : 0;
  const remaining = Math.max(0, money.expenses + money.spend - money.net);
  const salesLeft = netPerSale
    ? Math.ceil(remaining / netPerSale)
    : Math.ceil(remaining / getCurrentPrice());

  return [
    {
      label: "متوسط قيمة البيعة",
      term: "AOV",
      value: money.sales ? riyal(money.gross / money.sales) : "-",
      formula: "الإجمالي ÷ عدد البيعات",
    },
    {
      label: "نسبة الشراء",
      term: "Conversion rate",
      value: percent(recentSales, buyViews),
      formula: "اشتروا ÷ فتحوا صفحة الشراء، آخر ٣٠ يوم",
    },
    {
      label: "تركوا الدفع",
      term: "Checkout abandonment",
      value: checkouts
        ? `${Math.round((Math.max(0, checkouts - recentSales) / checkouts) * 100)}%`
        : "-",
      formula: "(بدأوا الدفع − اشتروا) ÷ بدأوا الدفع، آخر ٣٠ يوم",
    },
    {
      label: "اللي يبقى من البيعة",
      term: "Gross margin",
      value: percent(money.net, money.gross),
      formula: "الصافي ÷ الإجمالي",
    },
    {
      label: "الباقي لتغطية التكلفة",
      term: "Break-even",
      value: remaining ? `${riyal(remaining)}` : "تغطّت",
      formula: remaining
        ? `تقريبًا ${salesLeft} بيعة باقية`
        : "الصافي غطّى المصاريف والإعلانات",
    },
    {
      label: "تكلفة جلب العميل",
      term: "CAC",
      value:
        money.spend && money.sales ? riyal(money.spend / money.sales) : "-",
      formula: "صرف الإعلانات ÷ عدد البيعات",
    },
    {
      label: "عائد الإعلانات",
      term: "ROAS",
      value: money.spend ? `${(money.net / money.spend).toFixed(1)}x` : "-",
      formula: "الصافي ÷ صرف الإعلانات",
    },
    {
      label: "جلسات مدفوعة لكل بيعة",
      term: "Activation",
      value: money.sales ? (stats.paidStarts / money.sales).toFixed(1) : "-",
      formula: "جلسات المشترين ÷ عدد البيعات، رقم تقريبي",
    },
    {
      label: "كمّلوها للنهاية",
      term: "Completion rate",
      value: percent(stats.finishes, stats.starts),
      formula: "الجلسات اللي خلصت ÷ كل الجلسات",
    },
    {
      label: "نسبة جلسات التجربة",
      term: "Trial share",
      value: percent(stats.trialStarts, stats.starts),
      formula: "جلسات التجربة المجانية ÷ كل الجلسات",
    },
  ];
}
