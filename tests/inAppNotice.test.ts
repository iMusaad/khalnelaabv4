import { describe, expect, it } from "vitest";
import { isInAppIos } from "@/components/InAppNotice";

const IG =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0.0";
const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const ANDROID_IG =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 Instagram 350.0.0.0.0";

describe("isInAppIos", () => {
  it("flags in-app browsers on iPhone", () => {
    expect(isInAppIos(IG)).toBe(true);
  });

  it("ignores Safari and Android", () => {
    expect(isInAppIos(SAFARI)).toBe(false);
    expect(isInAppIos(ANDROID_IG)).toBe(false);
  });
});
