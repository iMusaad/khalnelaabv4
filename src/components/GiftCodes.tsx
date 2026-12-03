"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

function giftMessage(url: string) {
  return `عندي لك هدية: خل نلعب، ألعاب جماعية لجمعتكم. افتح الرابط وتتفعل عندك على طول:\n${url}`;
}

function GiftRow({
  code,
  index,
  origin,
}: {
  code: string;
  index: number;
  origin: string;
}) {
  const [copied, setCopied] = useState(false);
  const url = `${origin}/unlock?code=${encodeURIComponent(code)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(giftMessage(url));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <li className="rounded-2xl bg-black/25 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-black text-white/60">
          هدية {index + 1}
        </span>
        <span
          dir="ltr"
          className="select-all text-base font-black tracking-wide text-cyan-100"
        >
          {code}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(giftMessage(url))}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("gift_share", { method: "whatsapp" })}
          className="btn-primary justify-center whitespace-nowrap py-2.5 text-base"
        >
          واتساب
        </a>
        <button
          type="button"
          onClick={() => {
            trackEvent("gift_share", { method: "copy" });
            void copy();
          }}
          className="btn-secondary justify-center whitespace-nowrap py-2.5 text-base"
        >
          {copied ? "تم النسخ" : "انسخ الرابط"}
        </button>
      </div>
    </li>
  );
}

export default function GiftCodes({
  codes,
  origin,
}: {
  codes: string[];
  origin: string;
}) {
  return (
    <section className="arcade-card mt-4 p-5 text-center sm:p-7">
      <h2 className="text-xl font-black text-white">أكواد الهدايا</h2>
      <p className="mt-1 text-sm font-bold leading-6 text-white/60">
        كل كود لشخص واحد. أرسل له الرابط ويتفعل عنده بضغطة، وإذا كتبت إيميلك
        توصلك الأكواد عليه.
      </p>

      <ul className="mt-4 grid gap-3 text-right">
        {codes.map((code, index) => (
          <GiftRow key={code} code={code} index={index} origin={origin} />
        ))}
      </ul>
    </section>
  );
}
