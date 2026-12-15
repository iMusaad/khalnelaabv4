import Link from "next/link";
import { OverlayHeading, OverlayShell } from "@/components/match/Overlays";
import { LOCKED_CARD_COUNT } from "@/data/quizCards";
import { getCurrentPrice } from "@/lib/pricing";
import { quizCategoryMeta } from "@/data/quiz/meta";
import { getGameName, getGamesLabel } from "@/lib/matchLabels";
import type { Round } from "@/lib/matchQueue";
import type { GameStat, ModeType, RoundStat } from "@/types/match";

function getGameStats(roundStats: RoundStat[]) {
  return roundStats.reduce<GameStat[]>((result, stat) => {
    const existing = result.find((item) => item.game === stat.game);

    const points1 = stat.side1Points ?? (stat.winner === "side1" ? 1 : 0);

    const points2 = stat.side2Points ?? (stat.winner === "side2" ? 1 : 0);

    if (existing) {
      existing.total += 1;
      existing.side1Points += points1;
      existing.side2Points += points2;

      if (stat.winner === "side1") {
        existing.side1Wins += 1;
      }

      if (stat.winner === "side2") {
        existing.side2Wins += 1;
      }

      if (stat.winner === "none") {
        existing.draws += 1;
      }

      return result;
    }

    result.push({
      game: stat.game,
      side1Wins: stat.winner === "side1" ? 1 : 0,
      side2Wins: stat.winner === "side2" ? 1 : 0,
      side1Points: points1,
      side2Points: points2,
      draws: stat.winner === "none" ? 1 : 0,
      total: 1,
    });

    return result;
  }, []);
}

export type ShareAction = "share" | "save";

const SHARE_ACTIONS: { action: ShareAction; label: string }[] = [
  { action: "share", label: "شارك" },
  { action: "save", label: "حفظ الصورة" },
];

