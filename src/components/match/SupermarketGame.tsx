"use client";

import { useEffect, useState } from "react";

import GameLayout from "@/components/match/GameLayout";
import RiyalSign from "@/components/RiyalSign";
import type { SupermarketItem } from "@/data/supermarket";
import { drawContent } from "@/lib/contentClient";
import { shuffle } from "@/lib/deck";
import { readRoundState, writeRoundState } from "@/lib/roundState";
import type { RoundPoints, WinnerType } from "@/types/game";

type TeamSide = "side1" | "side2";

type Phase = "first" | "second" | "reveal";

const BASKET_SIZES = [1, 1, 1, 1, 3, 3];

const MAX_DIGITS = 4;

const KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ".", "0", "back"];

type SupermarketRoundState = {
  baskets: SupermarketItem[][];
  index: number;
  phase: Phase;
  guesses: { side1: string; side2: string };
  side1Score: number;
  side2Score: number;
};

function makeBaskets(items: SupermarketItem[]) {
  const sizes = [1, ...shuffle(BASKET_SIZES.slice(1))];
  const baskets: SupermarketItem[][] = [];
  let cursor = 0;

  for (const size of sizes) {
    const basket = items.slice(cursor, cursor + size);

    if (basket.length < size) {
      break;
    }

    baskets.push(basket);
    cursor += size;
  }

  return baskets;
}

function basketTotal(basket: SupermarketItem[]) {
  return (
    Math.round(basket.reduce((sum, item) => sum + item.price, 0) * 100) / 100
  );
}

