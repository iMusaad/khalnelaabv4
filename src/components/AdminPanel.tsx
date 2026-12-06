"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type FormEvent } from "react";

const AdminDashboard = dynamic(() => import("@/components/AdminDashboard"), {
  ssr: false,
});

const STORAGE_KEY = "khal-admin";

async function checkPassword(password: string) {
  const response = await fetch("/api/admin/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  return response.status;
}

export default function AdminPanel() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let saved = "";

    try {
      saved = sessionStorage.getItem(STORAGE_KEY) ?? "";
    } catch {}

    if (!saved) {
      return;
    }

    void checkPassword(saved)
      .then((status) => {
        if (status === 200) {
          setPassword(saved);
          setAuthed(true);
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const status = await checkPassword(password);

      if (status === 200) {
        setAuthed(true);

        try {
          sessionStorage.setItem(STORAGE_KEY, password);
        } catch {}
      } else if (status === 401) {
        setError("كلمة المرور غلط");
      } else {
        setError("لوحة التحكم غير مفعلة، حط ADMIN_PASSWORD في Cloudflare");
      }
    } catch {
      setError("صار خطأ، جرّب مرة ثانية");
    }

    setLoading(false);
  }

  function logout() {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}

    setAuthed(false);
    setPassword("");
  }

  if (!authed) {
    return (
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-sm space-y-3 rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]"
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-black text-white/70">
            كلمة المرور
          </span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="h-12 w-full rounded-xl bg-[#15102b] px-4 text-base font-bold text-white outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-[#ffc23d]"
          />
        </label>

        <button
          type="submit"
          disabled={!password || loading}
          className="btn-primary w-full py-3"
        >
          {loading ? "لحظة..." : "دخول"}
        </button>

        <p className="min-h-[20px] text-center text-sm font-bold text-[#ff7a7f]">
          {error}
        </p>
      </form>
    );
  }

  return <AdminDashboard password={password} onLogout={logout} />;
}
