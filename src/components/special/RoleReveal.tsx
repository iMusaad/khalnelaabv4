"use client";

import { useEffect, useState } from "react";
import { MAFIA_ROLE_LABELS, decodeRole, type RoleCard } from "@/lib/roles";

const MAFIA_HINTS = {
  mafia: "بالليل تتفقون مع جماعتك على واحد تطلعونه",
  doctor: "بالليل تختار واحد تحميه، حتى نفسك",
  detective: "بالليل تسأل الراوي عن واحد: مافيا ولا لا؟",
  citizen: "دورك تكتشف المافيا بالنقاش والتصويت",
} as const;

export default function RoleReveal() {
  const [card, setCard] = useState<RoleCard | null | undefined>(undefined);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const read = () => {
      setCard(decodeRole(window.location.hash.slice(1)));
      setShown(false);
    };

    read();
    window.addEventListener("hashchange", read);

    return () => window.removeEventListener("hashchange", read);
  }, []);

  if (card === undefined) {
    return null;
  }

  if (!card) {
    return (
      <p className="text-center text-lg font-black text-white/70">
        الكود ما اشتغل، امسحه مرة ثانية
      </p>
    );
  }

  const title = card.game === "dakheel" ? "مين الدخيل؟" : "صيد المافيا";

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 text-center">
      <p className="text-sm font-black text-white/45">{title}</p>
      <p className="text-2xl font-black">لاعب {card.player}</p>

      {!shown ? (
        <button
          type="button"
          onClick={() => setShown(true)}
          className="btn-primary w-full py-4 text-xl"
        >
          اعرض دوري
        </button>
      ) : (
        <div className="w-full rounded-3xl bg-[#221a3f] p-6 shadow-[0_6px_0_#140f29]">
          {card.game === "dakheel" ? (
            card.place ? (
              <>
                <p className="text-sm font-black text-white/50">السالفة</p>
                <p className="mt-2 text-4xl font-black text-[#ffc23d]">
                  {card.place}
                </p>
                <p className="mt-4 text-sm font-bold leading-6 text-white/60">
                  اسأل وجاوب بدون ما تفضح السالفة، ودوّر مين الدخيل
                </p>
              </>
            ) : (
              <>
                <p className="text-4xl font-black text-[#ff7a7f]">أنت الدخيل</p>
                <p className="mt-4 text-sm font-bold leading-6 text-white/60">
                  ما تعرف السالفة. اسمع وجاوب كأنك تعرفها، وحاول تكتشفها قبل ما
                  يكشفونك
                </p>
              </>
            )
          ) : (
            <>
              <p className="text-sm font-black text-white/50">دورك</p>
              <p
                className={`mt-2 text-4xl font-black ${
                  card.role === "mafia" ? "text-[#ff7a7f]" : "text-[#ffc23d]"
                }`}
              >
                {MAFIA_ROLE_LABELS[card.role]}
              </p>
              {card.role === "mafia" && card.team.length > 0 && (
                <p className="mt-3 text-base font-black text-white/80">
                  جماعتك: {card.team.map((p) => `لاعب ${p}`).join("، ")}
                </p>
              )}
              <p className="mt-4 text-sm font-bold leading-6 text-white/60">
                {MAFIA_HINTS[card.role]}
              </p>
            </>
          )}

          <button
            type="button"
            onClick={() => setShown(false)}
            className="btn-secondary mt-6 w-full"
          >
            اخفِ
          </button>
        </div>
      )}

      <p className="text-xs font-bold text-white/40">لا تخلي أحد يشوف شاشتك</p>
    </div>
  );
}
