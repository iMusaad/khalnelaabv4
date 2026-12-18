"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { SOURCE_LABELS, sourceLabel } from "@/lib/attribution";
import { dailyCsv } from "@/lib/csv";
import { riyadhDate } from "@/lib/sessionStats";
import {
  EXPENSE_CATEGORIES,
  type AdjustField,
  type ExpenseCategory,
  type MoneySummary,
} from "@/lib/money";

const inputClass =
  "h-11 w-full rounded-xl bg-[#15102b] px-3 text-base font-bold text-white outline-none ring-1 ring-white/10 placeholder:text-white/30 focus:ring-2 focus:ring-[#ffc23d]";

const PLATFORMS = Object.keys(SOURCE_LABELS).filter(
  (key) => key !== "direct" && key !== "ref",
);

function cost(value: number) {
  return value ? `-${riyal(value)}` : "0";
}

function failureReason(message: string) {
  if (/insufficient|funds/i.test(message)) return "الرصيد ما يكفي";
  if (/3-?d|secure|authenticat|otp/i.test(message))
    return "ما كمل رمز التحقق من البنك";
  if (/expired/i.test(message)) return "البطاقة منتهية";
  if (/invalid|incorrect|wrong/i.test(message)) return "بيانات البطاقة غلط";
  if (/declin|honor|not permitted|restricted|blocked/i.test(message))
    return "البنك رفض العملية";
  return message ? "سبب ثاني" : "ما وصل سبب";
}

function methodLabel(method: string, company: string) {
  const name =
    method === "applepay"
      ? "Apple Pay"
      : method === "stcpay"
        ? "STC Pay"
        : method === "creditcard"
          ? "بطاقة"
          : method || "-";

  return company ? `${name} · ${company}` : name;
}

