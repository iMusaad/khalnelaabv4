import { NextResponse, type NextRequest } from "next/server";
import { SOURCE_COOKIE, parseSource } from "@/lib/attribution";
import { getMessageStore } from "@/lib/messageStore";
import { clientIp, overLimit } from "@/lib/rateLimit";
import { parseStatEvent, recordStat } from "@/lib/sessionStats";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (await overLimit("EVENT_LIMITER", `stats:${clientIp(request)}`)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const event = parseStatEvent(await request.json().catch(() => null));

  if (!event) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const store = await getMessageStore();

  if (store) {
    const source = parseSource(
      request.cookies.get(SOURCE_COOKIE)?.value,
    ).source;

    await recordStat(store, event, source).catch(() => {});
  }

  return NextResponse.json({ ok: true });
}
