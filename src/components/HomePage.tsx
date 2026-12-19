"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameShowcase from "@/components/GameShowcase";
import PixelHero from "@/components/PixelHero";
import RiyalSign from "@/components/RiyalSign";
import { GAME_COUNT } from "@/data/quizCards";
import { RELEASE_NEWS, showReleaseNews } from "@/data/releaseNews";
import { getGamesLabel } from "@/lib/matchLabels";
import SiteFooter from "@/components/SiteFooter";
import { HOME_GAMES } from "@/data/homeGames";
import { posterThumb } from "@/lib/poster";
import TikTokLink from "@/components/TikTokLink";
import { getCurrentPrice } from "@/lib/pricing";
import { MAX_DEVICES } from "@/lib/deviceLimit";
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
        <span className="block text-xs text-[#ffc23d]">جديد</span>
        <span className="block text-base text-white">نزلت 3 ألعاب جديدة</span>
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

const STEP_GAMES = [
  ["geo", "#2f9bff"],
  ["letters", "#3ddc84"],
  ["quiz-seerah", "#ff5a5f"],
];

function StepArt({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="grid w-full max-w-[240px] grid-cols-2 gap-2.5">
        {[
          ["فريق 1", "#ff5a5f"],
          ["فريق 2", "#2f9bff"],
        ].map(([name, color]) => (
          <span
            key={name}
            className="flex items-center gap-2 rounded-full bg-[#241339] px-2 py-2 text-sm font-black text-white"
          >
            <span
              className="h-5 w-5 shrink-0 rounded-full"
              style={{ background: color }}
            />
            {name}
          </span>
        ))}
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex gap-2">
        {STEP_GAMES.map(([key, color], index) => (
          <span
            key={key}
            className={`relative h-[72px] w-[72px] overflow-hidden rounded-xl ${index === 1 ? "-translate-y-1.5 ring-4 ring-[#241339]" : ""}`}
            style={{ background: color }}
          >
            <Image
              src={`/images/previews/${key}.webp`}
              alt=""
              fill
              unoptimized
              className="object-contain"
            />
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full max-w-[240px] space-y-2">
      {[
        ["فريق 1", "#ff5a5f", 120, true],
        ["فريق 2", "#2f9bff", 90, false],
      ].map(([name, color, points, lead]) => (
        <span
          key={String(name)}
          className={`flex items-center justify-between rounded-full px-3 py-1.5 text-sm font-black ${lead ? "bg-[#241339] text-white" : "bg-white/45 text-[#241339]"}`}
        >
          <span className="flex items-center gap-2">
            <span
              className="h-4 w-4 rounded-full"
              style={{ background: String(color) }}
            />
            {name}
          </span>
          <span className={lead ? "text-[#ffc23d]" : ""}>{points}</span>
        </span>
      ))}
    </div>
  );
}

const FAQ = [
  {
    q: "لازم أسوي حساب؟",
    a: "لا، تشترون وتلعبون على طول بدون تسجيل.",
  },
  {
    q: "كم جهاز نحتاج؟",
    a: `جهاز واحد يكفي للجلسة كلها، والشراء يشتغل على ${MAX_DEVICES} أجهزة.`,
  },
  {
    q: "لو غيّرت جوالي؟",
    a: "ترجّعون الألعاب بكود الشراء أو بإيميلكم لو كتبتوه وقت الدفع.",
  },
  {
    q: "فيه اشتراك؟",
    a: "لا، تدفعون مرة وحدة وتصير لكم للأبد، وأي لعبة جديدة توصلكم مجاناً.",
  },
];

function Price({ price, className }: { price: number; className: string }) {
  const base = getCurrentPrice();

  return (
    <span className={`inline-flex items-baseline gap-1.5 ${className}`}>
      {price < base && (
        <span className="text-[0.6em] text-white/45 line-through">{base}</span>
      )}
      <span>
        {price} <RiyalSign />
      </span>
    </span>
  );
}

export default function HomePage({
  owned = false,
  price = getCurrentPrice(),
}: {
  owned?: boolean;
  price?: number;
}) {
  const router = useRouter();

  const [season, setSeason] = useState<Season>(ACTIVE_SEASON);

  const theme = SEASON_THEMES[season];

  const showNews = showReleaseNews();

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
            <span className="block text-2xl font-black">أنشئ غرفة</span>

            <span className="mt-1 block text-balance text-sm font-bold leading-6 opacity-80">
              {owned
                ? "اختاروا ألعابكم، تنجمع نقاطكم، وبالأخير فريق واحد يفوز"
                : "العبوا بالألعاب المجانية، تنجمع نقاطكم، وبالأخير فريق واحد يفوز"}
            </span>
          </span>
        </Link>

        {!owned && (
          <Link
            href="/buy"
            prefetch={false}
            className="mx-auto mt-3 flex w-full max-w-md items-center justify-between gap-3 rounded-xl bg-[#1b1535] px-4 py-2.5 shadow-[0_4px_0_#0e0a1f] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <span className="text-start">
              <span className="block text-sm font-black text-white">
                كل الألعاب ({GAME_COUNT})
              </span>
              <span className="block text-xs font-bold text-white/55">
                مرة وحدة بدون اشتراك
              </span>
            </span>
            <span className="flex items-center gap-2.5">
              <Price
                price={price}
                className="text-xl font-black text-[#ffc23d]"
              />
              <span className="rounded-lg bg-[#ffc23d] px-3 py-1.5 text-sm font-black text-[#241339] shadow-[0_3px_0_#c27700]">
                اشترها
              </span>
            </span>
          </Link>
        )}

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

              <Price
                price={price}
                className="text-2xl font-black text-[#ffc23d] sm:text-[39px] sm:leading-normal"
              />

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

          <ol className="mx-auto mt-5 grid max-w-5xl gap-4 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="overflow-hidden rounded-2xl bg-[#1b1535] shadow-[0_5px_0_#0e0a1f]"
              >
                <div className="flex h-32 items-center justify-center bg-[#ffc23d] px-4 text-[#241339]">
                  <StepArt step={index} />
                </div>
                <div className="flex items-center gap-3 p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ffc23d] text-lg font-black text-[#241339]">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block text-lg font-black">
                      {step.title}
                    </span>
                    <span className="block text-sm font-bold text-white/55">
                      {step.text}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ol>

          {!owned && (
            <div className="mx-auto mt-8 max-w-2xl">
              <h2 className="text-center text-2xl font-black sm:text-[22px]">
                أسئلة شائعة
              </h2>
              <div className="mt-4 space-y-2">
                {FAQ.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-xl bg-[#1b1535] px-4 py-3 shadow-[0_3px_0_#0e0a1f]"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-black [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <span
                        aria-hidden="true"
                        className="text-xl leading-none text-[#ffc23d] transition-transform group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="mt-2 text-sm font-bold leading-6 text-white/65">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-center sm:mt-6">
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
