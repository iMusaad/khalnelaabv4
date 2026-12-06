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

function requestDraw(pool: string, count: number) {
  return fetch("/api/content/draw", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pool, count, seen: readSeen(pool) }),
    cache: "no-store",
  });
}

async function refreshAccess() {
  const response = await fetch("/api/license/status", { cache: "no-store" });
  const data = (await response.json().catch(() => null)) as {
    paid?: unknown;
  } | null;

  return data?.paid === true;
}

export async function drawContent<T>(pool: string, count: number) {
  try {
    let response = await requestDraw(pool, count);

    if (response.status === 403 && (await refreshAccess())) {
      response = await requestDraw(pool, count);
    }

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
