"use client";

import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";

const IN_APP =
  /Instagram|FBAN|FBAV|FB_IAB|FBIOS|TikTok|musical_ly|BytedanceWebview|Snapchat|LinkedInApp|Twitter/i;

export function isInAppIos(userAgent: string, touchPoints = 0) {
  const ios =
    /iPhone|iPad|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && touchPoints > 1);

  return ios && IN_APP.test(userAgent);
}

export default function InAppNotice() {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isInAppIos(navigator.userAgent, navigator.maxTouchPoints)) {
      setShow(true);
      trackEvent("in_app_notice_shown");
    }
  }, []);

  if (!show) {
    return null;
  }

  async function copyLink() {
    trackEvent("in_app_notice_copy");

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {}
  }

  return (
    <div className="mb-4 rounded-2xl border border-[#ffc23d]/40 bg-[#ffc23d]/10 px-4 py-3 text-center">
      <p className="text-base font-black text-[#ffc23d]">
        تبي تدفع بـ Apple Pay؟
      </p>
      <p className="mt-1 text-sm font-bold leading-6 text-white/80">
        الصفحة مفتوحة داخل التطبيق، وهنا ما يطلع Apple Pay. اضغط النقاط الثلاث
        فوق واختر «فتح في المتصفح»، أو انسخ الرابط وافتحه في Safari.
      </p>
      <button
        type="button"
        onClick={() => void copyLink()}
        className="btn-secondary mt-3 w-full"
      >
        {copied ? "انتسخ، افتحه في Safari" : "انسخ الرابط"}
      </button>
    </div>
  );
}
