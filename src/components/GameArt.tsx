import Image from "next/image";
import type { ReactNode } from "react";
import { GAME_GROUPS, gameGroupOf } from "@/data/gameGroups";
import { posterThumb } from "@/lib/poster";

const PREVIEW_KEYS = new Set([
  "car",
  "club",
  "country",
  "draw",
  "geo",
  "letters",
  "logo",
  "scramble",
  "supermarket",
  "wheel",
  "word",
  "quiz-dialects",
  "quiz-football",
  "quiz-geography",
  "quiz-saudi",
  "quiz-seerah",
]);

export function groupFor(id: string, category?: string | null) {
  const key = gameGroupOf(id, category ?? undefined);

  return GAME_GROUPS.find((group) => group.key === key) ?? GAME_GROUPS[0];
}

export default function GameArt({
  cardKey,
  id,
  category,
  poster,
  className = "",
  children,
}: {
  cardKey: string;
  id: string;
  category?: string | null;
  poster: string;
  className?: string;
  children?: ReactNode;
}) {
  const preview = PREVIEW_KEYS.has(cardKey);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: preview ? groupFor(id, category).dot : "#221a3f" }}
    >
      <Image
        src={preview ? `/images/previews/${cardKey}.webp` : posterThumb(poster)}
        alt=""
        fill
        unoptimized
        className={preview ? "object-contain" : "object-cover object-top"}
      />
      {children}
    </div>
  );
}
