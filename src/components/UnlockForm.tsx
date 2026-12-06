"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAX_DEVICES } from "@/lib/deviceLimit";

export default function UnlockForm({
  initialCode,
  next,
  devicesError = false,
  emailEnabled = false,
}: {
  initialCode: string;
  next: string;
  devicesError?: boolean;
  emailEnabled?: boolean;
}) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [recoverEmail, setRecoverEmail] = useState("");
  const [recoverStatus, setRecoverStatus] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [linkCode, setLinkCode] = useState("");
  const [linkEmail, setLinkEmail] = useState("");
  const [linkStatus, setLinkStatus] = useState<
    "idle" | "sending" | "linked" | "code" | "error"
  >("idle");

  async function linkEmailToCode() {
    setLinkStatus("sending");

    try {
      const response = await fetch("/api/license/link-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: linkCode.trim(),
          email: linkEmail.trim(),
        }),
      });

      if (response.ok) {
        setLinkStatus("linked");
        return;
      }

      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      setLinkStatus(data?.error === "code" ? "code" : "error");
    } catch {
      setLinkStatus("error");
    }
  }

  async function recoverByEmail() {
    setRecoverStatus("sending");

    try {
      const response = await fetch("/api/license/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: recoverEmail.trim() }),
      });

      setRecoverStatus(response.ok ? "sent" : "error");
    } catch {
      setRecoverStatus("error");
    }
  }
  const [status, setStatus] = useState<
    "idle" | "checking" | "invalid" | "devices" | "busy"
  >(devicesError ? "devices" : "idle");
  const autoTried = useRef(false);

  async function activate(value: string) {
    if (!value.trim() || status === "checking") {
      return;
    }

    setStatus("checking");

    try {
      const response = await fetch("/api/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: value }),
      });

      if (response.ok) {
        router.replace(next);
        return;
      }

      const data = (await response.json().catch(() => null)) as {
        reason?: string;
      } | null;

      if (data?.reason === "devices") {
        setStatus("devices");
        return;
      }

      if (data?.reason === "busy") {
        setStatus("busy");
        return;
      }
    } catch {}

    setStatus("invalid");
  }

  useEffect(() => {
    if (initialCode && !autoTried.current) {
      autoTried.current = true;
      void activate(initialCode);
    }
  });

  return (
    <div className="space-y-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void activate(code);
        }}
        className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5"
      >
        <label className="block text-right">
          <span className="text-base font-black text-white">كود التفعيل</span>

          <input
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              setStatus("idle");
            }}
            placeholder="اكتب الكود هنا"
            dir="ltr"
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            enterKeyHint="go"
            spellCheck={false}
            maxLength={80}
            className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-black/25 px-4 text-center text-base font-black tracking-wide text-white outline-none placeholder:text-white/30 focus:border-cyan-300/60"
          />
        </label>

        {status === "invalid" && (
          <p
            role="alert"
            className="mt-2 text-center text-sm font-bold text-red-200"
          >
            الكود غير صحيح أو انتهت صلاحيته. تأكد منه وجرّب مرة ثانية.
          </p>
        )}

        {status === "busy" && (
          <p
            role="alert"
            className="mt-2 text-center text-sm font-bold text-red-200"
          >
            محاولات كثيرة. انتظر دقيقة وجرّب مرة ثانية.
          </p>
        )}

        {status === "devices" && (
          <p
            role="alert"
            className="mt-2 text-center text-sm font-bold text-red-200"
          >
            هذا الكود مفعّل على {MAX_DEVICES} أجهزة، وهذا الحد. لو غيّرت جهازك{" "}
            <Link href="/contact" className="underline">
              تواصل معنا
            </Link>{" "}
            ونرتبها لك.
          </p>
        )}

        <button
          type="submit"
          disabled={!code.trim() || status === "checking"}
          className="btn-primary mt-4 w-full py-3 text-lg"
        >
          {status === "checking" ? "لحظة..." : "فعّل اللعبة"}
        </button>
      </form>

      {emailEnabled && (
        <form
          onSubmit={(event) => {
            event.preventDefault();

            if (linkCode.trim() && linkEmail.trim()) {
              void linkEmailToCode();
            }
          }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5"
        >
          <p className="text-base font-black text-white">اربط إيميلك بالكود</p>
          <p className="mt-1 text-sm font-bold text-white/60">
            ما كتبت إيميلك وقت الشراء؟ اربطه الحين عشان لو ضاع الكود نرسله لك.
          </p>

          <input
            value={linkCode}
            onChange={(event) => {
              setLinkCode(event.target.value);
              setLinkStatus("idle");
            }}
            placeholder="KN-XXXX-XXXX"
            aria-label="كود التفعيل"
            dir="ltr"
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            maxLength={80}
            className="mt-3 h-12 w-full rounded-xl border border-white/15 bg-black/25 px-4 text-center text-base font-black tracking-wide text-white outline-none placeholder:text-white/30 focus:border-cyan-300/60"
          />

          <input
            type="email"
            value={linkEmail}
            onChange={(event) => {
              setLinkEmail(event.target.value);
              setLinkStatus("idle");
            }}
            placeholder="name@example.com"
            aria-label="الإيميل"
            dir="ltr"
            autoComplete="email"
            maxLength={200}
            className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-black/25 px-4 text-center text-base font-bold text-white outline-none placeholder:text-white/30 focus:border-cyan-300/60"
          />

          {linkStatus === "linked" && (
            <p
              role="status"
              className="mt-2 text-center text-sm font-bold text-emerald-200"
            >
              تم الربط، وأرسلنا الكود لإيميلك. شيك الرسائل المزعجة بعد.
            </p>
          )}

          {linkStatus === "code" && (
            <p
              role="alert"
              className="mt-2 text-center text-sm font-bold text-red-200"
            >
              الكود غير صحيح. تأكد منه وجرّب مرة ثانية.
            </p>
          )}

          {linkStatus === "error" && (
            <p
              role="alert"
              className="mt-2 text-center text-sm font-bold text-red-200"
            >
              ما قدرنا نربط الحين، جرّب بعد شوي.
            </p>
          )}

          <button
            type="submit"
            disabled={
              !linkCode.trim() || !linkEmail.trim() || linkStatus === "sending"
            }
            className="btn-secondary mt-3 w-full"
          >
            {linkStatus === "sending" ? "لحظة..." : "اربط الإيميل"}
          </button>
        </form>
      )}

      {emailEnabled && (
        <form
          onSubmit={(event) => {
            event.preventDefault();

            if (recoverEmail.trim()) {
              void recoverByEmail();
            }
          }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5"
        >
          <p className="text-base font-black text-white">ضيعت الكود؟</p>
          <p className="mt-1 text-sm font-bold text-white/60">
            اكتب الإيميل اللي كتبته وقت الشراء، ونرسل لك الكود عليه.
          </p>

          <input
            type="email"
            value={recoverEmail}
            onChange={(event) => {
              setRecoverEmail(event.target.value);
              setRecoverStatus("idle");
            }}
            placeholder="name@example.com"
            dir="ltr"
            autoComplete="email"
            maxLength={200}
            className="mt-3 h-12 w-full rounded-xl border border-white/15 bg-black/25 px-4 text-center text-base font-bold text-white outline-none placeholder:text-white/30 focus:border-cyan-300/60"
          />

          {recoverStatus === "sent" && (
            <p
              role="status"
              className="mt-2 text-center text-sm font-bold text-emerald-200"
            >
              إذا كان فيه شراء بهذا الإيميل، بيوصلك الكود خلال دقايق. شيك
              الرسائل المزعجة بعد.
            </p>
          )}

          {recoverStatus === "error" && (
            <p
              role="alert"
              className="mt-2 text-center text-sm font-bold text-red-200"
            >
              ما قدرنا نرسل الحين، جرّب بعد شوي.
            </p>
          )}

          <button
            type="submit"
            disabled={!recoverEmail.trim() || recoverStatus === "sending"}
            className="btn-secondary mt-3 w-full"
          >
            {recoverStatus === "sending" ? "لحظة..." : "أرسل الكود لإيميلي"}
          </button>
        </form>
      )}

      <p className="text-center text-sm font-bold text-white/60">
        ما اشتريت للحين؟{" "}
        <Link href="/buy" className="text-cyan-200 underline">
          اشترِ اللعبة
        </Link>
      </p>
    </div>
  );
}
