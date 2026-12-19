"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { posterThumb } from "@/lib/poster";
import PosterFlip from "@/components/PosterFlip";
import GameArt, { groupFor } from "@/components/GameArt";
import { getHowToPlay } from "@/data/howToPlay";
import TeamSplitter from "@/components/TeamSplitter";
import LockIcon from "@/components/LockIcon";
import { FREE_QUIZ_CATEGORIES, isFreeGame } from "@/lib/trial";
import { UPCOMING_GAME_IDS } from "@/data/upcomingGames";
import { GAME_GROUPS, gameGroupOf } from "@/data/gameGroups";
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import PixelHero from "@/components/PixelHero";
import {
  allQuizCategoryList,
  quizCategoryMeta,
  type QuizCategoryKey,
} from "@/data/quiz/meta";
import { QUIZ_LABELS } from "@/data/quizCards";
import { trackEvent } from "@/lib/analytics";
import { getDefaultRounds } from "@/lib/matchQueue";
import { getGamesLabel } from "@/lib/matchLabels";

type SetupGameId =
  | "word"
  | "quiz"
  | "scramble"
  | "wheel"
  | "categories"
  | "draw"
  | "logo"
  | "country"
  | "club"
  | "car"
  | "zoom"
  | "focus"
  | "letters"
  | "geo"
  | "supermarket";

type SetupGameProps = {
  mode?: "session" | "quick";
  side1: string;
  side2: string;
  setSide1: (value: string) => void;
  setSide2: (value: string) => void;
  selectedGames: SetupGameId[];
  pinnedGame?: SetupGameId | null;
  setSelectedGames: Dispatch<SetStateAction<SetupGameId[]>>;
  quizCategories: QuizCategoryKey[];
  setQuizCategories: Dispatch<SetStateAction<QuizCategoryKey[]>>;
  onStart: () => void;
  trial?: boolean;
};

const GAMES: {
  id: SetupGameId;
  name: string;
  image: string;
}[] = [
  {
    id: "logo",
    name: "عينك عالشعار",
    image: "/images/posters/Logogame-2.png",
  },
  {
    id: "car",
    name: "عينك عالموتر",
    image: "/images/posters/Cargame-2.png",
  },
  {
    id: "scramble",
    name: "منهو ذا؟",
    image: "/images/posters/Whogame-2.png",
  },
  {
    id: "club",
    name: "وش ناديك؟",
    image: "/images/posters/Clubgame-2.png",
  },
  {
    id: "country",
    name: "وش علمك؟",
    image: "/images/posters/Countries-2.png",
  },
  {
    id: "geo",
    name: "ثبّت الموقع",
    image: "/images/posters/Geogame-3.png",
  },
  {
    id: "categories",
    name: "إنسان حيوان نبات جماد بلاد",
    image: "/images/posters/Categoriesgame-2.png",
  },
  {
    id: "word",
    name: "خمن الكلمة",
    image: "/images/posters/wordgame-2.png",
  },
  {
    id: "wheel",
    name: "لف وخمن",
    image: "/images/posters/Wheelgame-2.png",
  },
  {
    id: "draw",
    name: "خمن المثل",
    image: "/images/posters/Proverbgame-2.png",
  },
  {
    id: "quiz",
    name: "أسئلة وأجوبة",
    image: "/images/posters/Quizgame-2.png",
  },
  {
    id: "zoom",
    name: "عينك عالبوستر",
    image: "/images/posters/Postergame.png",
  },
  {
    id: "focus",
    name: "ركز يانايم",
    image: "/images/posters/Focusgame.png",
  },
  {
    id: "letters",
    name: "خلية الحروف",
    image: "/images/posters/Lettersgame.png",
  },
  {
    id: "supermarket",
    name: "سوبر ماركت",
    image: "/images/posters/Supermarketgame.png",
  },
];

const MAX_SESSION_GAMES = 5;

const MIN_SESSION_GAMES = 2;

type SetupCard = {
  key: string;
  game: SetupGameId;
  category?: QuizCategoryKey;
  name: string;
  image: string;
};

