"use client";

import { useState } from "react";
import RoleDeal, { Stepper, Toggle } from "@/components/special/RoleDeal";
import {
  MAFIA_ROLE_LABELS,
  assignMafia,
  mafiaWinner,
  suggestedMafiaCount,
  type MafiaRole,
  type RoleCard,
} from "@/lib/roles";

type Phase = "setup" | "deal" | "play";

function nightSteps(doctor: boolean, detective: boolean) {
  return [
    "الكل يسكّر عيونه",
    "المافيا تفتح عيونها، وتتفق بالإشارة على واحد تطلعه، وبعدين تسكّر",
    ...(doctor
      ? ["الطبيب يفتح عيونه، ويأشر على واحد يحميه، وبعدين يسكّر"]
      : []),
    ...(detective
      ? ["المحقق يفتح عيونه، ويأشر على واحد، والراوي يرد بإيماءة: مافيا ولا لا"]
      : []),
    "الصبح: الكل يفتح، والراوي يعلن مين طلع، إلا إذا الطبيب حماه",
    "نقاش وتصويت، واللي ياخذ أكثر أصوات يطلع",
  ];
}

export default function MafiaGame() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState(8);
  const [mafia, setMafia] = useState(suggestedMafiaCount(8));
  const [doctor, setDoctor] = useState(true);
  const [detective, setDetective] = useState(true);
  const [cards, setCards] = useState<RoleCard[]>([]);
  const [alive, setAlive] = useState<boolean[]>([]);
  const [showRoles, setShowRoles] = useState(false);

  const maxMafia = Math.max(1, Math.floor((players - 1) / 2));
  const roles = cards.map((card) =>
    card.game === "mafia" ? card.role : "citizen",
  ) as MafiaRole[];
  const winner = phase === "play" ? mafiaWinner(roles, alive) : null;

  function changePlayers(value: number) {
    setPlayers(value);
    setMafia(suggestedMafiaCount(value));
  }

  function deal() {
    setCards(assignMafia(players, mafia, doctor, detective));
    setAlive(Array<boolean>(players).fill(true));
    setShowRoles(false);
    setPhase("deal");
  }

  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-sm space-y-3">
        <p className="text-sm font-bold leading-6 text-white/60">
          واحد يكون الراوي ويمسك هذا الجوال، والباقي لاعبين. المافيا تطلع واحد
          كل ليلة، والباقي يحاولون يكشفونهم بالنقاش والتصويت.
        </p>

        <Stepper
          label="عدد اللاعبين"
          value={players}
          min={5}
          max={15}
          onChange={changePlayers}
        />
        <Stepper
          label="عدد المافيا"
          value={Math.min(mafia, maxMafia)}
          min={1}
          max={maxMafia}
          onChange={setMafia}
        />
        <Toggle label="الطبيب" checked={doctor} onChange={setDoctor} />
        <Toggle label="المحقق" checked={detective} onChange={setDetective} />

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
    return <RoleDeal cards={cards} onDone={() => setPhase("play")} />;
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      {winner && (
        <div className="rounded-3xl bg-[#221a3f] p-6 text-center shadow-[0_6px_0_#140f29]">
          <p className="text-sm font-black text-white/50">خلصت اللعبة</p>
          <p
            className={`mt-2 text-3xl font-black ${
              winner === "mafia" ? "text-[#ff7a7f]" : "text-[#4ade80]"
            }`}
          >
            {winner === "mafia" ? "المافيا فازت" : "أهل البلد فازوا"}
          </p>
          <button
            type="button"
            onClick={deal}
            className="btn-primary mt-5 w-full py-3"
          >
            لعبة جديدة
          </button>
        </div>
      )}

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <h2 className="text-lg font-black">دليل الراوي</h2>
        <ol className="mt-3 list-inside list-decimal space-y-2 text-sm font-bold leading-6 text-white/75">
          {nightSteps(doctor, detective).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl bg-[#221a3f] p-5 shadow-[0_6px_0_#140f29]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-black">اللاعبين</h2>
          <button
            type="button"
            onClick={() => setShowRoles(!showRoles)}
            className="text-sm font-black text-[#ffc23d]"
          >
            {showRoles ? "اخفِ الأدوار" : "اعرض الأدوار للراوي"}
          </button>
        </div>

        <ul className="mt-3 grid grid-cols-2 gap-2">
          {roles.map((role, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() =>
                  setAlive(
                    alive.map((value, i) => (i === index ? !value : value)),
                  )
                }
                className={`w-full rounded-xl p-3 text-right ${
                  alive[index] ? "bg-[#15102b]" : "bg-[#15102b]/40 opacity-50"
                }`}
              >
                <span
                  className={`block font-black ${alive[index] ? "" : "line-through"}`}
                >
                  لاعب {index + 1}
                </span>
                {showRoles && (
                  <span
                    className={`block text-xs font-bold ${
                      role === "mafia" ? "text-[#ff7a7f]" : "text-white/50"
                    }`}
                  >
                    {MAFIA_ROLE_LABELS[role]}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>

        <p className="mt-3 text-xs font-bold text-white/40">
          اضغط على اللاعب اللي طلع عشان تشطبه
        </p>
      </section>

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
