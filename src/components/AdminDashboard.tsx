"use client";

import Link from "next/link";
import { useState } from "react";
import AdminDevices from "@/components/AdminDevices";
import AdminGifts from "@/components/AdminGifts";
import AdminMessages from "@/components/AdminMessages";
import AdminMoney from "@/components/AdminMoney";
import AdminReferrals from "@/components/AdminReferrals";
import AdminStats from "@/components/AdminStats";
import AdminStreams from "@/components/AdminStreams";
import AdminUpcoming from "@/components/AdminUpcoming";

const TABS = [
  { id: "money", label: "الفلوس" },
  { id: "stats", label: "الجلسات" },
  { id: "messages", label: "الرسائل" },
  { id: "gifts", label: "الأكواد" },
  { id: "referrals", label: "المسوّقين" },
  { id: "upcoming", label: "ألعاب ما نزلت" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AdminDashboard({
  password,
  onLogout,
}: {
  password: string;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState<TabId>("money");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="tablist"
          className="grid flex-1 grid-cols-3 gap-1 rounded-xl bg-[#15102b] p-1 sm:flex"
        >
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`flex-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-black transition-colors sm:text-base ${
                tab === item.id
                  ? "bg-[#ffc23d] text-[#241339]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Link
          href="/admin/metrics"
          className="rounded-lg px-3 py-2 text-sm font-black text-[#ffc23d] hover:text-white"
        >
          المؤشرات
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="rounded-lg px-3 py-2 text-sm font-black text-white/50 hover:text-white"
        >
          خروج
        </button>
      </div>

      {tab === "money" && <AdminMoney password={password} />}
      {tab === "stats" && <AdminStats password={password} />}
      {tab === "messages" && <AdminMessages password={password} />}
      {tab === "gifts" && (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
          <AdminGifts password={password} />
          <div className="space-y-4">
            <AdminDevices password={password} />
            <AdminStreams password={password} />
          </div>
        </div>
      )}
      {tab === "referrals" && <AdminReferrals password={password} />}
      {tab === "upcoming" && <AdminUpcoming password={password} />}
    </div>
  );
}
