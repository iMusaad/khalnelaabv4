"use client";

import { useEffect, useRef, useState } from "react";
import RoleDeal, { Stepper } from "@/components/special/RoleDeal";
import { drawContent } from "@/lib/contentClient";
import { assignDakheel, type RoleCard } from "@/lib/roles";

type Phase = "setup" | "deal" | "play" | "reveal";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;

  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function DakheelGame() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState(5);
  const [minutes, setMinutes] = useState(6);
  const [cards, setCards] = useState<RoleCard[]>([]);
  const [place, setPlace] = useState("");
  const [starter, setStarter] = useState(1);
  const [left, setLeft] = useState(0);
  const dealing = useRef(false);

  useEffect(() => {
    if (phase !== "play" || left <= 0) {
      return;
    }

    const timer = window.setTimeout(() => setLeft((value) => value - 1), 1000);

    return () => window.clearTimeout(timer);
  }, [phase, left]);

  function deal() {
    if (dealing.current) {
      return;
    }

    dealing.current = true;

    drawContent<string>("dakheel", 1)
      .then(([next]) => {
        if (!next) {
          return;
        }

        setPlace(next);
        setCards(assignDakheel(players, next));
        setStarter(Math.floor(Math.random() * players) + 1);
        setPhase("deal");
      })
      .finally(() => {
        dealing.current = false;
      });
  }

  const outsider = cards.find(
    (card) => card.game === "dakheel" && !card.place,
  )?.player;

  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-sm space-y-3">
        <p className="text-sm font-bold leading-6 text-white/60">
          كل اللاعبين يعرفون السالفة إلا واحد: الدخيل. تسألون بعض أسئلة، والدخيل
          يحاول ما ينكشف ويكتشف السالفة.
        </p>

        <Stepper
          label="عدد اللاعبين"
          value={players}
          min={3}
          max={12}
          onChange={setPlayers}
        />
        <Stepper
          label="الوقت بالدقايق"
          value={minutes}
          min={3}
          max={10}
          onChange={setMinutes}
        />

        <button
          type="button"
          onClick={deal}
          className="btn-primary w-full py-3 text-lg"
        >
          وزّع الأدوار
        </button>
      </div>
    );
  }

  if (phase === "deal") {
    return (
      <RoleDeal
        cards={cards}
        onDone={() => {
          setLeft(minutes * 60);
          setPhase("play");
        }}
      />
    );
  }

  if (phase === "play") {
    return (
      <div className="mx-auto flex max-w-sm flex-col items-center gap-5 text-center">
        <p className="text-sm font-black text-white/50">يبدأ بالسؤال</p>
        <p className="text-4xl font-black text-[#ffc23d]">لاعب {starter}</p>

        <p
          dir="ltr"
          className={`text-6xl font-black ${left === 0 ? "text-[#ff7a7f]" : ""}`}
        >
          {formatTime(left)}
        </p>

        <p className="text-sm font-bold leading-6 text-white/60">
          {left === 0
            ? "خلص الوقت، صوّتوا مين الدخيل"
            : "كل واحد يسأل اللي بعده سؤال عن السالفة"}
        </p>

        <button
          type="button"
          onClick={() => setPhase("reveal")}
          className="btn-primary w-full py-3 text-lg"
        >
          صوّتنا، اكشف الدخيل
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4 text-center">
      <div className="w-full rounded-3xl bg-[#221a3f] p-6 shadow-[0_6px_0_#140f29]">
        <p className="text-sm font-black text-white/50">الدخيل</p>
        <p className="mt-1 text-4xl font-black text-[#ff7a7f]">
          لاعب {outsider}
        </p>
        <p className="mt-5 text-sm font-black text-white/50">السالفة</p>
        <p className="mt-1 text-3xl font-black text-[#ffc23d]">{place}</p>
      </div>

      <p className="text-sm font-bold leading-6 text-white/60">
        إذا كشفتوه، يقدر يفوز لو خمّن السالفة صح
      </p>

      <button
        type="button"
        onClick={deal}
        className="btn-primary w-full py-3 text-lg"
      >
        جولة ثانية
      </button>
      <button
        type="button"
        onClick={() => setPhase("setup")}
        className="btn-secondary w-full"
      >
        غيّر الإعدادات
      </button>
    </div>
  );
}
