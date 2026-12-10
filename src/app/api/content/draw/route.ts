import { NextResponse, type NextRequest } from "next/server";
import {
  drawFromPool,
  getContentPool,
  getStreamPool,
  parseCount,
  parseSeen,
} from "@/lib/contentPools";
import { getMessageStore } from "@/lib/messageStore";
import { hasPaidAccess } from "@/lib/paidAccess";
import { STREAM_COOKIE, findStream } from "@/lib/streamStore";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

async function streaming(request: NextRequest) {
  const token = request.cookies.get(STREAM_COOKIE)?.value;
  const store = token ? await getMessageStore() : null;

  return Boolean(store && token && (await findStream(store, token)));
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    pool?: unknown;
    count?: unknown;
    seen?: unknown;
  } | null;

  const id = typeof body?.pool === "string" ? body.pool : "";
  const streamPool = getStreamPool(id);
  const pool =
    streamPool && (await streaming(request)) ? streamPool : getContentPool(id);

  if (!pool) {
    return NextResponse.json(
      { error: "not_found" },
      { status: 404, headers: NO_STORE },
    );
  }

  if (!pool.free && !(await hasPaidAccess())) {
    return NextResponse.json(
      { error: "locked" },
      { status: 403, headers: NO_STORE },
    );
  }

  return NextResponse.json(
    drawFromPool(pool, parseCount(body?.count), parseSeen(body?.seen)),
    { headers: NO_STORE },
  );
}
