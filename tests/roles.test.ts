import { describe, expect, it } from "vitest";
import {
  assignDakheel,
  assignMafia,
  decodeRole,
  encodeRole,
  mafiaWinner,
  suggestedMafiaCount,
  type MafiaRole,
} from "@/lib/roles";

function seeded(seed: number) {
  let value = seed;

  return () => {
    value = (value * 1103515245 + 12345) % 2147483648;
    return value / 2147483648;
  };
}

describe("مين الدخيل", () => {
  it("gives every player the place except exactly one outsider", () => {
    for (let seed = 1; seed < 30; seed += 1) {
      const cards = assignDakheel(6, "مطعم", seeded(seed));

      expect(cards).toHaveLength(6);
      expect(cards.map((card) => card.player)).toEqual([1, 2, 3, 4, 5, 6]);
      expect(
        cards.filter((card) => card.game === "dakheel" && !card.place),
      ).toHaveLength(1);
    }
  });
});

describe("المافيا", () => {
  it("suggests one mafia for every four players", () => {
    expect(suggestedMafiaCount(4)).toBe(1);
    expect(suggestedMafiaCount(7)).toBe(1);
    expect(suggestedMafiaCount(8)).toBe(2);
    expect(suggestedMafiaCount(12)).toBe(3);
  });

  it("deals the right roles and tells mafia who their team is", () => {
    for (let seed = 1; seed < 30; seed += 1) {
      const cards = assignMafia(8, 2, true, true, seeded(seed));
      const roles = cards.map((card) =>
        card.game === "mafia" ? card.role : null,
      );

      expect(roles.filter((role) => role === "mafia")).toHaveLength(2);
      expect(roles.filter((role) => role === "doctor")).toHaveLength(1);
      expect(roles.filter((role) => role === "detective")).toHaveLength(1);
      expect(roles.filter((role) => role === "citizen")).toHaveLength(4);

      for (const card of cards) {
        if (card.game !== "mafia") continue;

        if (card.role === "mafia") {
          expect(card.team).toHaveLength(1);
          expect(card.team).not.toContain(card.player);
        } else {
          expect(card.team).toEqual([]);
        }
      }
    }
  });

  it("skips the doctor and detective when turned off", () => {
    const roles = assignMafia(5, 1, false, false, seeded(3)).map((card) =>
      card.game === "mafia" ? card.role : null,
    );

    expect(roles.filter((role) => role === "citizen")).toHaveLength(4);
  });

  it("knows who won", () => {
    const roles: MafiaRole[] = ["mafia", "doctor", "citizen", "citizen"];

    expect(mafiaWinner(roles, [true, true, true, true])).toBeNull();
    expect(mafiaWinner(roles, [false, true, true, true])).toBe("town");
    expect(mafiaWinner(roles, [true, true, false, false])).toBe("mafia");
  });
});

describe("role links", () => {
  it("round-trips every card through the link", () => {
    const cards = [
      ...assignDakheel(4, "مستشفى", seeded(7)),
      ...assignMafia(6, 2, true, true, seeded(9)),
    ];

    for (const card of cards) {
      const token = encodeRole(card, seeded(card.player));

      expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(decodeRole(token)).toEqual(card);
    }
  });

  it("does not show the role in plain text", () => {
    const token = encodeRole(
      { game: "mafia", player: 1, role: "mafia", team: [] },
      seeded(1),
    );

    expect(token).not.toContain("mafia");
    expect(decodeURIComponent(token)).not.toContain("mafia");
  });

  it("rejects broken links", () => {
    expect(decodeRole("")).toBeNull();
    expect(decodeRole("abc")).toBeNull();
    expect(decodeRole("not a token!")).toBeNull();
  });
});
