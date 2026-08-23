import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.execPath,
  ["node_modules/vitest/vitest.mjs", "run", "tests/schema-contract.test.ts", "tests/phase1.test.ts"],
  {
    encoding: "utf8",
  },
);
assert.equal(result.status, 0, result.stderr);
const catalogJson: unknown = JSON.parse(
  await (await import("node:fs/promises")).readFile("rules/kiro-surfaces-2026.08.23.json", "utf8"),
);
const catalog = catalogJson as {
  rules: { sourceId: string }[];
  sources: { id: string; url: string; contentHash: string; sourceVersion: string }[];
};
const sources = new Map(catalog.sources.map((source) => [source.id, source]));
for (const rule of catalog.rules) {
  const source = sources.get(rule.sourceId);
  assert.ok(source, `Missing provenance for ${rule.sourceId}`);
  assert.match(source.url, /^https:\/\/kiro\.dev\/docs\//u);
  assert.match(source.contentHash, /^[a-f0-9]{64}$/u);
  assert.ok(source.sourceVersion.length > 0);
}
console.log(`Verified versioned provenance for ${catalog.rules.length} Kiro compatibility rules.`);
