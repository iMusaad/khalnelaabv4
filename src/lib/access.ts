import type { NextRequest, NextResponse } from "next/server";
import {
  DEVICE_COOKIE,
  claimDevice,
  isDeviceId,
  setDeviceCookie,
} from "@/lib/devices";
import {
  getLicenseSecrets,
  toHex,
  verifyLicenseCode,
  type LicenseSecrets,
} from "@/lib/license";
import {
  LICENSE_COOKIE,
  isPaywallEnabled,
  licenseCookieOptions,
} from "@/lib/licenseCookie";

export const ACCESS_COOKIE = "kn_access";

type CookieReader = {
  get(name: string): { value: string } | undefined;
};

type ValidCheck = Extract<
  Awaited<ReturnType<typeof verifyLicenseCode>>,
  { valid: true }
>;

const encoder = new TextEncoder();

export async function accessToken(
  check: Pick<ValidCheck, "type" | "id">,
  deviceId: string,
  secrets: LicenseSecrets = getLicenseSecrets(),
) {
  const secret = secrets[check.type];

  if (!secret) {
    return null;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`access:${check.type}:${check.id}:${deviceId}`),
  );

  return toHex(new Uint8Array(signature).slice(0, 16));
}

function sameText(a: string, b: string) {
  if (a.length !== b.length) {
    return false;
  }

  let diff = 0;

  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return diff === 0;
}

export async function readAccess(
  cookies: CookieReader,
  secrets: LicenseSecrets = getLicenseSecrets(),
) {
  const code = cookies.get(LICENSE_COOKIE)?.value ?? "";
  const check = code
    ? await verifyLicenseCode(code, secrets)
    : ({ valid: false } as const);

  if (!check.valid) {
    return { paid: false, check: null } as const;
  }

  const deviceId = cookies.get(DEVICE_COOKIE)?.value ?? "";
  const token = cookies.get(ACCESS_COOKIE)?.value ?? "";
  const expected = isDeviceId(deviceId)
    ? await accessToken(check, deviceId, secrets)
    : null;

  return {
    paid: Boolean(expected && sameText(token, expected)),
    check,
  } as const;
}

export async function grantAccess(
  response: NextResponse,
  check: Pick<ValidCheck, "type" | "id" | "expiresAt">,
  deviceId: string,
) {
  const token = await accessToken(check, deviceId);

  if (!token) {
    return;
  }

  response.cookies.set(
    ACCESS_COOKIE,
    token,
    licenseCookieOptions(check.expiresAt),
  );
  setDeviceCookie(response, deviceId);
}

export async function resolveAccess(request: NextRequest) {
  if (!isPaywallEnabled()) {
    return { paid: true, deviceId: null, check: null } as const;
  }

  const access = await readAccess(request.cookies);

  if (access.paid || !access.check) {
    return { paid: access.paid, deviceId: null, check: null } as const;
  }

  const device = await claimDevice(request, access.check.id);

  return device.allowed
    ? ({ paid: true, deviceId: device.deviceId, check: access.check } as const)
    : ({
        paid: false,
        deviceId: null,
        check: null,
        reason: "devices",
      } as const);
}
