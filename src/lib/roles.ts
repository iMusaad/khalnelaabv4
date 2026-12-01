export type MafiaRole = "mafia" | "doctor" | "detective" | "citizen";

export type RoleCard =
  | { game: "dakheel"; player: number; place: string | null }
  | { game: "mafia"; player: number; role: MafiaRole; team: number[] };

export const MAFIA_ROLE_LABELS: Record<MafiaRole, string> = {
  mafia: "مافيا",
  doctor: "طبيب",
  detective: "محقق",
  citizen: "مواطن",
};

export type Random = () => number;

function shuffle<T>(items: T[], random: Random) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function pick<T>(items: T[], random: Random = Math.random) {
  return items[Math.floor(random() * items.length)];
}

export function assignDakheel(
  players: number,
  place: string,
  random: Random = Math.random,
): RoleCard[] {
  const outsider = Math.floor(random() * players) + 1;

  return Array.from({ length: players }, (_, index) => ({
    game: "dakheel" as const,
    player: index + 1,
    place: index + 1 === outsider ? null : place,
  }));
}

export function suggestedMafiaCount(players: number) {
  return Math.max(1, Math.floor(players / 4));
}

export function assignMafia(
  players: number,
  mafiaCount: number,
  withDoctor: boolean,
  withDetective: boolean,
  random: Random = Math.random,
): RoleCard[] {
  const roles: MafiaRole[] = [
    ...Array<MafiaRole>(mafiaCount).fill("mafia"),
    ...(withDoctor ? (["doctor"] as const) : []),
    ...(withDetective ? (["detective"] as const) : []),
  ];

  while (roles.length < players) {
    roles.push("citizen");
  }

  const shuffled = shuffle(roles.slice(0, players), random);
  const mafia = shuffled
    .map((role, index) => (role === "mafia" ? index + 1 : 0))
    .filter(Boolean);

  return shuffled.map((role, index) => ({
    game: "mafia" as const,
    player: index + 1,
    role,
    team: role === "mafia" ? mafia.filter((p) => p !== index + 1) : [],
  }));
}

export function mafiaWinner(roles: MafiaRole[], alive: boolean[]) {
  const living = roles.filter((_, index) => alive[index]);
  const mafia = living.filter((role) => role === "mafia").length;
  const others = living.length - mafia;

  if (mafia === 0) {
    return "town" as const;
  }

  if (mafia >= others) {
    return "mafia" as const;
  }

  return null;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(text: string) {
  const padded = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));

  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function compact(card: RoleCard) {
  return card.game === "dakheel"
    ? { g: "d", p: card.player, t: card.place }
    : { g: "m", p: card.player, r: card.role, x: card.team };
}

export function encodeRole(card: RoleCard, random: Random = Math.random) {
  const data = encoder.encode(JSON.stringify(compact(card)));
  const key = Uint8Array.from({ length: 4 }, () => Math.floor(random() * 256));
  const out = new Uint8Array(key.length + data.length);

  out.set(key);
  data.forEach((byte, index) => {
    out[key.length + index] = byte ^ key[index % key.length];
  });

  return toBase64Url(out);
}

function isRole(value: unknown): value is MafiaRole {
  return (
    value === "mafia" ||
    value === "doctor" ||
    value === "detective" ||
    value === "citizen"
  );
}

export function decodeRole(token: string): RoleCard | null {
  try {
    const bytes = fromBase64Url(token);

    if (bytes.length <= 4) {
      return null;
    }

    const key = bytes.slice(0, 4);
    const data = bytes
      .slice(4)
      .map((byte, index) => byte ^ key[index % key.length]);
    const raw = JSON.parse(decoder.decode(data)) as Record<string, unknown>;
    const player = Number(raw.p);

    if (!Number.isInteger(player) || player < 1 || player > 30) {
      return null;
    }

    if (raw.g === "d") {
      return {
        game: "dakheel",
        player,
        place: typeof raw.t === "string" ? raw.t.slice(0, 40) : null,
      };
    }

    if (raw.g === "m" && isRole(raw.r)) {
      const team = Array.isArray(raw.x)
        ? raw.x.filter(
            (value): value is number => Number.isInteger(value) && value > 0,
          )
        : [];

      return { game: "mafia", player, role: raw.r, team };
    }
  } catch {}

  return null;
}
