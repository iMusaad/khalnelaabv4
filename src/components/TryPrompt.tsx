"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { daysLabel } from "@/lib/pricing";

const SEEN_KEY = "kn-try-prompt";
export const CHECKOUT_EVENT = "kn-checkout-started";
const MOBILE_DELAY_MS = 35000;

function alreadySeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}
}

export default function TryPrompt({ daysLeft }: { daysLeft: number | null }) {
  const [open, setOpen] = useState(false);
  const blocked = useRef(false);

  useEffect(() => {
    if (alreadySeen()) {
      return;
    }

    const show = () => {
      if (blocked.current || alreadySeen()) {
        return;
      }

      markSeen();
      setOpen(true);
      trackEvent("try_prompt_shown");
    };

    const onCheckout = () => {
      blocked.current = true;
    };

    const onLeave = (event: MouseEvent) => {
      if (!event.relatedTarget && event.clientY <= 0) {
        show();
      }
    };

    const touch = window.matchMedia("(hover: none)").matches;
    const timer = touch ? window.setTimeout(show, MOBILE_DELAY_MS) : 0;

    window.addEventListener(CHECKOUT_EVENT, onCheckout);
    document.addEventListener("mouseout", onLeave);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CHECKOUT_EVENT, onCheckout);
      document.removeEventListener("mouseout", onLeave);
    };
  }, []);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="try-prompt-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[#221a3f] p-6 text-center shadow-[0_8px_0_#140f29]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="try-prompt-title" className="text-2xl font-black">
          مو متأكدين؟
        </h2>
        <p className="mt-2 text-base font-bold leading-7 text-white/70">
          جرّبوا 3 ألعاب ببلاش في جمعتكم، وإذا عجبتكم ارجعوا اشتروها
        </p>

        {daysLeft !== null && daysLeft > 0 && (
          <p className="mt-3 rounded-xl bg-[#15102b] px-3 py-2 text-sm font-black text-[#ffc23d]">
            السعر يرتفع بعد {daysLabel(daysLeft)}
          </p>
        )}

        <Link
          href="/match?mode=session"
          prefetch={false}
          onClick={() => trackEvent("try_prompt_play")}
          className="btn-primary mt-5 w-full py-3 text-lg"
        >
          جرّبوا مجاناً
        </Link>

        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-3 w-full py-2 text-sm font-black text-white/60 hover:text-white"
        >
          كمّلوا الشراء
        </button>
      </div>
    </div>
  );
}
