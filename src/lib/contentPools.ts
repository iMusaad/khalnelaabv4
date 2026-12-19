import { CARS } from "@/data/cars";
import { CLUBS } from "@/data/clubs";
import { COUNTRIES } from "@/data/countries";
import { DAKHEEL_PLACES } from "@/data/dakheelPlaces";
import { FOCUS_CLIPS } from "@/data/focus";
import { GEO_PLACES } from "@/data/geoPlaces";
import { LETTER_QUESTIONS } from "@/data/letters";
import { LOGOS } from "@/data/logos";
import { PROVERB_PUZZLES } from "@/data/proverbs";
import { quizQuestions, type QuizCategoryKey } from "@/data/quiz";
import { WHO_GAME } from "@/data/scramble";
import { STREAM_CONTENT } from "@/data/stream";
import { SUPERMARKET_ITEMS } from "@/data/supermarket";
import { WHEEL_PUZZLES } from "@/data/wheel";
import { WORDS } from "@/data/words";
import { ZOOM_ITEMS } from "@/data/zoom";
import { createDeck } from "@/lib/deck";
import {
  FREE_QUIZ_CATEGORIES,
  SUPERMARKET_TRIAL_ID,
  TRIAL_LIMITS,
} from "@/lib/trial";
import { isPlayableWord } from "@/lib/wordRules";

export type ContentPool = { items: readonly unknown[]; free: boolean };

export const MAX_DRAW = 12;

const MAX_SEEN = 2000;

const playableWords = WORDS.filter((word) => isPlayableWord(word.answer));

const paid = (items: readonly unknown[]): ContentPool => ({
  items,
  free: false,
});

const free = (items: readonly unknown[]): ContentPool => ({
  items,
  free: true,
});

const FIXED_POOLS: Record<string, ContentPool> = {
  logo: paid(LOGOS),
  car: paid(CARS),
  club: paid(CLUBS),
  country: paid(COUNTRIES),
  zoom: paid(ZOOM_ITEMS),
  focus: paid(FOCUS_CLIPS),
  scramble: paid(WHO_GAME),
  draw: paid(PROVERB_PUZZLES),
  wheel: paid(WHEEL_PUZZLES),
  supermarket: paid(SUPERMARKET_ITEMS),
  "supermarket-trial": free(
    SUPERMARKET_ITEMS.filter((item) => item.id === SUPERMARKET_TRIAL_ID),
  ),
  dakheel: paid(DAKHEEL_PLACES),
  word: paid(playableWords.slice(TRIAL_LIMITS.word)),
  "word-trial": free(playableWords.slice(0, TRIAL_LIMITS.word)),
  geo: paid(GEO_PLACES.slice(TRIAL_LIMITS.geo)),
  "geo-trial": free(GEO_PLACES.slice(0, TRIAL_LIMITS.geo)),
};

function quizPool(category: string, trial: boolean): ContentPool | null {
  if (!Object.prototype.hasOwnProperty.call(quizQuestions, category)) {
    return null;
  }

  const questions = quizQuestions[category as QuizCategoryKey];
  const freeCount = FREE_QUIZ_CATEGORIES.includes(category)
    ? TRIAL_LIMITS.quiz
    : 0;

  if (trial) {
    return freeCount > 0 ? free(questions.slice(0, freeCount)) : null;
  }

  return paid(questions.slice(freeCount));
}

export function getContentPool(id: string): ContentPool | null {
  if (Object.prototype.hasOwnProperty.call(FIXED_POOLS, id)) {
    return FIXED_POOLS[id];
  }

  const letter = /^letters-(.+)$/.exec(id);

  if (letter) {
    return Object.prototype.hasOwnProperty.call(LETTER_QUESTIONS, letter[1])
      ? paid(LETTER_QUESTIONS[letter[1]])
      : null;
  }

  const quiz = /^quiz-([a-z]+)(-trial)?$/.exec(id);

  return quiz ? quizPool(quiz[1], Boolean(quiz[2])) : null;
}

export function getStreamPool(id: string): ContentPool | null {
  return Object.prototype.hasOwnProperty.call(STREAM_CONTENT, id)
    ? paid(STREAM_CONTENT[id])
    : null;
}

export function parseSeen(value: unknown): string[] {
  return Array.isArray(value)
    ? value
        .filter((key): key is string => typeof key === "string")
        .slice(0, MAX_SEEN)
    : [];
}

export function parseCount(value: unknown) {
  const count = Math.floor(Number(value));

  return Number.isFinite(count) ? Math.max(1, Math.min(MAX_DRAW, count)) : 1;
}

export function drawFromPool(pool: ContentPool, count: number, seen: string[]) {
  let nextSeen = seen;

  const deck = createDeck(pool.items, "pool", {
    read: () => JSON.stringify(seen),
    write: (_key, value) => {
      nextSeen = JSON.parse(value) as string[];
    },
  });

  const items = deck.draw(count);

  return { items, seen: nextSeen };
}
