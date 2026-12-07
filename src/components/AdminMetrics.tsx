"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buildMetrics, type Metric } from "@/lib/metrics";
import type { MoneySummary } from "@/lib/money";
import type { StatSummary } from "@/lib/sessionStats";

const STORAGE_KEY = "khal-admin";

const GLOSSARY = [
  {
    term: "CPM",
    label: "تكلفة ألف ظهور",
    body: "كم دفعت عشان يطلع إعلانك ١٠٠٠ مرة. تلقاه في لوحة الإعلانات.",
  },
  {
    term: "CTR",
    label: "نسبة الضغط",
    body: "كم واحد ضغط على الإعلان من اللي شافوه. تلقاه في لوحة الإعلانات.",
  },
  {
    term: "CPC",
    label: "تكلفة الضغطة",
    body: "الصرف ÷ عدد الضغطات. تلقاه في لوحة الإعلانات.",
  },
  {
    term: "Bounce rate",
    label: "نسبة الخروج السريع",
    body: "اللي دخلوا وطلعوا بدون ما يسوون شي. تلقاه في GA4.",
  },
  {
    term: "Retention",
    label: "الرجوع",
    body: "كم مشتري رجع يلعب جمعة ثانية بعد أسبوع أو شهر.",
  },
  {
    term: "NPS",
    label: "نسبة التوصية",
    body: "سؤال: كم تنصح غيرك فيها من ٠ إلى ١٠؟ تسأله للمشترين مباشرة.",
  },
  {
    term: "K-factor",
    label: "الانتشار",
    body: "كم شخص جديد يجيبه كل لاعب، مثل اللي يشاركون صورة النتيجة.",
  },
  {
    term: "Organic vs Paid",
    label: "مجاني ومدفوع",
    body: "الزوار اللي جوا بدون إعلانات مقابل اللي جابتهم الإعلانات. شوف جدول حسب المصدر.",
  },
  {
    term: "LTV",
    label: "قيمة العميل",
    body: "كل اللي يدفعه العميل على المدى البعيد. عندك دفعة وحدة، فهو تقريبًا نفس سعر البيعة.",
  },
];

async function post<T>(url: string, password: string, key: string) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  const data = (await response.json().catch(() => null)) as Record<
    string,
    T
  > | null;

  return response.ok && data?.[key] ? data[key] : null;
}

export default function AdminMetrics() {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "login" }
    | { status: "error" }
    | { status: "ready"; metrics: Metric[] }
  >({ status: "loading" });

  useEffect(() => {
    let password = "";

    try {
      password = sessionStorage.getItem(STORAGE_KEY) ?? "";
    } catch {}

    if (!password) {
      setState({ status: "login" });
      return;
    }

    void Promise.all([
      post<MoneySummary>("/api/admin/money", password, "money"),
      post<StatSummary>("/api/admin/stats", password, "stats"),
    ])
      .then(([money, stats]) => {
        setState(
          money && stats
            ? { status: "ready", metrics: buildMetrics(money, stats) }
            : { status: "error" },
        );
      })
      .catch(() => setState({ status: "error" }));
  }, []);

  if (state.status === "login") {
    return (
      <p className="rounded-2xl bg-[#221a3f] p-6 text-center font-bold text-white/70">
        سجّل دخولك من{" "}
        <Link href="/admin" className="text-[#ffc23d] underline">
          لوحة التحكم
        </Link>{" "}
        وارجع لهالصفحة.
      </p>
    );
  }

  if (state.status !== "ready") {
    return (
      <p className="py-8 text-center text-sm font-bold text-white/60">
        {state.status === "error"
          ? "ما قدرنا نوصل للبيانات، جرّب بعد شوي"
          : "لحظة..."}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <Link
        href="/admin"
        className="inline-block text-sm font-black text-white/60 hover:text-white"
      >
        ← لوحة التحكم
      </Link>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {state.metrics.map((metric) => (
          <div
            key={metric.term}
            className="rounded-2xl bg-[#15102b] p-4 text-center"
          >
            <p dir="ltr" className="text-2xl font-black text-white sm:text-3xl">
              {metric.value}
            </p>
            <p className="mt-1 text-sm font-bold text-white/70">
              {metric.label}
            </p>
            <p dir="ltr" className="mt-0.5 text-xs font-bold text-[#ffc23d]/80">
              {metric.term}
            </p>
            <p className="mt-2 text-[11px] font-bold leading-5 text-white/40">
              {metric.formula}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <h2 className="text-lg font-black text-white">مصطلحات ثانية</h2>
        <p className="mt-1 text-xs font-bold text-white/40">
          تحتاج بيانات من برا الموقع، مثل لوحة الإعلانات أو GA4
        </p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {GLOSSARY.map((item) => (
            <div key={item.term} className="rounded-2xl bg-[#15102b] p-4">
              <dt className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-black text-white">{item.label}</span>
                <span dir="ltr" className="text-xs font-bold text-[#ffc23d]/80">
                  {item.term}
                </span>
              </dt>
              <dd className="mt-1 text-sm font-bold leading-6 text-white/55">
                {item.body}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
