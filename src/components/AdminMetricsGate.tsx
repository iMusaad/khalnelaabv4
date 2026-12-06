"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";

const AdminMetrics = dynamic(() => import("@/components/AdminMetrics"), {
  ssr: false,
});

const STORAGE_KEY = "khal-admin";

export default function AdminMetricsGate() {
  const [state, setState] = useState<"checking" | "login" | "ready">(
    "checking",
  );

  useEffect(() => {
    let password = "";

    try {
      password = sessionStorage.getItem(STORAGE_KEY) ?? "";
    } catch {}

    if (!password) {
      setState("login");
      return;
    }

    void fetch("/api/admin/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })
      .then((response) => setState(response.ok ? "ready" : "login"))
      .catch(() => setState("login"));
  }, []);

  if (state === "ready") {
    return <AdminMetrics />;
  }

  if (state === "login") {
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

  return (
    <p className="py-8 text-center text-sm font-bold text-white/60">لحظة...</p>
  );
}
