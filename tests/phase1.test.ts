import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { FixtureManifest, Surface } from "../src/contracts/types.js";
import { scanRepository } from "../src/scan.js";

const fixturesRoot = resolve(import.meta.dirname, "../fixtures");
const manifestJson: unknown = JSON.parse(await readFile(resolve(fixturesRoot, "manifest.json"), "utf8"));
const manifest = manifestJson as FixtureManifest;

describe("Phase 1 fixture gate", () => {
  for (const fixture of manifest.fixtures) {
    it(`finds only the planted violations in ${fixture.id}`, async () => {
      const surfaces = [...new Set(fixture.expectedViolations.map(({ surface }) => surface))] as Surface[];
      const bundle = await scanRepository({
        root: resolve(fixturesRoot, fixture.path),
        surfaces: surfaces.length ? surfaces : ["web"],
      });
      const actual = bundle.checks.map(({ ruleId, surface, clientVersion, state, inputPaths }) => ({
        ruleId,
        surface,
        clientVersion,
        state,
        assetPath: inputPaths[0],
      }));
      expect(actual).toEqual(fixture.expectedViolations);
    });
  }

  it("proves three violations across two versioned clients", () => {
    const violations = manifest.fixtures.flatMap(({ expectedViolations }) => expectedViolations);
    expect(violations).toHaveLength(3);
    expect(new Set(violations.map(({ clientVersion }) => clientVersion)).size).toBe(2);
  });
});
