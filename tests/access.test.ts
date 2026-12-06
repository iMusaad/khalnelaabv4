import { describe, expect, it } from "vitest";
import { ACCESS_COOKIE, accessToken, readAccess } from "@/lib/access";
import { DEVICE_COOKIE } from "@/lib/devices";
import { createLicenseCode, randomId, verifyLicenseCode } from "@/lib/license";
import { LICENSE_COOKIE } from "@/lib/licenseCookie";

const secrets = { purchase: "purchase-secret", gift: "gift-secret" };
const deviceA = "a".repeat(32);
const deviceB = "b".repeat(32);

function jar(values: Record<string, string>) {
  return {
    get(name: string) {
      return name in values ? { value: values[name] } : undefined;
    },
  };
}

async function purchaseCode() {
  const code = await createLicenseCode({
    type: "purchase",
    id: randomId(),
    secret: secrets.purchase,
  });
  const check = await verifyLicenseCode(code, secrets);

  if (!check.valid) {
    throw new Error("invalid");
  }

  return { code, check };
}

describe("device bound access", () => {
  it("accepts the token issued for this device", async () => {
    const { code, check } = await purchaseCode();
    const token = await accessToken(check, deviceA, secrets);

    const access = await readAccess(
      jar({
        [LICENSE_COOKIE]: code,
        [DEVICE_COOKIE]: deviceA,
        [ACCESS_COOKIE]: token ?? "",
      }),
      secrets,
    );

    expect(access.paid).toBe(true);
  });

  it("rejects a copied code without a token", async () => {
    const { code } = await purchaseCode();

    const access = await readAccess(jar({ [LICENSE_COOKIE]: code }), secrets);

    expect(access.paid).toBe(false);
    expect(access.check?.valid).toBe(true);
  });

  it("rejects a token moved to another device", async () => {
    const { code, check } = await purchaseCode();
    const token = await accessToken(check, deviceA, secrets);

    const access = await readAccess(
      jar({
        [LICENSE_COOKIE]: code,
        [DEVICE_COOKIE]: deviceB,
        [ACCESS_COOKIE]: token ?? "",
      }),
      secrets,
    );

    expect(access.paid).toBe(false);
  });

  it("rejects a token from another license", async () => {
    const first = await purchaseCode();
    const second = await purchaseCode();
    const token = await accessToken(first.check, deviceA, secrets);

    const access = await readAccess(
      jar({
        [LICENSE_COOKIE]: second.code,
        [DEVICE_COOKIE]: deviceA,
        [ACCESS_COOKIE]: token ?? "",
      }),
      secrets,
    );

    expect(access.paid).toBe(false);
  });

  it("rejects a forged code", async () => {
    const access = await readAccess(
      jar({
        [LICENSE_COOKIE]: "KN-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AA",
        [DEVICE_COOKIE]: deviceA,
        [ACCESS_COOKIE]: "0".repeat(32),
      }),
      secrets,
    );

    expect(access.paid).toBe(false);
    expect(access.check).toBeNull();
  });
});