function riyal(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function Card({
  label,
  term,
  value,
  hint,
  tone = "text-white",
}: {
  label: string;
  term: string;
  value: string;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-2xl bg-[#15102b] p-4 text-center">
      <p dir="ltr" className={`text-2xl font-black sm:text-3xl ${tone}`}>
        {value}
      </p>
      <p className="mt-1 text-sm font-bold text-white/55">{label}</p>
      <p dir="ltr" className="mt-0.5 text-xs font-bold text-[#ffc23d]/70">
        {term}
      </p>
      {hint && <p className="mt-0.5 text-xs font-bold text-white/35">{hint}</p>}
    </div>
  );
}

function SectionTitle({ label, term }: { label: string; term: string }) {
  return (
    <h2 className="flex flex-wrap items-baseline gap-x-2 text-lg font-black text-white">
      {label}
      <span dir="ltr" className="text-xs font-bold text-[#ffc23d]/70">
        {term}
      </span>
    </h2>
  );
}

function Th({
  label,
  term,
  className,
}: {
  label: string;
  term: string;
  className?: string;
}) {
  return (
    <th className={`whitespace-nowrap px-1 ${className ?? ""}`}>
      <span className="block">{label}</span>
      <span dir="ltr" className="block text-[10px] text-[#ffc23d]/70">
        {term}
      </span>
    </th>
  );
}

function downloadCsv(days: MoneySummary["days"]) {
  const blob = new Blob([dailyCsv(days)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `khalnelab-daily-${riyadhDate()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function Arrow({
  up,
  label,
  onClick,
  disabled,
}: {
  up: boolean;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-7 w-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-25 disabled:hover:bg-transparent"
    >
      <svg
        viewBox="0 0 12 8"
        className={`h-2 w-3 ${up ? "" : "rotate-180"}`}
        fill="currentColor"
        aria-hidden
      >
        <path d="M6 0 12 8H0z" />
      </svg>
    </button>
  );
}

function rate(part: number, whole: number) {
  return whole ? `${Math.round((part / whole) * 100)}%` : "-";
}

export default function AdminMoney({ password }: { password: string }) {
  const [money, setMoney] = useState<MoneySummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(() => riyadhDate());
  const [platform, setPlatform] = useState("tiktok");
  const [campaign, setCampaign] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("ai");
  const [note, setNote] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState<Record<string, number>>({});
  const pendingRef = useRef<Record<string, number>>({});
  const flushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = useCallback(
    async (payload: Record<string, unknown>) => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/admin/money", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, ...payload }),
        });

        const data = (await response.json().catch(() => null)) as {
          money?: MoneySummary;
          error?: string;
        } | null;

        if (response.ok && data?.money) {
          setMoney(data.money);
          setError(data.error ?? "");
          return !data.error;
        }

        setError("ما قدرنا نوصل للبيانات، جرّب بعد شوي");
      } catch {
        setError("صار خطأ، جرّب مرة ثانية");
      } finally {
        setLoading(false);
      }

      return false;
    },
    [password],
  );

  useEffect(() => {
    void send({});
  }, [send]);

  useEffect(
    () => () => {
      if (flushTimer.current) {
        clearTimeout(flushTimer.current);
      }
    },
    [],
  );

  async function flushAdjustments() {
    const sent = { ...pendingRef.current };
    const adjustments = Object.entries(sent).map(([key, value]) => {
      const [date, field] = key.split("|");
      return { date, field, value };
    });

    if (!adjustments.length) {
      return;
    }

    await send({ action: "adjust", adjustments });

    const rest = { ...pendingRef.current };

    for (const [key, value] of Object.entries(sent)) {
      if (rest[key] === value) {
        delete rest[key];
      }
    }

    pendingRef.current = rest;
    setPending(rest);
  }

  function adjust(
    day: MoneySummary["days"][number],
    field: AdjustField,
    delta: number,
  ) {
    const key = `${day.date}|${field}`;
    const saved = day.adjust[field];
    const raw = Math.max(0, day[field] - saved);
    const current = pendingRef.current[key] ?? saved;
    const next = Math.max(-raw, current + delta);

    if (next === current) {
      return;
    }

    pendingRef.current = { ...pendingRef.current, [key]: next };
    setPending(pendingRef.current);

    if (flushTimer.current) {
      clearTimeout(flushTimer.current);
    }

    flushTimer.current = setTimeout(() => {
      flushTimer.current = null;
      void flushAdjustments();
    }, 700);
  }

  async function handleSpend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const ok = await send({
      action: "addSpend",
      spend: { date, platform, campaign, amount: Number(amount) },
    });

    if (ok) {
      setAmount("");
      setCampaign("");
    }
  }

  async function handleExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const ok = await send({
      action: "addExpense",
      expense: {
        date: riyadhDate(),
        category,
        note,
        amount: Number(expenseAmount),
      },
    });

    if (ok) {
      setExpenseAmount("");
      setNote("");
    }
  }

  if (!money) {
    return (
      <p className="py-8 text-center text-sm font-bold text-white/60">
        {error || "لحظة..."}
      </p>
    );
  }

  const topDay = Math.max(1, ...money.days.map((day) => day.net));

  function shown(day: MoneySummary["days"][number], field: AdjustField) {
    const saved = day.adjust[field];
    const raw = Math.max(0, day[field] - saved);
    const extra = pending[`${day.date}|${field}`] ?? saved;

    return { raw, extra, value: raw + extra };
  }

  function countCell(day: MoneySummary["days"][number], field: AdjustField) {
    const { raw, extra, value } = shown(day, field);
    const tone = extra ? "text-[#ffc23d]" : "";
    const title = extra ? `الأصلي ${raw}` : undefined;

    if (!editing) {
      return (
        <td className={tone} title={title}>
          {value}
        </td>
      );
    }

    return (
      <td>
        <div className="inline-flex flex-col items-center">
          <Arrow up label="زيد واحد" onClick={() => adjust(day, field, 1)} />
          <span className={`leading-5 ${tone}`} title={title}>
            {value}
          </span>
          <Arrow
            up={false}
            label="نقّص واحد"
            disabled={value <= 0}
            onClick={() => adjust(day, field, -1)}
          />
        </div>
      </td>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      <div className="grid grid-cols-3 gap-3 xl:col-span-2">
        <Card
          label="اليوم"
          term="Daily net revenue"
          value={`${riyal(money.today.net)}`}
          hint={`${money.today.sales} بيعة`}
        />
        <Card
          label="آخر ٧ أيام"
          term="Weekly net revenue"
          value={`${riyal(money.week.net)}`}
          hint={`${money.week.sales} بيعة`}
        />
        <Card
          label="آخر ٣٠ يوم"
          term="Monthly net revenue"
          value={`${riyal(money.month.net)}`}
          hint={`${money.month.sales} بيعة`}
        />
      </div>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <SectionTitle label="من البداية" term="All-time" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Card label="عدد البيعات" term="Orders" value={`${money.sales}`} />
          <Card
            label="الإجمالي"
            term="Gross revenue"
            value={riyal(money.gross)}
          />
          <Card
            label="رسوم الدفع"
            term="Payment fees"
            value={cost(money.fees)}
          />
          <Card
            label="عمولات المسوّقين"
            term="Affiliate commissions"
            value={cost(money.commissions)}
          />
          <Card
            label="صرف الإعلانات"
            term="Ad spend"
            value={cost(money.spend)}
          />
          <Card
            label="المصاريف"
            term="Operating expenses"
            value={cost(money.expenses)}
          />
          <Card
            label="الربح بعد كل شي"
            term="Net profit"
            value={riyal(money.profit)}
            tone={money.profit >= 0 ? "text-[#4ade80]" : "text-[#ff7a7f]"}
          />
        </div>
        <p className="mt-3 text-xs font-bold text-white/40">
          المبالغ بالريال. الصافي = الإجمالي ناقص رسوم الدفع وعمولات المسوّقين.
          والربح = الصافي ناقص صرف الإعلانات والمصاريف.
        </p>
      </section>

      <section className="flex flex-col rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29] xl:self-stretch">
        <SectionTitle label="الصافي آخر ٣٠ يوم" term="Net revenue trend" />
        <div
          className="mt-4 flex h-32 items-stretch gap-1 xl:h-auto xl:min-h-32 xl:flex-1"
          dir="ltr"
        >
          {money.days.map((day) => (
            <div
              key={day.date}
              className="flex flex-1 flex-col items-center justify-end"
              title={`${day.date}: ${day.sales} بيعة، ${riyal(day.net)} ريال`}
            >
              <div
                className="w-full rounded-t-sm bg-[#4ade80]"
                style={{
                  height: `${Math.round((Math.max(0, day.net) / topDay) * 90)}%`,
                  minHeight: day.sales ? 4 : 1,
                }}
              />
            </div>
          ))}
        </div>
        <div
          className="mt-1 flex justify-between text-[10px] font-bold text-white/40"
          dir="ltr"
        >
          <span>{money.days[0]?.date.slice(5)}</span>
          <span>{money.days.at(-1)?.date.slice(5)}</span>
        </div>
      </section>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29] xl:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionTitle label="يوم بيوم" term="Daily funnel" />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing((value) => !value)}
              aria-pressed={editing}
              className={`${editing ? "btn-primary" : "btn-secondary"} px-4 py-2 text-sm`}
            >
              {editing ? "خلصت" : "عدّل الأرقام"}
            </button>
            <button
              type="button"
              onClick={() => downloadCsv(money.days)}
              className="btn-secondary px-4 py-2 text-sm"
            >
              نزّل CSV
            </button>
          </div>
        </div>
        <p className="mt-1 text-xs font-bold text-white/40">
          آخر ١٤ يوم. نسبة الشراء = اللي اشتروا ÷ اللي فتحوا صفحة الشراء
        </p>
        {editing && (
          <p className="mt-1 text-xs font-bold text-[#ffc23d]/80">
            عدّل لعبوا وفتحوا الشراء وبدأوا الدفع بالأسهم، ويتحفظ لحاله. الرقم
            المعدّل يطلع بالأصفر. اشتروا والصافي ما تتعدل لأنها من عمليات الدفع
            نفسها.
          </p>
        )}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-right text-sm">
            <thead className="text-xs font-black text-white/50">
              <tr>
                <Th className="py-2" label="اليوم" term="Date" />
                <Th label="لعبوا" term="Sessions" />
                <Th label="فتحوا الشراء" term="Pricing page views" />
                <Th label="بدأوا الدفع" term="Checkouts started" />
                <Th label="اشتروا" term="Purchases" />
                <Th label="نسبة الشراء" term="Conversion rate" />
                <Th label="الصافي" term="Net revenue" />
              </tr>
            </thead>
            <tbody className="font-bold text-white/85">
              {money.days
                .slice(-14)
                .reverse()
                .map((day) => (
                  <tr key={day.date} className="border-t border-white/5">
                    <td className="py-2 font-black text-white" dir="ltr">
                      {day.date.slice(5)}
                    </td>
                    {countCell(day, "sessions")}
                    {countCell(day, "buyViews")}
                    {countCell(day, "checkouts")}
                    <td>{day.sales}</td>
                    <td>{rate(day.sales, shown(day, "buyViews").value)}</td>
                    <td>{day.net ? riyal(day.net) : "-"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <SectionTitle label="حسب المصدر" term="Channel attribution" />
        <p className="mt-1 text-xs font-bold text-white/40">
          جلسات = لعبوا، شراء = فتحوا صفحة الشراء، دفع = بدأوا الدفع
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-right text-sm">
            <thead className="text-xs font-black text-white/50">
              <tr>
                <Th className="py-2" label="المصدر" term="Channel" />
                <Th label="جلسات" term="Sessions" />
                <Th label="شراء" term="Views" />
                <Th label="دفع" term="Checkouts" />
                <Th label="بيعات" term="Purchases" />
                <Th label="التحويل" term="CVR" />
                <Th label="الصافي" term="Net revenue" />
                <Th label="الصرف" term="Ad spend" />
                <Th label="تكلفة العميل" term="CAC" />
                <Th label="العائد" term="ROAS" />
              </tr>
            </thead>
            <tbody className="font-bold text-white/85">
              {money.sources.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-4 text-center text-white/40">
                    ما فيه بيانات للحين
                  </td>
                </tr>
              )}
              {money.sources.map((row) => (
                <tr key={row.source} className="border-t border-white/5">
                  <td className="py-2 font-black text-white">
                    {sourceLabel(row.source)}
                  </td>
                  <td>{row.sessions}</td>
                  <td>{row.buyViews}</td>
                  <td>{row.checkouts}</td>
                  <td>{row.sales}</td>
                  <td>{rate(row.sales, row.buyViews)}</td>
                  <td>{riyal(row.net)}</td>
                  <td>{row.spend ? riyal(row.spend) : "-"}</td>
                  <td>
                    {row.spend && row.sales
                      ? riyal(row.spend / row.sales)
                      : "-"}
                  </td>
                  <td
                    className={
                      row.spend
                        ? row.net >= row.spend
                          ? "text-[#4ade80]"
                          : "text-[#ff7a7f]"
                        : ""
                    }
                  >
                    {row.spend ? `${(row.net / row.spend).toFixed(1)}x` : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs font-bold text-white/40">
          العائد = الصافي ÷ الصرف. فوق 1x يعني الإعلان جاب أكثر من اللي صرفته.
        </p>
      </section>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <SectionTitle label="صرف الإعلانات" term="Ad spend log" />
        <form onSubmit={handleSpend} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={inputClass}
          />
          <select
            value={platform}
            onChange={(event) => setPlatform(event.target.value)}
            className={inputClass}
          >
            {PLATFORMS.map((key) => (
              <option key={key} value={key}>
                {sourceLabel(key)}
              </option>
            ))}
          </select>
          <input
            value={campaign}
            onChange={(event) => setCampaign(event.target.value)}
            placeholder="اسم الحملة (اختياري)"
            className={inputClass}
          />
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            inputMode="decimal"
            placeholder="المبلغ بالريال"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={loading || !amount}
            className="btn-primary py-3 sm:col-span-4"
          >
            أضف الصرف
          </button>
        </form>
        <p className="min-h-[20px] pt-2 text-center text-sm font-bold text-[#ff7a7f]">
          {error}
        </p>
        <ul className="space-y-2">
          {money.spends.map((spend) => (
            <li
              key={spend.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#15102b] px-3 py-2 text-sm font-bold text-white/80"
            >
              <span>
                {spend.date} · {sourceLabel(spend.platform)}
                {spend.campaign ? ` · ${spend.campaign}` : ""}
              </span>
              <span className="flex items-center gap-3">
                <span className="font-black text-white">
                  {riyal(spend.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("تحذف هذا الصرف؟")) {
                      void send({ action: "deleteSpend", id: spend.id });
                    }
                  }}
                  className="text-xs text-white/40 hover:text-[#ff7a7f]"
                >
                  حذف
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <SectionTitle label="المصاريف" term="Expenses" />
        <p className="mt-1 text-xs font-bold text-white/40">
          كل شي صرفته على المشروع غير الإعلانات، مثل الاشتراكات والاستضافة.
        </p>
        <form
          onSubmit={handleExpense}
          className="mt-4 grid gap-3 sm:grid-cols-3"
        >
          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as ExpenseCategory)
            }
            className={inputClass}
          >
            {Object.entries(EXPENSE_CATEGORIES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="ملاحظة (اختياري)"
            className={inputClass}
          />
          <input
            value={expenseAmount}
            onChange={(event) => setExpenseAmount(event.target.value)}
            inputMode="decimal"
            placeholder="المبلغ بالريال"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={loading || !expenseAmount}
            className="btn-primary py-3 sm:col-span-3"
          >
            أضف المصروف
          </button>
        </form>
        <ul className="mt-4 space-y-2">
          {money.expenseList.map((expense) => (
            <li
              key={expense.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#15102b] px-3 py-2 text-sm font-bold text-white/80"
            >
              <span>
                {expense.date} · {EXPENSE_CATEGORIES[expense.category]}
                {expense.note ? ` · ${expense.note}` : ""}
              </span>
              <span className="flex items-center gap-3">
                <span className="font-black text-white">
                  {riyal(expense.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("تحذف هذا المصروف؟")) {
                      void send({ action: "deleteExpense", id: expense.id });
                    }
                  }}
                  className="text-xs text-white/40 hover:text-[#ff7a7f]"
                >
                  حذف
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <SectionTitle label="آخر البيعات" term="Recent orders" />
        <ul className="mt-4 space-y-2">
          {money.recent.length === 0 && (
            <li className="text-center text-sm font-bold text-white/40">
              ما فيه بيعات للحين
            </li>
          )}
          {money.recent.map((sale) => (
            <li
              key={sale.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#15102b] px-3 py-2 text-sm font-bold text-white/80"
            >
              <span>
                {new Date(sale.at).toLocaleString("ar-SA-u-nu-latn", {
                  timeZone: "Asia/Riyadh",
                  dateStyle: "short",
                  timeStyle: "short",
                })}{" "}
                · {sourceLabel(sale.source)}
                {sale.ref ? ` (${sale.ref})` : ""}
                {sale.campaign && !sale.ref ? ` · ${sale.campaign}` : ""}
              </span>
              <span className="font-black text-white">
                {riyal(sale.amount / 100)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <SectionTitle label="عمليات فشلت" term="Failed payments" />
        <p className="mt-1 text-xs font-bold text-white/40">
          ناس ضغطوا ادفع وما مشت العملية، مع السبب اللي رجع من البنك
        </p>
        <ul className="mt-4 space-y-2">
          {(money.failures ?? []).length === 0 && (
            <li className="text-center text-sm font-bold text-white/40">
              ما فيه عمليات فاشلة للحين
            </li>
          )}
          {(money.failures ?? []).map((failure) => (
            <li
              key={failure.id}
              className="rounded-xl bg-[#15102b] px-3 py-2 text-sm font-bold text-white/80"
            >
              <div className="flex items-center justify-between gap-3">
                <span>
                  {new Date(failure.at).toLocaleString("ar-SA-u-nu-latn", {
                    timeZone: "Asia/Riyadh",
                    dateStyle: "short",
                    timeStyle: "short",
                  })}{" "}
                  · {methodLabel(failure.method, failure.company)} ·{" "}
                  {sourceLabel(failure.source)}
                </span>
                <span className="font-black text-white">
                  {riyal(failure.amount / 100)}
                </span>
              </div>
              <p className="mt-1 text-[#ff9a9e]">
                {failureReason(failure.message)}
              </p>
              {failure.message && (
                <p className="mt-0.5 text-xs text-white/40" dir="ltr">
                  {failure.message}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        onClick={() => void send({})}
        disabled={loading}
        className="btn-secondary w-full py-3 xl:col-span-2"
      >
        {loading ? "لحظة..." : "تحديث"}
      </button>
    </div>
  );
}
