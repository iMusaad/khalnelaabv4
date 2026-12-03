import Image from "next/image";
import Link from "next/link";
import PixelHero from "@/components/PixelHero";
import RiyalSign from "@/components/RiyalSign";
import SiteFooter from "@/components/SiteFooter";
import { HOME_GAMES } from "@/data/homeGames";
import { GAME_COUNT } from "@/data/quizCards";
import { posterThumb } from "@/lib/poster";
import { getCurrentPrice } from "@/lib/pricing";
import { FREE_GAMES } from "@/lib/trial";

const STEPS = [
  { title: "قسّموا نفسكم فريقين", text: "جوال واحد يكفي، ويركب على التلفزيون" },
  { title: "اختاروا ألعابكم", text: "أعلام، شعارات، أسئلة، أمثال وأكثر" },
  { title: "اللي يجمع أكثر يفوز", text: "النقاط تنجمع لين آخر لعبة" },
];

const PLAY_HREF = "/match?mode=session";

function PlayButton({
  owned,
  large = false,
}: {
  owned: boolean;
  large?: boolean;
}) {
  return (
    <Link
      href={PLAY_HREF}
      prefetch={false}
      className={`btn-primary w-full max-w-sm ${
        large ? "py-4 text-xl sm:text-2xl" : "py-3 text-lg"
      }`}
    >
      {owned ? "ابدأوا اللعب" : "جرّبوا مجاناً الحين"}
    </Link>
  );
}

export default function TryPage({ owned = false }: { owned?: boolean }) {
  const price = getCurrentPrice();

  return (
    <main className="flex min-h-[100svh] flex-col text-white">
      <PixelHero overlap={false}>
        <h1 className="mt-3 text-balance text-3xl font-black leading-snug sm:text-[44px] sm:leading-tight">
          ألعاب جماعية لجمعتكم
          <br />
          على جوال واحد
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-base font-bold opacity-80 sm:text-lg">
          {GAME_COUNT} لعبة، فريقين، وفريق واحد يفوز
        </p>
      </PixelHero>

      <div className="mx-auto -mt-6 flex w-full max-w-3xl flex-1 flex-col px-4">
        <div className="relative z-10 flex flex-col items-center gap-2 text-center">
          <PlayButton owned={owned} large />
          {!owned && (
            <p className="text-sm font-bold text-white/60">
              بدون تسجيل، جربوا {FREE_GAMES.length} ألعاب ببلاش
            </p>
          )}
        </div>

        <section className="mt-10">
          <h2 className="text-center text-2xl font-black">كيف تلعبون؟</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex items-center gap-4 rounded-2xl bg-[#221a3f] p-4 shadow-[0_5px_0_#140f29]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#ffc23d] text-xl font-black text-[#241339] shadow-[0_3px_0_#c27700]">
                  {index + 1}
                </span>
                <span>
                  <span className="block text-lg font-black">{step.title}</span>
                  <span className="block text-sm font-bold text-white/55">
                    {step.text}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10">
          <h2 className="text-center text-2xl font-black">وش تلعبون؟</h2>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {HOME_GAMES.map((game) => (
              <li key={game.id} className="text-center">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#221a3f]">
                  <Image
                    src={posterThumb(game.image)}
                    alt={game.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  {!owned && FREE_GAMES.includes(game.id) && (
                    <span className="absolute inset-x-1.5 bottom-1.5 rounded-full bg-[#4ade80] px-2 py-0.5 text-center text-[11px] font-black text-[#0b2b17]">
                      {game.id === "quiz" ? "الجغرافيا مجانية" : "مجانية"}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-black text-white/85">
                  {game.title}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {!owned && (
          <section className="mt-10 rounded-3xl bg-[#221a3f] p-6 text-center shadow-[0_6px_0_#140f29]">
            <p className="text-lg font-black text-white/80">عجبتكم؟</p>
            <p className="mt-1 flex items-baseline justify-center gap-2 text-2xl font-black">
              {GAME_COUNT} لعبة بـ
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
        )}

        <div className="mt-10 flex justify-center">
          <PlayButton owned={owned} />
        </div>

        <div className="mt-auto pt-10">
          <SiteFooter />
        </div>
      </div>
    </main>
  );
}
