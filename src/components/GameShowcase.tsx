import Image from "next/image";
import Link from "next/link";
import LockIcon from "@/components/LockIcon";
import NewBadge from "@/components/NewBadge";
import {
  LOCKED_CARD_COUNT,
  PLAYABLE_CARDS,
  type PlayableCard,
} from "@/data/quizCards";
import { GAME_GROUPS, gameGroupOf } from "@/data/gameGroups";
import { posterThumb } from "@/lib/poster";
import { isFreeGame } from "@/lib/trial";
import { getGamesLabel } from "@/lib/matchLabels";

const FREE_LIST = PLAYABLE_CARDS.filter((card) =>
  isFreeGame(card.id, card.category),
);

const PAID_LIST = PLAYABLE_CARDS.filter(
  (card) => !isFreeGame(card.id, card.category),
);

const GROUPED = GAME_GROUPS.map((group) => ({
  ...group,
  games: PLAYABLE_CARDS.filter(
    (card) => gameGroupOf(card.id, card.category) === group.key,
  ),
})).filter((group) => group.games.length > 0);

const PREVIEWS = new Set([
  "car",
  "draw",
  "letters",
  "wheel",
  "quiz-seerah",
  "quiz-saudi",
  "quiz-football",
  "quiz-dialects",
]);

const QUIZ_LINES: Partial<Record<string, string>> = {
  seerah: "قصص الأنبياء والسيرة والغزوات",
  saudi: "تاريخ المملكة ومناسباتها",
  football: "المنتخب والدوري وكأس العالم",
  dialects: "معاني كلمات من لهجات المملكة",
};

function previewOf(card: PlayableCard) {
  return PREVIEWS.has(card.key)
    ? `/images/previews/${card.key}.webp`
    : posterThumb(card.image);
}

function lineOf(card: PlayableCard) {
  return (card.category && QUIZ_LINES[card.category]) || card.text;
}

function gameHref(card: PlayableCard) {
  return card.category
    ? `/match?game=quiz&category=${card.category}`
    : `/match?game=${card.id}`;
}

function Poster({
  game,
  free = false,
}: {
  game: PlayableCard;
  free?: boolean;
}) {
  return (
    <li className="text-center">
      <Link
        href={gameHref(game)}
        prefetch={false}
        className="relative block transition-transform active:scale-95 [@media(hover:hover)]:hover:-translate-y-1"
      >
        <NewBadge cardKey={game.key} />
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#221a3f]">
          <Image
            src={posterThumb(game.image)}
            alt={game.title}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
        {free && (
          <span className="mt-1.5 inline-block rounded-full bg-[#3ddc84] px-2 py-0.5 text-xs font-black text-[#0e2a1a]">
            مجانية
          </span>
        )}
      </Link>
    </li>
  );
}

export default function GameShowcase({ owned = false }: { owned?: boolean }) {
  if (owned) {
    return (
      <section>
        <h2 className="text-center text-xl font-black sm:text-2xl">
          أو اختاروا لعبة وحدة وابدأوا على طول
        </h2>
        <div className="mx-auto mt-4 grid max-w-[960px] gap-3 sm:gap-4 lg:flex lg:max-w-none lg:flex-wrap lg:justify-center">
          {GROUPED.map((group) => (
            <div
              key={group.key}
              className="rounded-3xl bg-[#1b1535] p-3 shadow-[0_6px_0_#0e0a1f] sm:p-4"
            >
              <h3 className="mb-3 flex items-center gap-2 text-lg font-black">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full"
                  style={{ background: group.dot }}
                />
                {group.title}
              </h3>
              <ul
                className={`grid gap-2.5 lg:flex lg:gap-3 lg:[&>li]:w-[132px] ${group.games.length > 3 ? "grid-cols-4" : "grid-cols-3"}`}
              >
                {group.games.map((game) => (
                  <Poster key={game.key} game={game} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section>
      <h2 className="text-center text-2xl font-black">
        ابدأوا بهالألعاب ببلاش
      </h2>
      <ul className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-3 sm:gap-4">
        {FREE_LIST.map((game) => (
          <Poster key={game.key} game={game} free />
        ))}
      </ul>

      <h2 className="mt-10 text-center text-xl font-black sm:text-2xl">
        و{getGamesLabel(LOCKED_CARD_COUNT)} زيادة بعد الشراء
      </h2>
      <ul className="mx-auto mt-4 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {PAID_LIST.map((game) => (
          <li key={game.key} className="relative">
            <NewBadge cardKey={game.key} />
            <Link
              href="/buy"
              prefetch={false}
              className="block h-full overflow-hidden rounded-2xl bg-[#1b1535] shadow-[0_5px_0_#0e0a1f] transition-transform active:scale-[0.98] [@media(hover:hover)]:hover:-translate-y-1"
            >
              <div className="relative aspect-[6/5] overflow-hidden bg-[#221a3f]">
                <Image
                  src={previewOf(game)}
                  alt={game.title}
                  fill
                  unoptimized
                  className={`object-cover ${PREVIEWS.has(game.key) ? "" : "object-top"}`}
                />
                <span className="absolute bottom-2 left-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#ffc23d] text-[#241339] shadow-[0_2px_0_#c27700]">
                  <LockIcon small />
                </span>
              </div>
              <div className="p-2.5 sm:p-3">
                <h3 className="text-sm font-black sm:text-base">
                  {game.title}
                </h3>
                <p className="mt-0.5 text-xs font-bold leading-5 text-white/60 sm:text-sm">
                  {lineOf(game)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
