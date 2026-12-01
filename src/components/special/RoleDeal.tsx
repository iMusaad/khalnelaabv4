"use client";

import { useEffect, useMemo, useState } from "react";
import QrCode from "@/components/QrCode";
import { encodeRole, type RoleCard } from "@/lib/roles";

export default function RoleDeal({
  cards,
  onDone,
}: {
  cards: RoleCard[];
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const links = useMemo(
    () => cards.map((card) => `${origin}/r#${encodeRole(card)}`),
    [cards, origin],
  );

  const card = cards[index];
  const last = index === cards.length - 1;

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-4 text-center">
      <p className="text-sm font-black text-white/50">
        كل لاعب يمسح الكود بجواله ويشوف دوره لحاله
      </p>

      <div className="w-full rounded-[20px] bg-[#221a3f] p-4 shadow-[0_5px_0_#140f29]">
        <p className="text-2xl font-black text-[#ffc23d]">لاعب {card.player}</p>

        <div className="mx-auto mt-3 w-fit rounded-[16px] bg-white p-2">
          {origin ? (
            <QrCode
              value={links[index]}
              label={`كود لاعب ${card.player}`}
              className="h-[230px] w-[230px]"
            />
          ) : (
            <div className="h-[230px] w-[230px]" />
          )}
        </div>

        <p className="mt-3 text-sm font-bold text-white/50">
          {index + 1} من {cards.length}
        </p>
      </div>

      <div className="flex w-full gap-3">
        {index > 0 && (
          <button
            type="button"
            onClick={() => setIndex(index - 1)}
            className="btn-secondary flex-1"
          >
            السابق
          </button>
        )}

        <button
          type="button"
          onClick={() => (last ? onDone() : setIndex(index + 1))}
          className="btn-primary flex-1 py-3 text-lg"
        >
          {last ? "الكل شاف دوره" : "اللي بعده"}
        </button>
      </div>
    </div>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#15102b] p-4">
      <span className="text-base font-black text-white/80">{label}</span>

      <div className="flex items-center gap-3" dir="ltr">
        <button
          type="button"
          aria-label={`أقل ${label}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="btn-secondary h-11 w-11 px-0 text-xl"
        >
          −
        </button>
        <span className="w-8 text-center text-2xl font-black">{value}</span>
        <button
          type="button"
          aria-label={`أكثر ${label}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="btn-secondary h-11 w-11 px-0 text-xl"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#15102b] p-4 text-right"
    >
      <span className="text-base font-black text-white/80">{label}</span>
      <span
        className={`rounded-full px-3 py-1 text-sm font-black ${
          checked ? "bg-[#ffc23d] text-[#241339]" : "bg-white/10 text-white/50"
        }`}
      >
        {checked ? "موجود" : "بدون"}
      </span>
    </button>
  );
}
