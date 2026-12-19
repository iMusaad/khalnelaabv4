import { describe, expect, it } from "vitest";
import { LETTERS } from "@/data/letterBoard";
import { LETTER_QUESTIONS } from "@/data/letters";
import { itemKey } from "@/lib/deck";
import {
  MAX_DRAW,
  drawFromPool,
  getContentPool,
  parseCount,
  parseSeen,
} from "@/lib/contentPools";
import { TRIAL_LIMITS } from "@/lib/trial";

describe("content pools", () => {
  it("only trial pools are free", () => {
    expect(getContentPool("geo-trial")?.free).toBe(true);
    expect(getContentPool("word-trial")?.free).toBe(true);
    expect(getContentPool("quiz-geography-trial")?.free).toBe(true);
    expect(getContentPool("supermarket-trial")?.free).toBe(true);

    for (const id of [
      "logo",
      "car",
      "geo",
      "word",
      "wheel",
      "dakheel",
      "supermarket",
      "quiz-geography",
      "quiz-saudi",
      "letters-ب",
    ]) {
      expect(getContentPool(id)?.free).toBe(false);
    }
  });

  it("trial pools hold only the free slice", () => {
    expect(getContentPool("geo-trial")?.items).toHaveLength(TRIAL_LIMITS.geo);
    expect(getContentPool("quiz-geography-trial")?.items).toHaveLength(
      TRIAL_LIMITS.quiz,
    );
    expect(getContentPool("supermarket-trial")?.items).toHaveLength(
      TRIAL_LIMITS.supermarket,
    );
  });

  it("rejects unknown pools", () => {
    expect(getContentPool("quiz-saudi-trial")).toBeNull();
    expect(getContentPool("letters-x")).toBeNull();
    expect(getContentPool("constructor")).toBeNull();
    expect(getContentPool("__proto__")).toBeNull();
  });

  it("letter board matches the question bank", () => {
    expect(LETTERS).toEqual(Object.keys(LETTER_QUESTIONS));
  });

  it("does not repeat seen items until the pool runs out", () => {
    const pool = getContentPool("logo")!;
    const keys = new Set(pool.items.map(itemKey));
    let seen: string[] = [];
    const drawn = new Set<string>();

    for (let i = 0; i < Math.floor(pool.items.length / 6); i += 1) {
      const result = drawFromPool(pool, 6, seen);
      result.items.forEach((item) => drawn.add(itemKey(item)));
      seen = result.seen;
    }

    expect(drawn.size).toBe(Math.floor(pool.items.length / 6) * 6);
    expect([...drawn].every((key) => keys.has(key))).toBe(true);
  });

  it("clamps counts and seen lists", () => {
    expect(parseCount(500)).toBe(MAX_DRAW);
    expect(parseCount("x")).toBe(1);
    expect(parseCount(-3)).toBe(1);
    expect(parseSeen("nope")).toEqual([]);
    expect(parseSeen(["a", 2, "b"])).toEqual(["a", "b"]);
  });
});
