"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

import CheckoutEmail from "@/components/CheckoutEmail";
import InAppNotice from "@/components/InAppNotice";
import RiyalSign from "@/components/RiyalSign";
import { trackEvent } from "@/lib/analytics";
import { isValidEmail } from "@/lib/email";
import { MAX_CODES } from "@/lib/pricing";
import { SOURCE_COOKIE } from "@/lib/attribution";
import { readCookie, trackFunnel } from "@/lib/track";

const MOYASAR_BASE = "/vendor/moyasar/2.3.1";
const MOYASAR_VERSION = "?v=2";

type MoyasarGlobal = {
  init: (options: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    Moyasar?: MoyasarGlobal;
  }
}

export default function BuyForm({
  publishableKey,
  amount,
  applePay = false,
  next,
  initialRef = null,
}: {
  publishableKey: string;
  amount: number;
  initialRef?: { code: string; discount: number } | null;
  applePay?: boolean;
  next: string;
}) {
  const checkoutTracked = useRef(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const [referral, setReferral] = useState(initialRef);
  const [refInput, setRefInput] = useState("");
  const [refOpen, setRefOpen] = useState(false);
  const [refStatus, setRefStatus] = useState<"idle" | "checking" | "invalid">(
    "idle",
  );

  const [qty, setQty] = useState(1);
  const [email, setEmail] = useState("");
  const [emailInvalid, setEmailInvalid] = useState(false);

  const unitAmount = Math.max(100, amount - (referral?.discount ?? 0) * 100);

  const finalAmount = unitAmount * qty;

  useEffect(() => {
    trackFunnel("buy_view", true);
    trackEvent("view_item", { currency: "SAR", value: amount / 100 });
  }, [amount]);

  function trackCheckout() {
    if (checkoutTracked.current) {
      return;
    }

    checkoutTracked.current = true;
    trackFunnel("checkout", true);
    trackEvent("begin_checkout", {
      currency: "SAR",
      value: finalAmount / 100,
    });
  }

  function removeRef() {
    document.cookie = "kn_ref=; path=/; max-age=0; samesite=lax";
    setReferral(null);
    setRefInput("");
    setRefOpen(false);
    setRefStatus("idle");
  }

  async function applyRef() {
    if (!refInput.trim() || refStatus === "checking") {
      return;
    }

    setRefStatus("checking");

    try {
      const response = await fetch("/api/referral/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: refInput.trim() }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        code?: string;
        discount?: number;
      } | null;

      if (data?.ok && data.code) {
        setReferral({ code: data.code, discount: data.discount ?? 0 });
        trackEvent("referral_applied", { coupon: data.code });
        setRefOpen(false);
        setRefStatus("idle");
        return;
      }
    } catch {}

    setRefStatus("invalid");
  }

  const source = useRef<string | null>(null);

  const metadata = {
    ...(referral ? { ref: referral.code } : {}),
    ...(qty > 1 ? { qty: String(qty) } : {}),
    ...(source.current ? { src: source.current } : {}),
  };

  function startPayment() {
    const cleaned = email.trim().toLowerCase();

    if (cleaned && !isValidEmail(cleaned)) {
      setEmailInvalid(true);
      return false;
    }

    trackCheckout();

    return cleaned ? { metadata: { ...metadata, email: cleaned } } : true;
  }

  const onPay = useRef(startPayment);

  useEffect(() => {
    onPay.current = startPayment;
  });

  useEffect(() => {
    if (!scriptReady || !window.Moyasar) {
      return;
    }

    const origin = window.location.origin;
    source.current = readCookie(SOURCE_COOKIE);

    window.Moyasar.init({
      element: ".mysr-form",
      amount: finalAmount,
      currency: "SAR",
      description:
        qty > 1 ? `خل نلعب - ${qty} أكواد` : "خل نلعب - اللعبة كاملة",
      publishable_api_key: publishableKey,
      callback_url: `${origin}/api/purchase/complete`,
      methods: applePay ? ["creditcard", "applepay"] : ["creditcard"],
      ...(applePay
        ? {
            apple_pay: {
              country: "SA",
              label: "Khal Nelab",
              validate_merchant_url:
                "https://api.moyasar.com/v1/applepay/initiate",
            },
          }
        : {}),
      language: "ar",
      on_initiating: async () => onPay.current(),
      metadata: {
        ...(referral ? { ref: referral.code } : {}),
        ...(qty > 1 ? { qty: String(qty) } : {}),
        ...(source.current ? { src: source.current } : {}),
      },
    });
  }, [scriptReady, finalAmount, qty, publishableKey, applePay, referral]);

  if (!publishableKey) {
    return (
      <section className="rounded-3xl bg-[#221a3f] p-5 text-center shadow-[0_6px_0_#140f29]">
        <p className="text-lg font-black text-white">قريبًا</p>
        <p className="mt-1 text-sm font-bold text-white/60">
          نجهز الشراء، ارجع لنا بعد شوي.
        </p>
        <UnlockLinks next={next} />
      </section>
    );
  }

  return (
    <section className="rounded-3xl bg-[#221a3f] p-4 shadow-[0_6px_0_#140f29] sm:p-5">
      {applePay && <InAppNotice />}

      <QtyPicker qty={qty} setQty={setQty} />

      {(qty > 1 || (referral?.discount ?? 0) > 0) && (
        <p className="mb-4 text-center text-base font-black text-white">
          المجموع <span className="text-[#ffc23d]">{finalAmount / 100}</span>{" "}
          <RiyalSign />
          {qty > 1 && (
            <span className="text-sm font-bold text-white/50">
              {" "}
              ({unitAmount / 100} × {qty})
            </span>
          )}
        </p>
      )}

      <div className="mb-4 text-center">
        {referral ? (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-black/25 px-3 py-2 text-sm font-bold text-white/80">
            <p className="min-w-0">
              كود{" "}
              <span dir="ltr" className="font-black text-[#ffc23d]">
                {referral.code}
              </span>
              {referral.discount > 0 && (
                <>
                  {" "}
                  · خصم{" "}
                  <span className="font-black text-white">
                    {referral.discount}
                  </span>{" "}
                  <RiyalSign />
                </>
              )}
            </p>

            <button
              type="button"
              onClick={removeRef}
              className="shrink-0 text-sm font-black text-cyan-200 underline"
            >
              إزالة
            </button>
          </div>
        ) : refOpen ? (
          <div className="flex gap-2">
            <input
              value={refInput}
              onChange={(event) => {
                setRefInput(event.target.value);
                setRefStatus("idle");
              }}
              placeholder="الكود"
              dir="auto"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              maxLength={20}
              className="h-11 min-w-0 flex-1 rounded-xl border border-white/15 bg-black/25 px-3 text-center text-base font-black uppercase text-white outline-none placeholder:text-white/30 focus:border-cyan-300/60"
            />
            <button
              type="button"
              onClick={() => void applyRef()}
              disabled={!refInput.trim() || refStatus === "checking"}
              className="btn-secondary shrink-0 px-4"
            >
              {refStatus === "checking" ? "لحظة..." : "طبّق"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setRefOpen(true)}
            className="text-sm font-bold text-cyan-200 underline"
          >
            عندك كود خصم؟
          </button>
        )}

        {refStatus === "invalid" && (
          <p className="mt-2 text-sm font-bold text-red-200">الكود غير صحيح.</p>
        )}
      </div>

      <>
        <link
          rel="stylesheet"
          href={`${MOYASAR_BASE}/moyasar.css${MOYASAR_VERSION}`}
        />

        <Script
          src={`${MOYASAR_BASE}/moyasar.umd.js${MOYASAR_VERSION}`}
          strategy="afterInteractive"
          onReady={() => setScriptReady(true)}
          onError={() => setScriptFailed(true)}
        />

        {scriptFailed ? (
          <p className="text-center text-sm font-bold text-red-100">
            ما قدرنا نفتح خيارات الشراء. تأكد من الاتصال وحدّث الصفحة.
          </p>
        ) : (
          <>
            <CheckoutEmail
              value={email}
              onChange={(value) => {
                setEmail(value);
                setEmailInvalid(false);
              }}
              invalid={emailInvalid}
            />

            {!scriptReady && (
              <p className="text-center text-sm font-bold text-white/60">
                لحظة...
              </p>
            )}
            <div className="rounded-3xl bg-white px-4 pb-3 pt-4 shadow-[0_6px_0_#130e28] sm:px-6">
              <div
                key={`${referral?.code ?? "none"}-${qty}`}
                className="mysr-form"
                dir="ltr"
              />
            </div>
          </>
        )}
      </>

      <p className="mt-4 text-center text-sm font-bold leading-6 text-white/75">
        تدفعون مرة وحدة بدون اشتراك، وأي لعبة جديدة توصلكم مجاناً. وإذا صار خلل
        يمنعكم من اللعب، نرجع لكم المبلغ.
      </p>

      <p className="mt-2 text-center text-xs font-bold text-white/45">
        بالشراء أنت موافق على{" "}
        <Link href="/terms" className="underline">
          الشروط وسياسة الاسترجاع
        </Link>
        .
      </p>

      <UnlockLinks next={next} />
    </section>
  );
}

const GIFT_WORDS = ["", "هدية وحدة", "هديتين", "ثلاث هدايا", "أربع هدايا"];

function QtyPicker({
  qty,
  setQty,
}: {
  qty: number;
  setQty: (value: number) => void;
}) {
  const gifts = qty - 1;

  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-black/25 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-base font-black text-white">كم كود؟</p>
        <p className="text-xs font-bold text-white/55">
          {gifts === 0
            ? "واحد لكم، وتقدرون تزيدون وتهدون ربعكم"
            : `واحد لكم و${GIFT_WORDS[gifts]}`}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2" dir="ltr">
        <button
          type="button"
          onClick={() => setQty(Math.max(1, qty - 1))}
          disabled={qty <= 1}
          aria-label="أقل"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2a2150] text-xl font-black text-white disabled:opacity-30"
        >
          −
        </button>
        <span
          aria-live="polite"
          className="w-6 text-center text-xl font-black text-[#ffc23d]"
        >
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty(Math.min(MAX_CODES, qty + 1))}
          disabled={qty >= MAX_CODES}
          aria-label="أكثر"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2a2150] text-xl font-black text-white disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  );
}

function UnlockLinks({ next }: { next?: string }) {
  const query = next && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="mt-4 border-t border-white/10 pt-4 text-center">
      <p className="text-sm font-bold text-white/60">اشتريتها قبل؟</p>

      <Link href={`/unlock${query}`} className="btn-secondary mt-2 w-full">
        فعّلها على هذا الجهاز بالكود أو بإيميلك
      </Link>
    </div>
  );
}