export function WinnerOverlay({
  show,
  winnerName,
  isDraw,
  mode,
  side1Name,
  side2Name,
  side1Score,
  side2Score,
  roundStats,
  sharing,
  onReplay,
  onChangeGames,
  onGoHome,
  onShare,
  trial = false,
}: {
  trial?: boolean;
  show: boolean;
  winnerName: string;
  isDraw: boolean;
  mode: ModeType;
  side1Name: string;
  side2Name: string;
  side1Score: number;
  side2Score: number;
  roundStats: RoundStat[];
  sharing: boolean;
  onReplay: () => void;
  onChangeGames: () => void;
  onGoHome: () => void;
  onShare: (action: ShareAction) => void;
}) {
  if (!show) return null;

  const totalDraws = roundStats.filter((stat) => stat.winner === "none").length;

  const gameStats = getGameStats(roundStats);

  const side1Leads = side1Score > side2Score;

  const side2Leads = side2Score > side1Score;

  return (
    <OverlayShell size="lg">
      <OverlayHeading
        kicker={mode === "quick" ? "خلصت اللعبة" : "خلصت الجلسة"}
        title={isDraw ? "تعادل!" : "كفووو!"}
      />

      <p className="mt-2 text-xl font-black text-white [overflow-wrap:anywhere] sm:text-3xl">
        {isDraw ? "الفريقين قدّها" : `الفائز: ${winnerName}`}
      </p>

      <div className="mx-auto mt-5 grid max-w-2xl grid-cols-[1fr_auto_1fr] items-stretch gap-2 sm:mt-6 sm:gap-4">
        <div
          className={`min-w-0 rounded-[24px] p-3 sm:p-5 ${
            side1Leads
              ? "bg-[#ff5a5f] text-white shadow-[0_6px_0_#c2343a]"
              : "bg-[#221a3f] text-white/75 shadow-[0_6px_0_#140f29]"
          }`}
        >
          <p
            dir="auto"
            className="line-clamp-2 text-sm font-black [overflow-wrap:anywhere] sm:text-base"
          >
            {side1Name || "فريق 1"}
          </p>

          <p className="mt-2 text-5xl font-black leading-none sm:text-6xl">
            {side1Score}
          </p>
        </div>

        <div className="flex items-center justify-center text-2xl font-black text-white/25 sm:text-3xl">
          -
        </div>

        <div
          className={`min-w-0 rounded-[24px] p-3 sm:p-5 ${
            side2Leads
              ? "bg-[#2f9bff] text-white shadow-[0_6px_0_#1662b8]"
              : "bg-[#221a3f] text-white/75 shadow-[0_6px_0_#140f29]"
          }`}
        >
          <p
            dir="auto"
            className="line-clamp-2 text-sm font-black [overflow-wrap:anywhere] sm:text-base"
          >
            {side2Name || "فريق 2"}
          </p>

          <p className="mt-2 text-5xl font-black leading-none sm:text-6xl">
            {side2Score}
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm font-bold text-white/45">
        {mode === "session"
          ? getGamesLabel(gameStats.length)
          : roundStats[0]
            ? getGameName(roundStats[0].game)
            : ""}
        {mode !== "session" && totalDraws > 0 && ` • تعادل ${totalDraws}`}
      </p>

      {trial && (
        <div className="mx-auto mt-5 max-w-md rounded-3xl bg-[#ffc23d] p-5 text-center text-[#241339] shadow-[0_6px_0_#c7870f]">
          <p className="text-xl font-black leading-snug">عجبتكم؟</p>
          <p className="mt-2 text-base font-bold leading-7">
            إذا اشتريتوها تاخذون {getGamesLabel(LOCKED_CARD_COUNT)} زيادة الحين،
            وأي لعبة جديدة تنزل توصلكم مجاناً
          </p>
          <Link
            href="/buy"
            prefetch={false}
            className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-[#241339] px-6 py-3 text-lg font-black text-white"
          >
            اشتروها بـ {getCurrentPrice()} ريال
          </Link>
        </div>
      )}

      {mode === "session" && gameStats.length > 0 && (
        <div className="mt-5 border-t border-white/10 pt-4 text-right">
          <p className="mb-3 text-base font-black text-white/80">
            نقاط كل لعبة
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {gameStats.map((stat) => (
              <div
                key={stat.game}
                className="flex items-center justify-between gap-3 border-b border-white/10 px-1 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-white sm:text-base">
                    {getGameName(stat.game)}
                  </p>

                  <p className="text-xs font-bold text-white/40">
                    {stat.draws > 0 ? `تعادل ${stat.draws}` : ""}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5" dir="rtl">
                  <span
                    className={`flex h-9 min-w-[38px] items-center justify-center rounded-xl border px-2 text-lg font-black ${
                      stat.side1Points > stat.side2Points
                        ? "border-transparent bg-[#ff5a5f] text-white"
                        : "border-transparent bg-[#221a3f] text-white/60"
                    }`}
                  >
                    {stat.side1Points}
                  </span>

                  <span className="text-white/25">-</span>

                  <span
                    className={`flex h-9 min-w-[38px] items-center justify-center rounded-xl border px-2 text-lg font-black ${
                      stat.side2Points > stat.side1Points
                        ? "border-transparent bg-[#2f9bff] text-white"
                        : "border-transparent bg-[#221a3f] text-white/60"
                    }`}
                  >
                    {stat.side2Points}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-3">
        <button
          type="button"
          onClick={onReplay}
          className={mode === "quick" ? "btn-secondary" : "btn-primary"}
        >
          {mode === "quick" ? "نلعبها مرة ثانية" : "نعيدها بنفس الألعاب"}
        </button>

        <button type="button" onClick={onChangeGames} className="btn-secondary">
          {mode === "quick" ? "نغيّر الإعدادات" : "نغيّر الألعاب"}
        </button>

        <button type="button" onClick={onGoHome} className="btn-secondary">
          الرئيسية
        </button>
      </div>

      <div className="mt-5">
        <p className="text-center text-sm font-black text-white/55">
          شاركوا النتيجة
        </p>

        <div className="mx-auto mt-2 grid max-w-xs grid-cols-2 gap-2">
          {SHARE_ACTIONS.map((item) => (
            <button
              key={item.action}
              type="button"
              onClick={() => onShare(item.action)}
              disabled={sharing}
              className="btn-secondary px-2 text-sm disabled:opacity-60"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </OverlayShell>
  );
}

export function CountdownOverlay({ countdown }: { countdown: number }) {
  return (
    <OverlayShell size="sm" zIndex="z-[998]">
      <p className="text-xl font-black text-white/70">استعدوا</p>

      <p key={countdown} className="arcade-title animate-fade-in-up mt-4">
        {countdown === 0 ? "يلا!" : countdown}
      </p>
    </OverlayShell>
  );
}

export function TransitionOverlay({ nextRound }: { nextRound: Round }) {
  return (
    <OverlayShell zIndex="z-[998]">
      <p className="text-sm font-black text-white/50">اللي بعدها</p>

      <p className="mt-4 text-3xl font-black text-white sm:text-4xl">
        {getGameName(nextRound.game)}
      </p>

      {nextRound.category && (
        <p className="mt-3 text-base font-bold text-white/60">
          {quizCategoryMeta[nextRound.category].title}
        </p>
      )}
    </OverlayShell>
  );
}

export function RoundResultOverlay({
  show,
  winnerName,
  isDraw,
  side1Name,
  side2Name,
  gained,
}: {
  show: boolean;
  winnerName: string;
  isDraw: boolean;
  side1Name: string;
  side2Name: string;
  gained: { side1: number; side2: number };
}) {
  if (!show) return null;

  return (
    <OverlayShell>
      <OverlayHeading
        kicker="خلصت اللعبة"
        title={isDraw ? "تعادل!" : "كفووو!"}
      />

      <p className="arcade-winner mt-5 [overflow-wrap:anywhere]">
        {isDraw ? "تعادلتوا بهاللعبة" : `اللعبة لـ ${winnerName}`}
      </p>

      <div className="mt-4 flex justify-center gap-6 text-lg font-black">
        <span className="text-[#ff5a5f]">
          {side1Name} <span dir="ltr">+{gained.side1}</span>
        </span>
        <span className="text-[#2f9bff]">
          {side2Name} <span dir="ltr">+{gained.side2}</span>
        </span>
      </div>
    </OverlayShell>
  );
}
