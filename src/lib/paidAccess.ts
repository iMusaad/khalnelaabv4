import { cookies } from "next/headers";
import { readAccess } from "@/lib/access";
import { getLicenseSecrets, verifyLicenseCode } from "@/lib/license";
import { LICENSE_COOKIE, isPaywallEnabled } from "@/lib/licenseCookie";

export async function hasLicense() {
  const code = (await cookies()).get(LICENSE_COOKIE)?.value;

  return code
    ? (await verifyLicenseCode(code, getLicenseSecrets())).valid
    : false;
}

export async function hasPaidAccess() {
  return !isPaywallEnabled() || (await readAccess(await cookies())).paid;
}
