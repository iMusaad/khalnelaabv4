import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..", "src");

const SECRET_MODULES = [
  "@/data/cars",
  "@/data/clubs",
  "@/data/countries",
  "@/data/countryFacts",
  "@/data/dakheelPlaces",
  "@/data/focus",
  "@/data/geoPlaces",
  "@/data/letters",
  "@/data/logos",
  "@/data/proverbs",
  "@/data/quiz",
  "@/data/scramble",
  "@/data/stream",
  "@/data/wheel",
  "@/data/words",
  "@/data/zoom",
];

const SERVER_LIB = new Set(["lib/contentPools.ts", "lib/upcomingCounts.ts"]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function isSecret(source: string) {
  return SECRET_MODULES.some(
    (module) =>
      source === module ||
      (module === "@/data/quiz" &&
        source.startsWith("@/data/quiz/") &&
        source !== "@/data/quiz/meta"),
  );
}

function valueImports(code: string) {
  return [...code.matchAll(/^import\s+(type\s+)?[^;]*?from\s+"([^"]+)";/gm)]
    .filter((match) => !match[1])
    .map((match) => match[2]);
}

function isSecretFile(file: string) {
  const path = relative(SRC, file).replace(/\.tsx?$/, "");

  return isSecret(`@/${path.replace(/\/index$/, "")}`);
}

function needsCheck(file: string, code: string) {
  const path = relative(SRC, file);

  if (code.trimStart().startsWith('"use client"')) {
    return true;
  }

  if (path.startsWith("data/")) {
    return !isSecretFile(file);
  }

  return path.startsWith("lib/") && !SERVER_LIB.has(path);
}

describe("game content stays on the server", () => {
  it("client code never imports question banks", () => {
    const leaks = walk(SRC)
      .filter((file) => /\.tsx?$/.test(file))
      .flatMap((file) => {
        const code = readFileSync(file, "utf8");

        if (!needsCheck(file, code)) {
          return [];
        }

        return valueImports(code)
          .filter(isSecret)
          .map((source) => `${relative(SRC, file)} -> ${source}`);
      });

    expect(leaks).toEqual([]);
  });
});
