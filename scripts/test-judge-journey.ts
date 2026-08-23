import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const scratch = await mkdtemp(join(tmpdir(), "kiroscope-judge-"));
const evidencePath = join(scratch, "evidence.json");
const cli = resolve("dist/cli/index.js");
try {
  const scan = spawnSync(
    process.execPath,
    [cli, "scan", resolve("fixtures/hook-on-web"), "--surface", "web", "--output", evidencePath],
    { encoding: "utf8", maxBuffer: 1024 * 1024 },
  );
  assert.equal(scan.status, 2, scan.stderr);
  const evidence: unknown = JSON.parse(await readFile(evidencePath, "utf8"));
  assert.equal((evidence as { checks?: unknown[] }).checks?.length, 1);

  const replay = spawnSync(process.execPath, [cli, "replay", evidencePath], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024,
  });
  assert.equal(replay.status, 2, replay.stderr);
  const replayResult: unknown = JSON.parse(replay.stdout);
  assert.equal((replayResult as { status?: string }).status, "identical");
  await Promise.all([
    access(resolve("dist/report/index.html")),
    access(resolve("dist/report/app.js")),
    access(resolve("dist/report/data.js")),
    access(resolve("dist/report/logo.svg")),
  ]);
  process.stdout.write(
    "Judge journey built, scanned an incompatible fixture, exported evidence, replayed it identically, and found the report.\n",
  );
} finally {
  await rm(scratch, { recursive: true, force: true });
}
