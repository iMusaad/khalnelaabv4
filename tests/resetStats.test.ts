import { describe, expect, it } from "vitest";
import type { KvStore } from "@/lib/messageStore";
import { EVENT_PREFIX } from "@/lib/money";
import { STAT_PREFIX, resetStats } from "@/lib/sessionStats";

function memoryStore(data: Map<string, string>): KvStore {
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

describe("reset stats", () => {
  it("removes sessions and funnel events but keeps sales and costs", async () => {
    const data = new Map([
      ["stat:2026-11-30:s:m:t:geo:abc:direct", "1"],
      ["ev:2026-11-30:buy_view:direct:aa", "1"],
      ["sale:pay_1", "{}"],
      ["cost:x", "{}"],
    ]);

    const removed = await resetStats(memoryStore(data), [
      STAT_PREFIX,
      EVENT_PREFIX,
    ]);

    expect(removed).toBe(2);
    expect([...data.keys()].sort()).toEqual(["cost:x", "sale:pay_1"]);
  });
});
