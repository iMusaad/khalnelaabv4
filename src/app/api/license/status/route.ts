import { NextResponse, type NextRequest } from "next/server";
import { grantAccess, resolveAccess } from "@/lib/access";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const access = await resolveAccess(request);
  const response = NextResponse.json(
    { paid: access.paid },
    { headers: { "Cache-Control": "no-store" } },
  );

  if (access.check && access.deviceId) {
    await grantAccess(response, access.check, access.deviceId);
  }

  return response;
}
