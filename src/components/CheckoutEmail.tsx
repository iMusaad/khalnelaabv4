"use client";

import { MAX_DEVICES } from "@/lib/deviceLimit";
import { domainOptions, domainTypoFix, withDomain } from "@/lib/emailSuggest";

export default function CheckoutEmail({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
}) {
  const options = domainOptions(value);
  const fix = options.length === 0 ? domainTypoFix(value) : null;

  return (
    <div className="mb-4 rounded-2xl bg-black/25 px-3 py-3">
      <label
        htmlFor="checkout-email"
        className="block text-base font-black text-white"
      >
        إيميلك{" "}
        <span className="text-sm font-bold text-white/50">(اختياري)</span>
      </label>

      <input
        id="checkout-email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        dir="ltr"
        maxLength={200}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="name@example.com"
        aria-invalid={invalid}
        className={`mt-2 h-12 w-full rounded-xl border bg-black/25 px-3 text-left text-base font-bold text-white outline-none placeholder:text-white/30 focus:border-cyan-300/60 ${invalid ? "border-red-300/70" : "border-white/15"}`}
      />

      {options.length > 0 && (
        <div className="mt-2 grid grid-cols-3 gap-1" dir="ltr">
          {options.map((domain) => (
            <button
              key={domain}
              type="button"
              onClick={() => onChange(withDomain(value, domain))}
              className="rounded-lg bg-[#2a2150] px-0.5 py-2 text-[11px] font-bold min-[390px]:text-xs text-white/85 hover:bg-[#352a63] sm:text-sm"
            >
              @{domain}
            </button>
          ))}
        </div>
      )}

      {fix && (
        <button
          type="button"
          onClick={() => onChange(withDomain(value, fix))}
          className="mt-2 text-sm font-bold text-[#ffc23d] underline"
        >
          تقصد <span dir="ltr">{withDomain(value, fix)}</span>؟
        </button>
      )}

      {invalid && (
        <p role="alert" className="mt-2 text-sm font-bold text-red-200">
          الإيميل فيه غلط، صحّحه أو امسحه وكمّل الدفع.
        </p>
      )}

      <p className="mt-2 text-xs font-bold leading-5 text-white/60">
        بدون حساب. يوصلك كود تشغّل فيه {MAX_DEVICES} أجهزة، ونرسله لإيميلك، ولو
        غيّرت جوالك ترجّعها فيه.
      </p>
    </div>
  );
}
