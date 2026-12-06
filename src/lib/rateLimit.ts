import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { NextRequest } from "next/server";

type Limiter = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

export type LimiterName = "EVENT_LIMITER" | "ACTIVATE_LIMITER";

export function clientIp(request: NextRequest) {
  return request.headers.get("cf-connecting-ip") ?? "unknown";
}

export async function overLimit(name: LimiterName, key: string) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const limiter = (env as unknown as Partial<Record<LimiterName, Limiter>>)[
      name
    ];

    return limiter ? !(await limiter.limit({ key })).success : false;
  } catch {
    return false;
  }
}
