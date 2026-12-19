import Image from "next/image";
import Link from "next/link";
import LockIcon from "@/components/LockIcon";
import NewBadge from "@/components/NewBadge";
import { PLAYABLE_CARDS, type PlayableCard } from "@/data/quizCards";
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

const QUIZ_LINES: Partial<Record<string, string>> = {
  seerah: "قصص الأنبياء والسيرة والغزوات",
  saudi: "تاريخ المملكة ومناسباتها",
  football: "المنتخب والدوري وكأس العالم",
  dialects: "معاني كلمات من لهجات المملكة",
  geography: "دول وعواصم وأعلام",
};

function lineOf(card: PlayableCard) {
  return (card.category && QUIZ_LINES[card.category]) || card.text;
}

function groupOf(card: PlayableCard) {
  const key = gameGroupOf(card.id, card.category);

  return GAME_GROUPS.find((group) => group.key === key) ?? GAME_GROUPS[0];
}

function gameHref(card: PlayableCard) {
  return card.category
    ? `/match?game=quiz&category=${card.category}`
    : `/match?game=${card.id}`;
}

function Poster({ game }: { game: PlayableCard }) {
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
      <h2 className="text-center text-2xl font-black sm:text-3xl">
        كل لعبة لها جوها
      </h2>
      <p className="mt-1.5 text-center text-sm font-bold text-white/60 sm:text-base">
        {getGamesLabel(FREE_LIST.length)} تجربونها ببلاش، والباقي يفتح بعد
        الشراء
      </p>
      <ul className="mx-auto mt-5 grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {[...FREE_LIST, ...PAID_LIST].map((game) => (
          <GameCard
            key={game.key}
            game={game}
            free={isFreeGame(game.id, game.category)}
          />
        ))}
      </ul>
    </section>
  );
}

function GameCard({ game, free }: { game: PlayableCard; free: boolean }) {
  const group = groupOf(game);

  return (
    <li className="relative">
      <NewBadge cardKey={game.key} />
      <Link
        href={free ? gameHref(game) : "/buy"}
        prefetch={false}
        className="flex h-full flex-col overflow-hidden rounded-2xl bg-[#1b1535] shadow-[0_5px_0_#0e0a1f] transition-transform active:scale-[0.98] [@media(hover:hover)]:hover:-translate-y-1"
      >
        <div
          className="relative aspect-[8/5]"
          style={{ background: group.dot }}
        >
          <Image
            src={`/images/previews/${game.key}.webp`}
            alt=""
            fill
            unoptimized
            className="object-contain"
          />
          {!free && (
            <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#241339] text-white">
              <LockIcon small />
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-3">
          <h3 className="text-base font-black sm:text-lg">{game.title}</h3>
          <p className="mt-0.5 text-xs font-bold leading-5 text-white/60 sm:text-sm">
            {lineOf(game)}
          </p>
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2.5">
            {free ? (
              <span className="rounded-full bg-[#3ddc84] px-2 py-0.5 text-[11px] font-black text-[#0e2a1a] sm:text-xs">
                مجانية
              </span>
            ) : (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-black text-[#241339] sm:text-xs"
                style={{ background: group.dot }}
              >
                {group.title}
              </span>
            )}
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white/75 sm:text-xs">
              {game.phone ? "تحتاج جوال" : "جهاز واحد"}
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