function formatPrice(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function pressKey(value: string, key: string) {
  if (key === "back") {
    return value.slice(0, -1);
  }

  if (key === ".") {
    if (value.includes(".")) return value;

    return value === "" ? "0." : `${value}.`;
  }

  const [whole, fraction] = value.split(".");

  if (fraction !== undefined) {
    return fraction.length >= 2 ? value : `${value}${key}`;
  }

  if (whole === "0") {
    return key;
  }

  return whole.length >= MAX_DIGITS ? value : `${value}${key}`;
}

export default function SupermarketGame({
  side1Name,
  side2Name,
  onRoundEnd,
  roundKey,
  currentRound = 1,
  gameRoundIndex = 0,
  trial = false,
}: {
  side1Name: string;
  side2Name: string;
  onRoundEnd: (winner?: WinnerType, points?: RoundPoints) => void;
  roundKey: number;
  currentRound?: number;
  gameRoundIndex?: number;
  trial?: boolean;
}) {
  const [baskets, setBaskets] = useState<SupermarketItem[][]>([]);

  const [index, setIndex] = useState(0);

  const [phase, setPhase] = useState<Phase>("first");

  const [guesses, setGuesses] = useState({ side1: "", side2: "" });

  const [side1Score, setSide1Score] = useState(0);

  const [side2Score, setSide2Score] = useState(0);

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);

    const saved = readRoundState<SupermarketRoundState>(
      "supermarket",
      roundKey,
    );

    if (saved && saved.baskets.length > 0) {
      setBaskets(saved.baskets);
      setIndex(saved.index);
      setPhase(saved.phase);
      setGuesses(saved.guesses);
      setSide1Score(saved.side1Score);
      setSide2Score(saved.side2Score);
      return;
    }

    let cancelled = false;

    const needed = trial
      ? 1
      : BASKET_SIZES.reduce((sum, size) => sum + size, 0);

    drawContent<SupermarketItem>(
      trial ? "supermarket-trial" : "supermarket",
      needed,
    ).then((picked) => {
      if (cancelled) {
        return;
      }

      setBaskets(makeBaskets(picked));
      setIndex(0);
      setPhase("first");
      setGuesses({ side1: "", side2: "" });
      setSide1Score(0);
      setSide2Score(0);
    });

    return () => {
      cancelled = true;
    };
  }, [roundKey, trial]);

  useEffect(() => {
    if (!loaded || baskets.length === 0) {
      return;
    }

    writeRoundState<SupermarketRoundState>("supermarket", roundKey, {
      baskets,
      index,
      phase,
      guesses,
      side1Score,
      side2Score,
    });
  }, [
    loaded,
    roundKey,
    baskets,
    index,
    phase,
    guesses,
    side1Score,
    side2Score,
  ]);

  const basket = baskets[index];

  const firstSide: TeamSide =
    (gameRoundIndex + index) % 2 === 0 ? "side1" : "side2";

  const secondSide: TeamSide = firstSide === "side1" ? "side2" : "side1";

  const nameOf = (side: TeamSide) =>
    side === "side1" ? side1Name || "فريق 1" : side2Name || "فريق 2";

  const typingSide: TeamSide | null =
    phase === "first" ? firstSide : phase === "second" ? secondSide : null;

  const total = basket ? basketTotal(basket) : 0;

  const diff1 = Math.abs(Number(guesses.side1 || 0) - total);

  const diff2 = Math.abs(Number(guesses.side2 || 0) - total);

  const winner: WinnerType =
    phase !== "reveal" || Math.abs(diff1 - diff2) < 0.005
      ? "none"
      : diff1 < diff2
        ? "side1"
        : "side2";

  useEffect(() => {
    if (!typingSide) {
      return;
    }

    const side = typingSide;

    function listener(event: KeyboardEvent) {
      const key =
        event.key === "Backspace"
          ? "back"
          : event.key === "," || event.key === "٫"
            ? "."
            : event.key;

      if (KEYS.includes(key)) {
        event.preventDefault();
        setGuesses((previous) => ({
          ...previous,
          [side]: pressKey(previous[side], key),
        }));
      }
    }

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, [typingSide]);

  function press(key: string) {
    if (!typingSide) {
      return;
    }

    const side = typingSide;

    setGuesses((previous) => ({
      ...previous,
      [side]: pressKey(previous[side], key),
    }));
  }

  function confirmGuess() {
    if (!typingSide || !Number(guesses[typingSide])) {
      return;
    }

    setPhase(phase === "first" ? "second" : "reveal");
  }

  function goNext() {
    const next1 = side1Score + (winner === "side1" ? 1 : 0);

    const next2 = side2Score + (winner === "side2" ? 1 : 0);

    setSide1Score(next1);
    setSide2Score(next2);

    if (index + 1 >= baskets.length) {
      onRoundEnd(next1 > next2 ? "side1" : next2 > next1 ? "side2" : "none", {
        side1: next1,
        side2: next2,
      });
      return;
    }

    setIndex(index + 1);
    setPhase("first");
    setGuesses({ side1: "", side2: "" });
  }

  if (!basket) {
    if (!loaded) return null;

    return (
      <div className="text-center text-white">
        <p>ما فيه منتجات كافية</p>

        <button
          type="button"
          onClick={() => onRoundEnd("none")}
          className="btn-primary mt-4"
        >
          إنهاء اللعبة
        </button>
      </div>
    );
  }

  const credited = basket.filter((item) => item.author);

  const typedValue = typingSide ? guesses[typingSide] : "";

  return (
    <GameLayout
      reportItem={basket.map((item) => `${item.name} ${item.size}`).join("، ")}
      title="سوبر ماركت"
      side1={side1Name || "فريق 1"}
      side2={side2Name || "فريق 2"}
      side1Score={side1Score}
      side2Score={side2Score}
      turn={typingSide ? nameOf(typingSide) : "وش السعر؟"}
      turnSide={typingSide ?? undefined}
      currentRound={currentRound}
      game="supermarket"
    >
      <div className="flex flex-col gap-4">
        <p className="text-center text-sm font-bold text-white/50">
          السلة {index + 1} من {baskets.length}
          {" · "}
          <span className="font-black text-[#ffb21e]">
            {basket.length > 1
              ? `كم مجموع ${basket.length} منتجات؟`
              : "كم سعره؟"}
          </span>
        </p>

        {phase !== "reveal" && (
          <p className="mx-auto rounded-2xl border-2 border-[#ffc23d] bg-[#ffc23d]/10 px-4 py-2 text-center text-sm font-black text-[#ffc23d] sm:text-base">
            ممنوع تستخدمون الحاسبة، الحساب براسكم
          </p>
        )}

        <ul
          className={`mx-auto grid w-full gap-3 ${
            basket.length > 1
              ? "max-w-[640px] grid-cols-3"
              : "max-w-[210px] sm:max-w-[260px]"
          }`}
        >
          {basket.map((item) => (
            <li
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl bg-[#221a3f] shadow-[0_5px_0_#140f29]"
            >
              <div className="relative aspect-square bg-white">
                <img
                  src={item.image}
                  alt={item.name}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
                />
              </div>

              <div className="px-2 py-2 text-center">
                <p className="text-sm font-black leading-tight sm:text-base">
                  {item.name}
                </p>
                <p className="mt-0.5 text-xs font-bold text-white/55">
                  {item.size}
                </p>
                {phase === "reveal" && basket.length > 1 && (
                  <p className="mt-1 text-sm font-black text-[#ffc23d]">
                    {formatPrice(item.price)} <RiyalSign />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>

        {phase !== "reveal" ? (
          <div className="mx-auto w-full max-w-[320px]">
            {phase === "second" && (
              <p className="mb-2 text-center text-sm font-bold text-white/55">
                {nameOf(firstSide)} حطوا سعرهم، والحين دور {nameOf(secondSide)}
              </p>
            )}

            <div
              dir="ltr"
              className="flex h-16 items-center justify-between rounded-2xl bg-[#0d0a1c] px-4 shadow-[inset_0_3px_0_rgba(0,0,0,0.35)]"
            >
              <span className="text-xl text-white/40">
                <RiyalSign />
              </span>
              <span className="text-4xl font-black tabular-nums text-white">
                {typedValue || "0"}
              </span>
            </div>

            <div dir="ltr" className="mt-3 grid grid-cols-3 gap-2">
              {KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => press(key)}
                  aria-label={key === "back" ? "مسح" : key}
                  className="h-14 rounded-xl bg-[#2a2150] text-2xl font-black text-white shadow-[0_4px_0_#140f29] transition-transform active:translate-y-0.5 active:shadow-[0_2px_0_#140f29] [@media(hover:hover)]:hover:bg-[#342a60]"
                >
                  {key === "back" ? "⌫" : key}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={confirmGuess}
              disabled={!Number(typedValue)}
              className="btn-primary mt-3 w-full py-3 text-lg"
            >
              ثبّتوا السعر
            </button>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[420px] animate-fade-in-up text-center">
            <p className="text-sm font-bold text-white/55">
              {basket.length > 1 ? "المجموع" : "السعر"} بمتوسط السوبرماركتات
            </p>
            <p className="mt-1 text-5xl font-black text-[#ffc23d]">
              {formatPrice(total)} <RiyalSign />
            </p>
            {basket.length === 1 && (
              <p className="mt-2 text-xs font-bold text-white/45">
                {basket[0].prices
                  .map((entry) => `${entry.store} ${formatPrice(entry.price)}`)
                  .join(" · ")}
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              {(["side1", "side2"] as TeamSide[]).map((side) => {
                const guess = Number(guesses[side]);
                const diff = Math.abs(guess - total);
                const won = winner === side;

                return (
                  <div
                    key={side}
                    className={`rounded-2xl px-3 py-3 ${
                      won
                        ? side === "side1"
                          ? "bg-[#ff5a5f] shadow-[0_5px_0_#c2343a]"
                          : "bg-[#2f9bff] shadow-[0_5px_0_#1662b8]"
                        : "bg-[#221a3f] shadow-[0_5px_0_#140f29]"
                    }`}
                  >
                    <p className="text-sm font-black">{nameOf(side)}</p>
                    <p className="mt-1 text-2xl font-black">
                      {formatPrice(guess)} <RiyalSign />
                    </p>
                    <p className="mt-1 text-xs font-bold opacity-75">
                      {diff < 0.005
                        ? "بالضبط"
                        : `${guess > total ? "زايد" : "ناقص"} ${formatPrice(
                            Math.round(diff * 100) / 100,
                          )}`}
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-lg font-black">
              {winner === "none"
                ? "تعادل، ولا أحد ياخذ النقطة"
                : `${nameOf(winner)} أقرب، وياخذون نقطة`}
            </p>

            <button
              type="button"
              onClick={goNext}
              className="btn-primary mt-4 min-w-[180px]"
            >
              {index + 1 >= baskets.length ? "إنهاء اللعبة" : "السلة الجاية"}
            </button>
          </div>
        )}

        {credited.length > 0 && (
          <p className="text-center text-[11px] font-bold text-white/30">
            {credited.length > 1 ? "الصور" : "الصورة"}:{" "}
            {credited
              .map((item) => `${item.author} · ${item.license}`)
              .join("، ")}
          </p>
        )}
      </div>
    </GameLayout>
  );
}
