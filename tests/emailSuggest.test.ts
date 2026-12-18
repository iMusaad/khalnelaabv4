import { describe, expect, it } from "vitest";
import {
  EMAIL_DOMAINS,
  domainOptions,
  domainTypoFix,
  withDomain,
} from "@/lib/emailSuggest";

describe("domainOptions", () => {
  it("offers every domain after a name", () => {
    expect(domainOptions("ahmad")).toEqual(EMAIL_DOMAINS);
    expect(domainOptions("ahmad@")).toEqual(EMAIL_DOMAINS);
  });

  it("narrows by what was typed and hides when complete", () => {
    expect(domainOptions("ahmad@gm")).toEqual(["gmail.com"]);
    expect(domainOptions("ahmad@gmail.com")).toEqual([]);
    expect(domainOptions("")).toEqual([]);
  });

  it("completes the address", () => {
    expect(withDomain("ahmad@ic", "icloud.com")).toBe("ahmad@icloud.com");
    expect(withDomain("ahmad", "gmail.com")).toBe("ahmad@gmail.com");
  });
});

describe("domainTypoFix", () => {
  it("catches common typos", () => {
    expect(domainTypoFix("a@gmial.com")).toBe("gmail.com");
    expect(domainTypoFix("a@gmail.con")).toBe("gmail.com");
    expect(domainTypoFix("a@icloud.co")).toBe("icloud.com");
    expect(domainTypoFix("a@outlok.com")).toBe("outlook.com");
  });

  it("leaves real domains alone", () => {
    expect(domainTypoFix("a@gmail.com")).toBeNull();
    expect(domainTypoFix("a@mail.com")).toBeNull();
    expect(domainTypoFix("a@hotmail.com")).toBeNull();
    expect(domainTypoFix("a@company.sa")).toBeNull();
  });
});
