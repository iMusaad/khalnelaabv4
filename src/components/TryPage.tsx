import Image from "next/image";
import Link from "next/link";
import PixelHero from "@/components/PixelHero";
import RiyalSign from "@/components/RiyalSign";
import SiteFooter from "@/components/SiteFooter";
import {
  GAME_COUNT,
  LOCKED_CARD_COUNT,
  PLAYABLE_CARDS,
  type PlayableCard,
} from "@/data/quizCards";
import { posterThumb } from "@/lib/poster";
import { getCurrentPrice } from "@/lib/pricing";
import { isFreeGame } from "@/lib/trial";
import { getGamesLabel } from "@/lib/matchLabels";
import { RELEASE_NEWS } from "@/data/releaseNews";
import { riyadhDate } from "@/lib/sessionStats";

const PLAY_HREF = "/match?mode=session";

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

const STEPS = ["قسّموا نفسكم فريقين", "جوال واحد يكفي", "اللي يجمع أكثر يفوز"];

function Poster({ game }: { game: PlayableCard }) {
  return (
    <li className="text-center">
      <Link
        href={gameHref(game)}
        prefetch={false}
        className="block transition-transform active:scale-95"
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
      </Link>
    </li>
  );
}

export default function TryPage({
  owned = false,
  heading = "ألعاب جماعية لجمعتكم",
  note,
}: {
  owned?: boolean;
  heading?: string;
  note?: string;
}) {
  const price = getCurrentPrice();
  const cta = owned ? "ابدأوا اللعب" : "جرّبوها مجاناً";

  return (
    <main className="flex min-h-[100svh] flex-col pb-28 text-white sm:pb-0">
      <PixelHero overlap={false} compact>
        <h1 className="mt-2 text-balance text-[28px] font-black leading-snug sm:text-[44px] sm:leading-tight">
          {heading}
        </h1>
        <p className="mx-auto mt-1 text-base font-bold opacity-80 sm:text-lg">
          {GAME_COUNT} لعبة، فريقين، وجوال واحد
        </p>
      </PixelHero>

      <div className="mx-auto -mt-6 flex w-full max-w-xl flex-1 flex-col px-4">
        <Link
          href={PLAY_HREF}
          prefetch={false}
          className="btn-primary relative z-10 hidden w-full py-4 text-2xl sm:flex"
        >
          {cta}
        </Link>

        {note && !owned && (
          <p className="relative z-10 mb-4 whitespace-pre-line rounded-2xl bg-[#221a3f] px-4 py-3 text-center text-base font-black text-[#ffc23d] shadow-[0_4px_0_#140f29] ring-2 ring-[#ffc23d]/60 sm:mb-0 sm:mt-5">
            {note}
          </p>
        )}

        <ul className="relative z-10 mt-0 flex flex-wrap justify-center gap-2 sm:mt-5">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-2 rounded-full bg-[#221a3f] py-1.5 pl-3 pr-1.5 text-sm font-black shadow-[0_3px_0_#140f29]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ffc23d] text-xs text-[#241339]">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ul>

        {riyadhDate() < RELEASE_NEWS.until && (
          <div className="mt-5 grid grid-cols-2 gap-2 text-center font-black">
            <p className="rounded-2xl bg-[#221a3f] px-3 py-2.5 shadow-[0_3px_0_#140f29]">
              <span className="block text-xs text-[#ffc23d]">نزلت جديد</span>
              <span className="block text-base">لعبتين جدد</span>
              <span className="block text-xs text-white/60">
                {RELEASE_NEWS.fresh}
              </span>
            </p>
            <p className="rounded-2xl bg-[#221a3f] px-3 py-2.5 shadow-[0_3px_0_#140f29]">
              <span className="block text-xs text-[#ffc23d]">
                {RELEASE_NEWS.next}
              </span>
              <span className="block text-base">
                {getGamesLabel(RELEASE_NEWS.nextCount)} جاية
              </span>
              <span className="block text-xs text-white/60">توصلكم مجاناً</span>
            </p>
          </div>
        )}

        {owned ? (
          <section className="mt-8">
            <ul className="grid grid-cols-3 gap-3">
              {PLAYABLE_CARDS.map((game) => (
                <Poster key={game.key} game={game} />
              ))}
            </ul>
          </section>
        ) : (
          <>
            <section className="mt-8">
              <h2 className="text-center text-xl font-black">
                ابدأوا بهالألعاب ببلاش
              </h2>
              <ul className="mt-3 grid grid-cols-3 gap-3">
                {FREE_LIST.map((game) => (
                  <Poster key={game.key} game={game} />
                ))}
              </ul>
            </section>

            <section className="mt-8">
              <h2 className="text-center text-xl font-black">
                وإذا عجبتكم، {getGamesLabel(LOCKED_CARD_COUNT)} زيادة
              </h2>
              <ul className="mt-3 grid grid-cols-4 gap-2 opacity-80">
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
                        className="object-cover"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-8 rounded-3xl bg-[#221a3f] p-5 text-center shadow-[0_6px_0_#140f29]">
              <p className="flex items-baseline justify-center gap-2 text-2xl font-black">
                كلها بـ
                <span className="text-4xl text-[#ffc23d]">
                  {price} <RiyalSign />
                </span>
              </p>
              <p className="mt-2 text-sm font-bold leading-6 text-white/60">
                مرة وحدة بدون اشتراك، وأي لعبة نضيفها توصلكم مجاناً
              </p>
              <Link
                href="/buy"
                prefetch={false}
                className="btn-secondary mt-4 inline-flex px-8 py-3"
              >
                اشتروها
              </Link>
            </section>
          </>
        )}

        <div className="mt-auto pt-10">
          <SiteFooter />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#120d24] via-[#120d24]/95 to-transparent px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-6 sm:hidden">
        <Link
          href={PLAY_HREF}
          prefetch={false}
          className="btn-primary flex w-full py-4 text-xl"
        >
          {cta}
        </Link>
      </div>
    </main>
  );
}
