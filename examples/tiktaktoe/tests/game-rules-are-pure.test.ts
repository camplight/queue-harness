import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const RULES_ROOT = fileURLToPath(new URL("../src/game", import.meta.url));

const BROWSER_NAMES =
  /\b(?:document|window|navigator|globalThis|HTMLElement|HTMLCanvasElement)\b/;

type RulesModule = {
  readonly path: string;
  readonly source: string;
};

const modulesUnder = (directory: string): RulesModule[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      return modulesUnder(entryPath);
    }
    return entry.name.endsWith(".ts")
      ? [{ path: entryPath, source: readFileSync(entryPath, "utf8") }]
      : [];
  });

const theRulesModules = (): RulesModule[] =>
  existsSync(RULES_ROOT) ? modulesUnder(RULES_ROOT) : [];

const whatEachModuleBringsIn = (module: RulesModule): string[] =>
  [
    ...module.source.matchAll(
      /\b(?:from|import|require)\s*\(?\s*["']([^"']+)["']/g,
    ),
  ].map((found) => found[1] ?? "");

const staysInsideTheRules = (from: string, brought: string): boolean =>
  /^\.{1,2}\//.test(brought) &&
  resolve(dirname(from), brought).startsWith(RULES_ROOT + sep);

describe("Game rules on their own", () => {
  it("every rules module pulls in neither the browser nor the 3D library", () => {
    const modules = theRulesModules();

    const broughtIn = modules.flatMap((module) =>
      whatEachModuleBringsIn(module).map((brought) => ({
        module: module.path,
        brought,
      })),
    );

    expect(modules.map((module) => module.path)).not.toHaveLength(0);
    expect(
      broughtIn.filter(
        ({ module, brought }) => !staysInsideTheRules(module, brought),
      ),
    ).toHaveLength(0);
    expect(
      modules.filter((module) => BROWSER_NAMES.test(module.source)),
    ).toHaveLength(0);
  });
});
