import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

assert.ok(process.argv.includes("--case=filesystem-boundary"), "Unknown security test case");
const result = spawnSync(
  process.execPath,
  ["node_modules/vitest/vitest.mjs", "run", "tests/filesystem-boundary.test.ts"],
  { stdio: "inherit" },
);
assert.equal(result.status, 0, "Filesystem boundary tests failed");
console.log("Filesystem boundary rejected escape and user-scope fixtures.");
