import { NextResponse, type NextRequest } from "next/server";
import { getMessageStore } from "@/lib/messageStore";
import { STREAM_COOKIE, findStream } from "@/lib/streamStore";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const store = await getMessageStore();
  const link = store ? await findStream(store, token) : null;
  const response = NextResponse.redirect(new URL("/", request.url));

  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex");

  if (link) {
    response.cookies.set(STREAM_COOKIE, link.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.max(
        60,
        Math.floor((Date.parse(link.expiresAt) - Date.now()) / 1000),
      ),
    });
  }

  return response;
}
