import Image from "next/image";
import Link from "next/link";
import LockIcon from "@/components/LockIcon";
import {
  LOCKED_CARD_COUNT,
  PLAYABLE_CARDS,
  type PlayableCard,
} from "@/data/quizCards";
import { posterThumb } from "@/lib/poster";
import { isFreeGame } from "@/lib/trial";

const FREE_LIST = PLAYABLE_CARDS.filter((card) =>
  isFreeGame(card.id, card.category),
);

const PAID_LIST = PLAYABLE_CARDS.filter(
  (card) => !isFreeGame(card.id, card.category),
);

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
        className="block transition-transform active:scale-95 [@media(hover:hover)]:hover:-translate-y-1"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#221a3f]">
          <Image
            src={posterThumb(game.image)}
            alt={game.title}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
        <p className="mt-1.5 text-sm font-black leading-5 text-white/85">
          {game.title}
        </p>
        {free && (
          <span className="mt-1 inline-block rounded-full bg-[#3ddc84] px-2 py-0.5 text-xs font-black text-[#0e2a1a]">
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
        <h2 className="text-center text-2xl font-black">ألعابكم</h2>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-4">
          {PLAYABLE_CARDS.map((game) => (
            <Poster key={game.key} game={game} />
          ))}
        </ul>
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

      <h2 className="mt-8 text-center text-xl font-black">
        و{LOCKED_CARD_COUNT} ألعاب زيادة بعد الشراء
      </h2>
      <ul className="mx-auto mt-3 grid max-w-3xl grid-cols-5 gap-2 sm:grid-cols-10">
        {PAID_LIST.map((game) => (
          <li key={game.key}>
            <Link
              href="/buy"
              prefetch={false}
              aria-label={game.title}
              className="relative block aspect-[4/5] overflow-hidden rounded-lg bg-[#221a3f] transition-transform active:scale-95"
            >
              <Image
                src={posterThumb(game.image)}
                alt={game.title}
                fill
                unoptimized
                className="object-cover opacity-80"
              />
              <span className="absolute bottom-1 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-[#ffc23d] text-[#241339]">
                <LockIcon small />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