function toCards(games: typeof GAMES): SetupCard[] {
  return games.flatMap<SetupCard>((game) =>
    game.id === "quiz"
      ? allQuizCategoryList.map((category) => ({
          key: `quiz-${category.key}`,
          game: game.id,
          category: category.key,
          name: `أسئلة ${QUIZ_LABELS[category.key]}`,
          image: `/images/posters/Quiz-${category.key}.png`,
        }))
      : [{ key: game.id, game: game.id, name: game.name, image: game.image }],
  );
}

const MINUTES_PER_ROUND: Record<SetupGameId, number> = {
  word: 4,
  quiz: 5,
  scramble: 3,
  wheel: 6,
  categories: 4,
  draw: 4,
  logo: 3,
  country: 5,
  club: 5,
  car: 6,
  zoom: 7,
  focus: 4,
  letters: 8,
  geo: 8,
  supermarket: 6,
};

function estimateMinutes(games: SetupGameId[], quizCategoryCount: number) {
  const total = games.reduce((sum, game) => {
    const count =
      game === "quiz" ? Math.max(1, quizCategoryCount) : getDefaultRounds(game);

    return sum + count * MINUTES_PER_ROUND[game];
  }, 0);

  return Math.max(5, Math.round(total / 5) * 5);
}

export default function SetupGame({
  mode = "session",
  side1,
  side2,
  setSide1,
  setSide2,
  selectedGames,
  pinnedGame = null,
  setSelectedGames,
  quizCategories,
  setQuizCategories,
  onStart,
  trial = false,
}: SetupGameProps) {
  const router = useRouter();

  const isQuickMode = mode === "quick";
  const pathname = usePathname();

  useEffect(() => {
    const title = `${isQuickMode ? "لعبة سريعة" : "أنشئ غرفة"} | خل نلعب`;

    function apply() {
      if (document.title !== title) {
        document.title = title;
      }
    }

    apply();

    const observer = new MutationObserver(apply);

    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, [isQuickMode, pathname]);

  const needsQuizCategory =
    selectedGames.includes("quiz") && quizCategories.length === 0;

  function goBuy() {
    router.push(
      `/buy?next=${encodeURIComponent(window.location.pathname + window.location.search)}`,
    );
  }

  const selectedCount =
    selectedGames.filter((game) => game !== "quiz").length +
    (selectedGames.includes("quiz") ? quizCategories.length : 0);

  function isCardActive(card: SetupCard) {
    return card.category
      ? selectedGames.includes("quiz") && quizCategories.includes(card.category)
      : selectedGames.includes(card.game);
  }

  function isCardPaywalled(card: SetupCard) {
    if (!trial) return false;

    return card.category
      ? !FREE_QUIZ_CATEGORIES.includes(card.category)
      : !isFreeGame(card.game);
  }

  function toggleCard(card: SetupCard) {
    if (isQuickMode) {
      return;
    }

    if (isCardPaywalled(card)) {
      trackEvent("locked_game_click", { game: card.key });
      goBuy();
      return;
    }

    const active = isCardActive(card);

    if (!active && selectedCount >= MAX_SESSION_GAMES) {
      return;
    }

    if (!card.category) {
      setSelectedGames((previous) =>
        active
          ? previous.filter((game) => game !== card.game)
          : previous.includes(card.game)
            ? previous
            : [...previous, card.game],
      );

      return;
    }

    const category = card.category;

    if (active) {
      const remaining = quizCategories.filter((item) => item !== category);

      setQuizCategories(remaining);

      if (remaining.length === 0) {
        setSelectedGames((previous) =>
          previous.filter((game) => game !== "quiz"),
        );
      }

      return;
    }

    setQuizCategories((previous) =>
      selectedGames.includes("quiz")
        ? previous.includes(category)
          ? previous
          : [...previous, category]
        : [category],
    );

    setSelectedGames((previous) =>
      previous.includes("quiz") ? previous : [...previous, "quiz"],
    );
  }

  const orderedGames = pinnedGame
    ? [
        ...GAMES.filter((game) => game.id === pinnedGame),
        ...GAMES.filter((game) => game.id !== pinnedGame),
      ]
    : GAMES;

  const visibleGames = isQuickMode
    ? GAMES.filter((game) => selectedGames.includes(game.id))
    : orderedGames.filter(
        (game) =>
          !UPCOMING_GAME_IDS.includes(game.id) || game.id === pinnedGame,
      );

  const visibleCards = toCards(visibleGames).filter((card) =>
    !card.category
      ? true
      : isQuickMode
        ? quizCategories.length === 0
          ? !quizCategoryMeta[card.category].hidden
          : quizCategories.includes(card.category)
        : !quizCategoryMeta[card.category].hidden,
  );

  const minutes = estimateMinutes(selectedGames, quizCategories.length);

  const availableGames = visibleCards.filter(
    (card) => !isCardPaywalled(card),
  ).length;

  const trialLayout = trial && !isQuickMode;

  const requiredGames =
    isQuickMode || trialLayout
      ? 1
      : Math.min(MIN_SESSION_GAMES, availableGames);

  const maxGames = isQuickMode
    ? 1
    : Math.min(MAX_SESSION_GAMES, availableGames);

  const missingGames = Math.max(0, requiredGames - selectedCount);

  const canStart = missingGames === 0 && !needsQuizCategory;

  const startHint =
    missingGames > 0
      ? isQuickMode
        ? "اختاروا لعبة"
        : trialLayout
          ? "اختاروا لعبة وحدة على الأقل"
          : missingGames === 1
            ? "باقي لعبة وحدة"
            : missingGames === 2
              ? "باقي لعبتين"
              : `اختاروا ${requiredGames} ألعاب، باقي ${missingGames}`
      : needsQuizCategory
        ? "اختاروا فئة للأسئلة"
        : "";

  const freeCards = visibleCards.filter((card) => !isCardPaywalled(card));

  const lockedCount = visibleCards.length - freeCards.length;

  const pickCards = trialLayout ? freeCards : visibleCards;

  const groupedCards = trialLayout
    ? [
        {
          key: "free",
          title: "ألعابكم المجانية",
          dot: "#3ddc84",
          cards: pickCards,
        },
      ]
    : GAME_GROUPS.map((group) => ({
        ...group,
        cards: pickCards.filter(
          (card) => gameGroupOf(card.game, card.category) === group.key,
        ),
      })).filter((group) => group.cards.length > 0);

  const allCards = toCards(GAMES);

  const ordered = selectedGames.flatMap((game) =>
    game === "quiz"
      ? quizCategories.flatMap((category) =>
          allCards.filter((card) => card.category === category),
        )
      : allCards.filter((card) => !card.category && card.game === game),
  );

  const [helpKey, setHelpKey] = useState<string | null>(null);

  function renderPick(card: SetupCard) {
    const position = ordered.findIndex((item) => item.key === card.key);

    const active = position >= 0;

    const full = !active && selectedCount >= maxGames;

    const info = helpKey === card.key ? getHowToPlay(card.game) : null;

    return (
      <div key={card.key} className="relative">
        <button
          type="button"
          onClick={() => toggleCard(card)}
          disabled={full}
          aria-pressed={active}
          className={`flex h-full w-full flex-col overflow-hidden rounded-2xl bg-[#1b1535] text-right shadow-[0_5px_0_#0e0a1f] outline outline-4 -outline-offset-4 transition-[transform,opacity,outline-color] duration-200 ${active ? "outline-[#ffc23d]" : "outline-transparent"} ${full ? "cursor-not-allowed opacity-35" : "motion-safe:[@media(hover:hover)]:hover:-translate-y-1"}`}
        >
          <GameArt
            cardKey={card.key}
            id={card.game}
            category={card.category}
            poster={card.image}
            className="aspect-[8/5] w-full"
          >
            {active && (
              <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#241339] text-sm font-black sm:h-8 sm:w-8 sm:text-base text-[#ffc23d] ring-2 ring-[#ffc23d]">
                {position + 1}
              </span>
            )}
          </GameArt>
          <span className="block p-2.5 text-sm font-black sm:p-3 sm:text-base">
            {card.name}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setHelpKey(info ? null : card.key)}
          aria-label={info ? "رجوع" : `طريقة لعب ${card.name}`}
          aria-expanded={Boolean(info)}
          className="absolute right-2 top-2 z-20 flex h-6 w-6 items-center sm:h-7 sm:w-7 justify-center rounded-full bg-[#241339] text-sm font-black text-white ring-2 ring-white/30 transition-transform hover:scale-110 active:scale-95"
        >
          {info ? "✕" : "؟"}
        </button>

        {info && (
          <div className="absolute inset-0 z-10 flex flex-col overflow-hidden rounded-2xl bg-[#221a3f] p-3 pt-10 text-right shadow-[0_5px_0_#0e0a1f]">
            <ol className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain">
              {info.how.map((step, index) => (
                <li key={step} className="flex items-start gap-1.5">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#ffc23d] text-[9px] font-black text-[#241339]">
                    {index + 1}
                  </span>
                  <span className="text-[11px] font-bold leading-4 text-white/80 sm:text-xs sm:leading-5">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    );
  }

  const startButton = (
    <button
      type="button"
      onClick={onStart}
      disabled={!canStart}
      className="btn-primary w-full py-3 text-lg"
    >
      ابدأوا
    </button>
  );

  const hint =
    startHint || (selectedGames.length > 0 ? `تقريبًا ${minutes} دقيقة` : "");

  function renderCard(game: SetupCard) {
    const active = isCardActive(game);

    const locked =
      !isQuickMode && !active && selectedCount >= MAX_SESSION_GAMES;

    const paywalled = isCardPaywalled(game);

    return (
      <div key={game.key}>
        <PosterFlip game={game.game} help={!(trialLayout && paywalled)}>
          <button
            type="button"
            onClick={() => toggleCard(game)}
            disabled={isQuickMode || (locked && !paywalled)}
            aria-pressed={isQuickMode ? undefined : active}
            aria-label={game.name}
            className={`relative block h-full w-full overflow-hidden rounded-2xl outline outline-2 outline-offset-2 transition-[outline-color,opacity,transform,box-shadow] duration-200 ease-out ${active ? "outline-[#ffc23d]" : "outline-transparent"} ${
              isQuickMode
                ? "cursor-default"
                : locked
                  ? "cursor-not-allowed opacity-35"
                  : "motion-safe:[@media(hover:hover)]:hover:-translate-y-1 motion-safe:[@media(hover:hover)]:hover:scale-[1.03] [@media(hover:hover)]:hover:shadow-[0_10px_24px_rgba(0,0,0,0.45)] [@media(hover:hover)]:hover:outline-white/40"
            }`}
          >
            <Image
              src={posterThumb(game.image)}
              alt=""
              fill
              unoptimized
              priority
              className="object-cover"
            />

            {paywalled && (
              <span
                className={`absolute inset-0 z-10 flex flex-col items-center justify-end bg-[#130e28]/55 ${trialLayout ? "pb-1.5" : "pb-3"}`}
              >
                <span
                  className={`flex items-center justify-center rounded-full bg-[#ffc23d] text-[#241339] shadow-[0_3px_0_#c27700] ${trialLayout ? "h-6 w-6 scale-75" : "h-9 w-9"}`}
                >
                  <LockIcon />
                </span>
              </span>
            )}

            {!isQuickMode && active && (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#ffc23d] text-sm font-black text-[#1d1238]"
              >
                ✓
              </span>
            )}
          </button>
        </PosterFlip>
      </div>
    );
  }

  return (
    <div className="text-white">
      <div className="-mx-3 -mt-16 sm:-mx-6 sm:-mt-6">
        <PixelHero logo={false} overlap={false} compact>
          <h1 className="pt-16 text-2xl font-black sm:pt-0 sm:text-3xl lg:text-4xl">
            {isQuickMode ? "جهزوا الفرق" : "أنشئ غرفة"}
          </h1>

          <div className="mx-auto mt-3 grid max-w-2xl grid-cols-2 gap-2 sm:gap-3">
            {[
              { value: side1, set: setSide1, label: "فريق 1", dot: "#ff5a5f" },
              { value: side2, set: setSide2, label: "فريق 2", dot: "#2f9bff" },
            ].map((team) => (
              <label key={team.label} className="relative block">
                <span className="sr-only">{team.label}</span>

                <span
                  aria-hidden="true"
                  className="absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full"
                  style={{ background: team.dot }}
                />

                <input
                  value={team.value}
                  maxLength={20}
                  autoComplete="off"
                  enterKeyHint="done"
                  onChange={(event) => team.set(event.target.value)}
                  placeholder={team.label}
                  className="h-11 w-full rounded-xl bg-[#241339] pl-3 pr-8 text-right text-base font-bold text-white outline-none shadow-[0_4px_0_#140a24] placeholder:text-white/40 focus:ring-2 focus:ring-white/60"
                />
              </label>
            ))}
          </div>

          <div className="mx-auto mt-3 flex max-w-2xl items-center justify-center gap-3 text-sm font-black">
            <TeamSplitter team1={side1} team2={side2} />
          </div>
        </PixelHero>
      </div>

      <div
        className={`mx-auto mt-3 grid w-full gap-3 ${
          isQuickMode ? "max-w-[420px]" : "max-w-[1160px]"
        }`}
      >
        {isQuickMode ? (
          <>
            <div className="mx-auto grid w-full max-w-[200px] grid-cols-1 items-start gap-3">
              {visibleCards.map(renderCard)}
            </div>
            <div className="mx-auto mt-1 w-full max-w-[280px]">
              {startButton}
              <p
                aria-live="polite"
                className="mt-2 min-h-[20px] text-center text-sm font-bold text-white/45"
              >
                {startHint}
              </p>
            </div>
          </>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-6">
              {groupedCards.map((group) => (
                <section key={group.key}>
                  <h2 className="mb-3 flex items-center gap-2 text-lg font-black sm:text-xl">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rounded-full"
                      style={{ background: group.dot }}
                    />
                    {group.title}
                  </h2>
                  <div
                    className={`grid gap-3 ${trialLayout ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"}`}
                  >
                    {group.cards.map(renderPick)}
                  </div>
                </section>
              ))}

              {trialLayout && lockedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    trackEvent("locked_game_click", { game: "setup_cta" });
                    goBuy();
                  }}
                  className="w-full text-center text-sm font-black text-[#ffc23d] hover:underline"
                >
                  افتحوا {getGamesLabel(lockedCount)} زيادة
                </button>
              )}
            </div>

            <aside className="hidden rounded-3xl bg-[#1b1535] p-4 shadow-[0_6px_0_#0e0a1f] lg:sticky lg:top-4 lg:block">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-black">الألعاب المختارة</h2>
                <span className="rounded-full bg-[#241339] px-2.5 py-1 text-sm font-black text-[#ffc23d]">
                  {selectedCount} من {maxGames}
                </span>
              </div>

              <ol className="mt-3 space-y-2">
                {ordered.map((card, index) => (
                  <li
                    key={card.key}
                    className="flex items-center gap-2 rounded-xl py-2 pl-2 pr-2.5 font-black text-[#241339]"
                    style={{
                      background: groupFor(card.game, card.category).dot,
                    }}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#241339] text-xs text-[#ffc23d]">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {card.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCard(card)}
                      aria-label={`شيل ${card.name}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm hover:bg-black/10"
                    >
                      ✕
                    </button>
                  </li>
                ))}
                {Array.from(
                  { length: Math.max(0, maxGames - ordered.length) },
                  (_, index) => (
                    <li
                      key={index}
                      className="h-10 rounded-xl border-2 border-dashed border-white/10"
                    />
                  ),
                )}
              </ol>

              <div className="mt-4">{startButton}</div>
              <p
                aria-live="polite"
                className="mt-2 min-h-[20px] text-center text-sm font-bold text-white/45"
              >
                {hint}
              </p>
            </aside>

            <div className="sticky bottom-0 z-20 -mx-3 bg-gradient-to-t from-[#120d24] via-[#120d24]/95 to-transparent px-3 pb-[max(8px,env(safe-area-inset-bottom))] pt-6 lg:hidden">
              {ordered.length > 0 && (
                <ol className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
                  {ordered.map((card, index) => (
                    <li
                      key={card.key}
                      className="flex shrink-0 items-center gap-1.5 rounded-full py-1 pl-2.5 pr-1 text-xs font-black text-[#241339]"
                      style={{
                        background: groupFor(card.game, card.category).dot,
                      }}
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#241339] text-[10px] text-[#ffc23d]">
                        {index + 1}
                      </span>
                      {card.name}
                    </li>
                  ))}
                </ol>
              )}
              <div className="flex items-center gap-3">
                <span className="shrink-0 rounded-full bg-[#241339] px-2.5 py-1.5 text-sm font-black text-[#ffc23d]">
                  {selectedCount} من {maxGames}
                </span>
                {startButton}
              </div>
              <p
                aria-live="polite"
                className="mt-1.5 min-h-[18px] text-center text-xs font-bold text-white/45"
              >
                {hint}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
