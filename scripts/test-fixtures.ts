import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

interface FixtureManifestSummary {
  fixtures: { expectedViolations: { clientVersion: string }[] }[];
}

const requiredViolations = Number(
  process.argv.find((value) => value.startsWith("--required-violations="))?.split("=")[1] ?? "3",
);
const requiredClientVersions = Number(
  process.argv.find((value) => value.startsWith("--required-client-versions="))?.split("=")[1] ?? "2",
);
const manifestJson: unknown = JSON.parse(await readFile(resolve("fixtures/manifest.json"), "utf8"));
const manifest = manifestJson as FixtureManifestSummary;
const violations = manifest.fixtures.flatMap(({ expectedViolations }) => expectedViolations);
assert.equal(violations.length, requiredViolations);
assert.equal(new Set(violations.map(({ clientVersion }) => clientVersion)).size, requiredClientVersions);
const result = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "tests/phase1.test.ts"], {
  stdio: "inherit",
});
assert.equal(result.status, 0, "Fixture integration tests failed");
console.log(`Verified ${violations.length} violations across ${requiredClientVersions} client versions.`);
