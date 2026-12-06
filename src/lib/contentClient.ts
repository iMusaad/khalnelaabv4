const SEEN_PREFIX = "kn_seen:";

function readSeen(pool: string): string[] {
  try {
    const saved = JSON.parse(
      window.localStorage.getItem(`${SEEN_PREFIX}${pool}`) ?? "[]",
    );

    return Array.isArray(saved)
      ? saved.filter((key): key is string => typeof key === "string")
      : [];
  } catch {
    return [];
  }
}

function writeSeen(pool: string, seen: unknown) {
  if (!Array.isArray(seen)) {
    return;
  }

  try {
    window.localStorage.setItem(`${SEEN_PREFIX}${pool}`, JSON.stringify(seen));
  } catch {}
}

export async function drawContent<T>(pool: string, count: number) {
  try {
    const response = await fetch("/api/content/draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pool, count, seen: readSeen(pool) }),
      cache: "no-store",
    });

    if (!response.ok) {
      return [] as T[];
    }

    const data = (await response.json()) as { items?: unknown; seen?: unknown };

    writeSeen(pool, data.seen);

    return Array.isArray(data.items) ? (data.items as T[]) : [];
  } catch {
    return [] as T[];
  }
}
