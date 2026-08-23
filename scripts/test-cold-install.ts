import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const root = await mkdtemp(resolve(tmpdir(), "kiroscope-cold-"));
try {
  const packed = spawnSync("npm", ["pack", "--json", "--pack-destination", root], { encoding: "utf8" });
  assert.equal(packed.status, 0, packed.stderr);
  const packResult = JSON.parse(packed.stdout) as { filename: string }[];
  const archiveName = packResult[0]?.filename;
  assert.ok(archiveName, "npm pack did not return an archive");
  const consumer = resolve(root, "consumer");
  await mkdir(resolve(consumer, "fixture/.kiro/settings"), { recursive: true });
  await writeFile(resolve(consumer, "package.json"), '{"name":"kiroscope-cold-consumer","private":true}\n', "utf8");
  await writeFile(resolve(consumer, "fixture/.kiro/settings/mcp.json"), '{"mcpServers":{}}\n', "utf8");
  const installed = spawnSync(
    "npm",
    ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", resolve(root, archiveName)],
    {
      cwd: consumer,
      encoding: "utf8",
    },
  );
  assert.equal(installed.status, 0, installed.stderr);
  const binary = resolve(consumer, "node_modules/.bin/kiroscope");
  const scan = spawnSync(binary, ["scan", "fixture", "--surface", "web", "--json"], {
    cwd: consumer,
    encoding: "utf8",
  });
  assert.equal(scan.status, 2, scan.stderr);
  const evidence = JSON.parse(scan.stdout) as { checks?: { ruleId?: string }[] };
  assert.equal(evidence.checks?.[0]?.ruleId, "KIRO-MCP-001");
  console.log("Packed, installed, and executed KiroScope in an offline scratch consumer.");
} finally {
  await rm(root, { recursive: true, force: true });
}
