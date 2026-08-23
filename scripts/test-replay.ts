import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

assert.ok(process.argv.includes("--offline"), "Replay gate requires --offline");
const result = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "tests/replay.test.ts"], {
  stdio: "inherit",
  env: { PATH: process.env["PATH"] ?? "", KIRO_SCOPE_OFFLINE: "1" },
});
assert.equal(result.status, 0, "Offline replay tests failed");
console.log("Offline replay reproduced the evidence bundle exactly.");
