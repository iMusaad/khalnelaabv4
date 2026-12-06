"use client";

import Image from "next/image";
import Link from "next/link";
import {
  UPCOMING_GAMES,
  UPCOMING_GROUPS,
  type UpcomingGroup,
} from "@/data/upcomingGames";
import { posterThumb } from "@/lib/poster";
import { useEffect, useState } from "react";

export default function AdminUpcoming({ password }: { password: string }) {
  const [counts, setCounts] = useState<Record<string, string[]>>({});

  useEffect(() => {
    fetch("/api/admin/upcoming", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })
      .then((response) => response.json())
      .then((data: { counts?: Record<string, string[]> }) =>
        setCounts(data.counts ?? {}),
      )
      .catch(() => {});
  }, [password]);

  if (UPCOMING_GAMES.length === 0) {
    return (
      <p className="rounded-2xl bg-[#221a3f] p-6 text-center font-bold text-white/60">
        كل الألعاب نازلة
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {(Object.keys(UPCOMING_GROUPS) as UpcomingGroup[]).map((group) => {
        const games = UPCOMING_GAMES.filter((game) => game.group === group);

        if (games.length === 0) {
          return null;
        }

        return (
          <section key={group}>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-black text-white">
              {UPCOMING_GROUPS[group]}
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-black text-white/60">
                {games.length}
              </span>
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {games.map((game) => (
                <article
                  key={game.id}
                  className="flex gap-4 rounded-2xl bg-[#221a3f] p-3 shadow-[0_5px_0_#140f29]"
                >
                  <div className="relative flex aspect-[4/5] w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#15102b]">
                    {game.image ? (
                      <Image
                        src={posterThumb(game.image)}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span className="px-2 text-center text-xs font-black text-white/40">
                        بدون بوستر
                      </span>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col">
                    <h3 className="text-lg font-black">{game.name}</h3>

                    {game.release && (
                      <span className="mt-1 w-fit rounded-full bg-[#ffc23d] px-3 py-0.5 text-xs font-black text-[#241339]">
                        ينزل {game.release}
                      </span>
                    )}

                    <ul className="mt-1 space-y-0.5 text-sm font-bold text-white/60">
                      {[...(counts[game.id] ?? []), ...game.content].map(
                        (line) => (
                          <li key={line}>{line}</li>
                        ),
                      )}
                    </ul>

                    {game.planned ? (
                      <span className="mt-auto w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-black text-white/60">
                        في الخطة
                      </span>
                    ) : (
                      <Link
                        href={game.href ?? `/match?game=${game.id}`}
                        className="btn-primary mt-auto w-fit px-5 py-2 text-sm"
                      >
                        جرّبها
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
