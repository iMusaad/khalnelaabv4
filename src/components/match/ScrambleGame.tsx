"use client";

import ElapsedTimer from "@/components/match/ElapsedTimer";
import { useEffect, useMemo, useState } from "react";
import QrCode from "@/components/QrCode";
import GameLayout from "@/components/match/GameLayout";
import { InlineJudge } from "@/components/match/Overlays";
import type { WHO_GAME } from "@/data/scramble";
import { drawContent } from "@/lib/contentClient";
import { readRoundState, writeRoundState } from "@/lib/roundState";
import type { RoundPoints, WinnerType } from "@/types/game";

const TOTAL_ROUNDS = 1;

type TeamSide = "side1" | "side2";

type ScrambleRoundState = {
  rounds: typeof WHO_GAME;
  index: number;
  started: boolean;
  revealed: boolean;
  side1Score: number;
  side2Score: number;
};

export default function ScrambleGame({
  side1Name,
  side2Name,
  onRoundEnd,
  roundKey,
  currentRound = 1,
  gameRoundIndex = 0,
}: {
  side1Name: string;
  side2Name: string;
  onRoundEnd: (winner?: WinnerType, points?: RoundPoints) => void;
  roundKey: number;
  currentRound?: number;
  gameRoundIndex?: number;
}) {
  const [index, setIndex] = useState(0);

  const [loaded, setLoaded] = useState(false);

  const [rounds, setRounds] = useState<typeof WHO_GAME>([]);

  const [started, setStarted] = useState(false);

  const [revealed, setRevealed] = useState(false);

  const [origin, setOrigin] = useState("");

  const [side1Score, setSide1Score] = useState(0);

  const [side2Score, setSide2Score] = useState(0);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    setLoaded(true);

    const saved = readRoundState<ScrambleRoundState>("scramble", roundKey);

    if (saved && saved.rounds.length > 0) {
      setRounds(saved.rounds);
      setIndex(saved.index);
      setStarted(saved.started);
      setRevealed(saved.revealed);
      setSide1Score(saved.side1Score);
      setSide2Score(saved.side2Score);
      return;
    }

    let cancelled = false;

    drawContent<(typeof WHO_GAME)[number]>("scramble", TOTAL_ROUNDS).then(
      (picked) => {
        if (cancelled) {
          return;
        }

        setRounds(picked);

        setIndex(0);

        setStarted(false);
        setRevealed(false);

        setSide1Score(0);
        setSide2Score(0);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [roundKey]);

  useEffect(() => {
    if (!loaded || rounds.length === 0) {
      return;
    }

    writeRoundState<ScrambleRoundState>("scramble", roundKey, {
      rounds,
      index,
      started,
      revealed,
      side1Score,
      side2Score,
    });
  }, [
    loaded,
    roundKey,
    rounds,
    index,
    started,
    revealed,
    side1Score,
    side2Score,
  ]);

  const current = rounds[index];

  const activeSide: TeamSide = useMemo(
    () => ((gameRoundIndex + index) % 2 === 0 ? "side1" : "side2"),
    [gameRoundIndex, index],
  );

  const activeTeamName =
    activeSide === "side1" ? side1Name || "فريق 1" : side2Name || "فريق 2";

  const personUrl = current && origin ? `${origin}/person/${current.id}` : "";

  function startGuessing() {
    setStarted(true);
  }

  function finishGame(final1: number, final2: number) {
    onRoundEnd(final1 > final2 ? "side1" : final2 > final1 ? "side2" : "none", {
      side1: final1,
      side2: final2,
    });
  }

  function goNext(next1: number, next2: number) {
    if (index + 1 >= rounds.length) {
      finishGame(next1, next2);

      return;
    }

    setIndex((currentIndex) => currentIndex + 1);

    setStarted(false);
    setRevealed(false);
  }

  function givePoint(winner: "side1" | "side2" | "none") {
    const next1 = side1Score + (winner === "side1" ? 1 : 0);

    const next2 = side2Score + (winner === "side2" ? 1 : 0);

    setSide1Score(next1);
    setSide2Score(next2);

    goNext(next1, next2);
  }

  function markCorrect() {
    givePoint(activeSide);
  }

  function markWrong() {
    givePoint("none");
  }

  if (!current) {
    if (!loaded) return null;

    return (
      <div className="text-center text-white">
        <p>ما فيه شخصيات كافية</p>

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

  return (
    <>
      <GameLayout
        reportItem={current?.answer}
        title="منهو ذا؟"
        side1={side1Name || "فريق 1"}
        side2={side2Name || "فريق 2"}
        side1Score={side1Score}
        side2Score={side2Score}
        turn={activeTeamName}
        turnSide={activeSide}
        currentRound={currentRound}
        game="scramble"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {rounds.length > 1 && (
              <div className="text-sm font-bold text-white/50">
                الشخصية <span className="text-white">{index + 1}</span>
                {" / "}
                {rounds.length}
              </div>
            )}

            {started && !revealed && <ElapsedTimer key={index} />}

            {!started && !revealed && (
              <div className="text-sm font-black text-white/80">
                واحد من {activeTeamName} يمسح الكود
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-[#221a3f] p-5 sm:p-6 shadow-[0_6px_0_#140f29]">
            {!revealed ? (
              <div className="flex flex-col items-center gap-4">
                <div className="rounded-2xl bg-white p-2.5">
                  {personUrl ? (
                    <QrCode
                      value={personUrl}
                      label="كود الشخصية"
                      className="h-[220px] w-[220px] sm:h-[240px] sm:w-[240px]"
                    />
                  ) : (
                    <div className="h-[220px] w-[220px] sm:h-[240px] sm:w-[240px]" />
                  )}
                </div>

                <div>
                  <p className="text-lg font-black text-white">
                    امسح وشوف الشخصية
                  </p>

                  <p className="mt-1 text-sm font-bold text-white/50">
                    واحد منكم يمسح الكود بجواله ويوصف الشخصية بالكلام لفريقه
                  </p>

                  <p className="mt-1 text-sm font-bold text-[#ffc23d]">
                    ممنوع تقول الاسم أو أي جزء منه
                  </p>

                  <p className="mt-1 text-xs font-bold text-white/40">
                    الشخصيات: مشاهير ولاعبين وشخصيات مسلسلات
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <img
                  src={current.image}
                  alt={current.answer}
                  className="mx-auto max-h-[300px] max-w-full rounded-3xl object-contain sm:max-h-[420px]"
                />

                <p className="mt-4 text-2xl font-black text-white">
                  {current.answer}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {!started && !revealed && (
              <button
                type="button"
                onClick={startGuessing}
                className="btn-primary"
              >
                ابدأ الوصف
              </button>
            )}

            {started && !revealed && (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="btn-primary"
              >
                إظهار الإجابة
              </button>
            )}

            {revealed && (
              <InlineJudge
                resetKey={index}
                teamName={activeTeamName}
                onCorrect={markCorrect}
                onWrong={markWrong}
              />
            )}
          </div>
        </div>
      </GameLayout>
    </>
  );
}
