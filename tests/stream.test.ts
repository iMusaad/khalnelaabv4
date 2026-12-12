import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COUNTRY_FACTS } from "@/data/countryFacts";
import { STREAM_CONTENT, STREAM_COUNTRIES } from "@/data/stream";
import { itemKey } from "@/lib/deck";
import { getContentPool, getStreamPool } from "@/lib/contentPools";
import type { KvStore } from "@/lib/messageStore";
import {
  createStream,
  deleteStream,
  findStream,
  isStreamToken,
  listStreams,
} from "@/lib/streamStore";
import { isPlayableWord } from "@/lib/wordRules";

function memoryStore(): KvStore {
  const data = new Map<string, string>();

  return {
    async get(key) {
      return data.get(key) ?? null;
    },
    async put(key, value) {
      data.set(key, value);
    },
    async delete(key) {
      data.delete(key);
    },
    async list({ prefix }) {
      return {
        keys: [...data.keys()]
          .filter((key) => key.startsWith(prefix))
          .map((name) => ({ name })),
        list_complete: true,
      };
    },
  };
}

function label(item: unknown) {
  const value = item as { answer?: string; id?: string };

  return value.answer ?? value.id;
}

const SESSION_COUNTS: Record<string, number> = {
  "quiz-seerah": 6,
  "quiz-saudi": 6,
  "quiz-football": 6,
  "quiz-geography": 6,
  word: 1,
  wheel: 1,
  draw: 4,
  country: 2,
  car: 6,
  geo: 5,
};

describe("stream content", () => {
  it("covers a full session for each game", () => {
    for (const [id, count] of Object.entries(SESSION_COUNTS)) {
      expect(STREAM_CONTENT[id]?.length ?? 0).toBeGreaterThanOrEqual(count);
    }
  });

  it("never repeats anything from the normal pools", () => {
    for (const id of Object.keys(STREAM_CONTENT)) {
      const normal = getContentPool(id)?.items ?? [];
      const answers = new Set(normal.map(label));
      const keys = new Set(normal.map(itemKey));

      for (const item of getStreamPool(id)?.items ?? []) {
        expect(keys.has(itemKey(item))).toBe(false);

        if (!id.startsWith("quiz-")) {
          expect(answers.has(label(item))).toBe(false);
        }
      }
    }
  });

  it("is well formed", () => {
    for (const [id, items] of Object.entries(STREAM_CONTENT)) {
      for (const item of items as Record<string, unknown>[]) {
        if (id.startsWith("quiz-")) {
          expect(item.options).toHaveLength(4);
          expect(item.options).toContain(item.answer);
        }

        if (id === "word") {
          expect(isPlayableWord(item.answer as string)).toBe(true);
        }

        if (typeof item.image === "string") {
          expect(existsSync(join(__dirname, "..", "public", item.image))).toBe(
            true,
          );
        }
      }
    }
  });

  it("has facts for every stream country", () => {
    for (const country of STREAM_COUNTRIES) {
      expect(COUNTRY_FACTS[country.id]).toBeDefined();
    }
  });

  it("stays paid", () => {
    expect(getStreamPool("word")?.free).toBe(false);
    expect(getStreamPool("logo")).toBeNull();
  });
});

describe("stream links", () => {
  it("creates, finds, expires and deletes", async () => {
    const store = memoryStore();
    const now = Date.parse("2026-12-10T12:00:00Z");
    const link = await createStream(store, { days: 1, note: "x", now });

    expect(isStreamToken(link.token)).toBe(true);
    expect(await findStream(store, link.token, now)).toEqual(link);
    expect(
      await findStream(store, link.token, now + 2 * 24 * 60 * 60 * 1000),
    ).toBeNull();
    expect(await findStream(store, "nope", now)).toBeNull();
    expect(await listStreams(store)).toHaveLength(1);

    await deleteStream(store, link.token);

    expect(await findStream(store, link.token, now)).toBeNull();
  });
});
