import type { KvStore } from "@/lib/messageStore";

const PREFIX = "stream:";
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const TOKEN_LENGTH = 16;
const DAY_MS = 24 * 60 * 60 * 1000;

export const STREAM_COOKIE = "kn_stream";

export type StreamLink = {
  token: string;
  createdAt: string;
  expiresAt: string;
  note: string;
};

export function isStreamToken(value: string) {
  return (
    value.length === TOKEN_LENGTH &&
    [...value].every((char) => ALPHABET.includes(char))
  );
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(TOKEN_LENGTH));

  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

export async function createStream(
  store: KvStore,
  {
    days,
    note,
    now = Date.now(),
  }: { days: number; note: string; now?: number },
) {
  const link: StreamLink = {
    token: randomToken(),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + days * DAY_MS).toISOString(),
    note,
  };

  await store.put(`${PREFIX}${link.token}`, JSON.stringify(link), {
    expirationTtl: Math.ceil((days * DAY_MS) / 1000),
  });

  return link;
}

function parseLink(value: string | null) {
  try {
    return value ? (JSON.parse(value) as StreamLink) : null;
  } catch {
    return null;
  }
}

export async function listStreams(store: KvStore) {
  const page = await store.list({ prefix: PREFIX });
  const values = await Promise.all(
    page.keys.slice(0, 100).map((key) => store.get(key.name)),
  );

  return values
    .map(parseLink)
    .filter((link): link is StreamLink => link !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteStream(store: KvStore, token: string) {
  if (isStreamToken(token)) {
    await store.delete(`${PREFIX}${token}`);
  }
}

export async function findStream(
  store: KvStore,
  token: string,
  now = Date.now(),
) {
  if (!isStreamToken(token)) {
    return null;
  }

  const link = parseLink(await store.get(`${PREFIX}${token}`));

  return link && Date.parse(link.expiresAt) > now ? link : null;
}
