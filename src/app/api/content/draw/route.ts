import { NextResponse, type NextRequest } from "next/server";
import {
  drawFromPool,
  getContentPool,
  parseCount,
  parseSeen,
} from "@/lib/contentPools";
import { hasPaidAccess } from "@/lib/paidAccess";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    pool?: unknown;
    count?: unknown;
    seen?: unknown;
  } | null;

  const pool =
    typeof body?.pool === "string" ? getContentPool(body.pool) : null;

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
