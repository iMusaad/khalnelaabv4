"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameShowcase from "@/components/GameShowcase";
import PixelHero from "@/components/PixelHero";
import RiyalSign from "@/components/RiyalSign";
import { GAME_COUNT } from "@/data/quizCards";
import { RELEASE_NEWS } from "@/data/releaseNews";
import { getGamesLabel } from "@/lib/matchLabels";
import SiteFooter from "@/components/SiteFooter";
import { HOME_GAMES } from "@/data/homeGames";
import { posterThumb } from "@/lib/poster";
import TikTokLink from "@/components/TikTokLink";
import { getCurrentPrice } from "@/lib/pricing";
import { riyadhDate } from "@/lib/sessionStats";
import {
  ACTIVE_SEASON,
  isSeason,
  SEASON_THEMES,
  type Season,
} from "@/lib/season";

const PIXEL_CLIP =
  "polygon(12px 0, calc(100% - 12px) 0, calc(100% - 12px) 6px, calc(100% - 6px) 6px, calc(100% - 6px) 12px, 100% 12px, 100% calc(100% - 12px), calc(100% - 6px) calc(100% - 12px), calc(100% - 6px) calc(100% - 6px), calc(100% - 12px) calc(100% - 6px), calc(100% - 12px) 100%, 12px 100%, 12px calc(100% - 6px), 6px calc(100% - 6px), 6px calc(100% - 12px), 0 calc(100% - 12px), 0 12px, 6px 12px, 6px 6px, 12px 6px)";

function ReleaseNews({ className }: { className: string }) {
  return (
    <div
      className={`pixel-corners bg-[#221a3f] px-4 py-2.5 text-center font-black leading-6 ${className}`}
    >
      <p>
        <span className="block text-xs text-[#ffc23d]">نزلت جديد</span>
        <span className="block text-base text-white">لعبتين جدد</span>
        <span className="block text-sm text-white/60">
          {RELEASE_NEWS.fresh}
        </span>
      </p>
      <p>
        <span className="block text-xs text-[#ffc23d]">
          {RELEASE_NEWS.next}
        </span>
        <span className="block text-base text-white">
          {getGamesLabel(RELEASE_NEWS.nextCount)} جاية
        </span>
      </p>
    </div>
  );
}

const STEPS = [
  {
    title: "قسموا نفسكم فريقين",
    text: "جهاز واحد يكفي، وصاحب الجلسة يحكم",
  },
  { title: "اختاروا ألعابكم", text: "لعبة وحدة أو كم لعبة ورا بعض" },
  { title: "اللي يجمع أكثر يفوز", text: "النقاط تنجمع لين آخر لعبة" },
];

export default function HomePage({ owned = false }: { owned?: boolean }) {
  const router = useRouter();

  const [season, setSeason] = useState<Season>(ACTIVE_SEASON);

  const theme = SEASON_THEMES[season];

  const showNews = riyadhDate() < RELEASE_NEWS.until;

  useEffect(() => {
    router.prefetch("/match?mode=session");

    const warm = () => {
      HOME_GAMES.forEach((game) => {
        const image = new window.Image();
        image.src = posterThumb(game.image);
      });
    };

    const idle =
      window.requestIdleCallback ??
      ((fn: () => void) => window.setTimeout(fn, 300));

    idle(warm);

    const preview = new URLSearchParams(window.location.search).get("season");

    if (isSeason(preview)) {
      setSeason(preview);
    }
  }, [router]);

  return (
    <main className="flex min-h-[100svh] flex-col text-white">
      <PixelHero overlap={false} season={season} raised>
        <h1 className="mt-2 text-balance text-3xl font-black leading-snug sm:text-[44px] sm:leading-tight sm:[@media(max-height:820px)]:mt-2 sm:[@media(max-height:820px)]:text-4xl">
          {theme.headline}
        </h1>

        {theme.subline && (
          <p
            className="mx-auto mt-2 max-w-lg text-base font-bold sm:text-lg"
            style={{ color: theme.heroSubText }}
          >
            {theme.subline}
          </p>
        )}
      </PixelHero>

      <div className="relative mx-auto mt-5 flex w-full max-w-[1100px] flex-1 flex-col px-4">
        {showNews && (
          <ReleaseNews className="absolute right-4 top-3 hidden w-[160px] min-[900px]:block [&>p+p]:mt-2 [&>p+p]:border-t [&>p+p]:border-white/10 [&>p+p]:pt-2" />
        )}

        <Link
          href="/match?mode=session"
          prefetch={false}
          className="relative z-10 mx-auto block w-full max-w-md pb-[7px] text-center transition-transform hover:-translate-y-1 active:translate-y-0.5"
          style={{
            background: theme.buttonEdge,
            color: theme.buttonText,
            clipPath: PIXEL_CLIP,
          }}
        >
          <span
            className="block px-5 py-3 sm:py-4"
            style={{ background: theme.buttonBg, clipPath: PIXEL_CLIP }}
          >
            <span className="block text-2xl font-black">تحدي الجلسة</span>

            <span className="mt-1 block text-balance text-sm font-bold leading-6 opacity-80">
              كم لعبة ورا بعض، تنجمع نقاطكم، وبالأخير فريق واحد يفوز
            </span>
          </span>
        </Link>

        {showNews && (
          <ReleaseNews className="mx-auto mt-4 flex w-fit gap-4 px-5 min-[900px]:hidden [&>p+p]:border-r [&>p+p]:border-white/10 [&>p+p]:pr-4 [&_span]:leading-5" />
        )}

        <div className="mt-8">
          <GameShowcase owned={owned} />
        </div>

        {!owned && (
          <div className="mx-auto mt-8 flex flex-col items-center gap-3.5 sm:mt-[18px] sm:gap-1">
            <Link
              href="/buy"
              prefetch={false}
              className="flex flex-wrap items-baseline justify-center gap-x-2 text-center text-base font-black text-white/80 transition-colors hover:text-white sm:text-[36px] sm:leading-normal"
            >
              <span>{GAME_COUNT} لعبة بـ</span>

              <span className="text-2xl font-black text-[#ffc23d] sm:text-[39px] sm:leading-normal">
                {getCurrentPrice()} <RiyalSign />
              </span>

              <span>تصير لكم للأبد بدون اشتراك</span>
            </Link>

            <Link
              href="/buy"
              prefetch={false}
              className="btn-primary px-6 py-2.5 text-base sm:px-[54px] sm:py-[19px] sm:text-xl"
            >
              اشترها الحين
            </Link>
          </div>
        )}

        <section className="my-auto py-8 sm:mb-0 sm:mt-auto sm:pb-6 sm:pt-5">
          <h2 className="text-center text-2xl font-black sm:text-[22px]">
            كيف تلعبون؟
          </h2>

          <ol className="mt-4 grid gap-3 sm:mt-3 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex items-center gap-4 p-2 sm:justify-center"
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

          <div className="mt-8 flex justify-center sm:mt-2">
            <TikTokLink />
          </div>
        </section>

        <div className="relative mt-auto pt-2 sm:mt-0">
          <SiteFooter />
        </div>
      </div>
    </main>
  );
}
