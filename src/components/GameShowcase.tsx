import Link from "next/link";
import GameArt from "@/components/GameArt";
import LockIcon from "@/components/LockIcon";
import NewBadge from "@/components/NewBadge";
import {
  GAME_COUNT,
  PLAYABLE_CARDS,
  type PlayableCard,
} from "@/data/quizCards";
import { GAME_GROUPS, gameGroupOf } from "@/data/gameGroups";
import { isFreeGame } from "@/lib/trial";

const QUIZ_LINES: Partial<Record<string, string>> = {
  seerah: "قصص الأنبياء والسيرة والغزوات",
  saudi: "تاريخ المملكة ومناسباتها",
  football: "المنتخب والدوري وكأس العالم",
  dialects: "معاني كلمات من لهجات المملكة",
  geography: "دول وعواصم وأعلام",
};

const GROUPED = GAME_GROUPS.map((group) => ({
  ...group,
  games: PLAYABLE_CARDS.filter(
    (card) => gameGroupOf(card.id, card.category) === group.key,
  ),
})).filter((group) => group.games.length > 0);

function lineOf(card: PlayableCard) {
  return (card.category && QUIZ_LINES[card.category]) || card.text;
}

function gameHref(card: PlayableCard) {
  return card.category
    ? `/match?game=quiz&category=${card.category}`
    : `/match?game=${card.id}`;
}

export default function GameShowcase({ owned = false }: { owned?: boolean }) {
  return (
    <section>
      <h2 className="text-center text-2xl font-black sm:text-3xl">
        {GAME_COUNT} لعبة متنوعة
      </h2>

      <div className="mx-auto mt-5 max-w-6xl space-y-7">
        {GROUPED.map((group) => (
          <div key={group.key}>
            <h3 className="mb-3 flex items-center gap-2 text-lg font-black sm:text-xl">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full"
                style={{ background: group.dot }}
              />
              {group.title}
            </h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {group.games.map((game) => (
                <GameCard
                  key={game.key}
                  game={game}
                  owned={owned}
                  free={isFreeGame(game.id, game.category)}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function GameCard({
  game,
  owned,
  free,
}: {
  game: PlayableCard;
  owned: boolean;
  free: boolean;
}) {
  const open = owned || free;

  return (
    <li className="relative">
      <NewBadge cardKey={game.key} />
      <Link
        href={open ? gameHref(game) : "/buy"}
        prefetch={false}
        className="flex h-full flex-col overflow-hidden rounded-2xl bg-[#1b1535] shadow-[0_5px_0_#0e0a1f] transition-transform active:scale-[0.98] [@media(hover:hover)]:hover:-translate-y-1"
      >
        <GameArt
          cardKey={game.key}
          id={game.id}
          category={game.category}
          poster={game.image}
          className="aspect-[8/5]"
        >
          {!open && (
            <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#241339] text-white">
              <LockIcon small />
            </span>
          )}
        </GameArt>
        <div className="flex flex-1 flex-col p-3">
          <h4 className="text-base font-black sm:text-lg">{game.title}</h4>
          <p className="mt-0.5 text-xs font-bold leading-5 text-white/60 sm:text-sm">
            {lineOf(game)}
          </p>
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2.5">
            {!owned && free && (
              <span className="rounded-full bg-[#3ddc84] px-2 py-0.5 text-[11px] font-black text-[#0e2a1a] sm:text-xs">
                مجانية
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
