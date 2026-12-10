import { NextResponse, type NextRequest } from "next/server";
import { adminConfigured, adminPasswordMatches } from "@/lib/adminAuth";
import { getMessageStore } from "@/lib/messageStore";
import { createStream, deleteStream, listStreams } from "@/lib/streamStore";

export const dynamic = "force-dynamic";

const DAY_OPTIONS = new Set([1, 3, 7]);

export async function POST(request: NextRequest) {
  const store = await getMessageStore();

  if (!store || !adminConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as {
    password?: unknown;
    action?: unknown;
    days?: unknown;
    note?: unknown;
    token?: unknown;
  } | null;

  const password = typeof body?.password === "string" ? body.password : "";

  if (!(await adminPasswordMatches(password, request))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let created = null;

  if (body?.action === "create") {
    const days = Number(body.days);

    created = await createStream(store, {
      days: DAY_OPTIONS.has(days) ? days : 1,
      note: typeof body.note === "string" ? body.note.trim().slice(0, 80) : "",
    });
  }

  if (body?.action === "delete" && typeof body.token === "string") {
    await deleteStream(store, body.token);
  }

  return NextResponse.json({
    ok: true,
    created,
    streams: await listStreams(store),
  });
}
