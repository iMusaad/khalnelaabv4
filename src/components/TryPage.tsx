import Image from "next/image";
import Link from "next/link";
import PixelHero from "@/components/PixelHero";
import RiyalSign from "@/components/RiyalSign";
import SiteFooter from "@/components/SiteFooter";
import { HOME_GAMES, type HomeGame } from "@/data/homeGames";
import { GAME_COUNT, LOCKED_CARD_COUNT } from "@/data/quizCards";
import { posterThumb } from "@/lib/poster";
import { getCurrentPrice } from "@/lib/pricing";
import { FREE_GAMES } from "@/lib/trial";

const PLAY_HREF = "/match?mode=session";

const FREE_LIST = HOME_GAMES.filter((game) => FREE_GAMES.includes(game.id));
const PAID_LIST = HOME_GAMES.filter((game) => !FREE_GAMES.includes(game.id));

const STEPS = ["قسّموا نفسكم فريقين", "جوال واحد يكفي", "اللي يجمع أكثر يفوز"];

function Poster({ game, label }: { game: HomeGame; label?: string }) {
  return (
    <li className="text-center">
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
        {label ?? game.title}
      </p>
    </li>
  );
}

export default function TryPage({ owned = false }: { owned?: boolean }) {
  const price = getCurrentPrice();
  const cta = owned ? "ابدأوا اللعب" : "جرّبوا مجاناً";

  return (
    <main className="flex min-h-[100svh] flex-col pb-28 text-white sm:pb-0">
      <PixelHero overlap={false} compact>
        <h1 className="mt-2 text-balance text-[28px] font-black leading-snug sm:text-[44px] sm:leading-tight">
          ألعاب جماعية لجمعتكم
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

        {owned ? (
          <section className="mt-8">
            <ul className="grid grid-cols-3 gap-3">
              {HOME_GAMES.map((game) => (
                <Poster key={game.id} game={game} />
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
                  <Poster
                    key={game.id}
                    game={game}
                    label={game.id === "quiz" ? "أسئلة جغرافيا" : undefined}
                  />
                ))}
              </ul>
            </section>

            <section className="mt-8">
              <h2 className="text-center text-xl font-black">
                وإذا عجبتكم، {LOCKED_CARD_COUNT} ألعاب زيادة
              </h2>
              <ul className="mt-3 grid grid-cols-4 gap-2 opacity-80">
                {PAID_LIST.map((game) => (
                  <li
                    key={game.id}
                    className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#221a3f]"
                  >
                    <Image
                      src={posterThumb(game.image)}
                      alt={game.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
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
