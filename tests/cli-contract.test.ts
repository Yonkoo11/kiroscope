import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import type { EvidenceBundle, ReplayResult } from "../src/contracts/types.js";

const cli = resolve(import.meta.dirname, "../dist/cli/index.js");
const temporaryRoots: string[] = [];
afterEach(async () =>
  Promise.all(temporaryRoots.splice(0).map(async (path) => rm(path, { recursive: true, force: true }))),
);

function run(args: string[]) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
}

describe("built CLI contract", () => {
  it("prints stable help", () => {
    const result = run(["--help"]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("kiroscope scan <root>");
    expect(result.stdout).toContain("Exit codes:");
  });

  it("emits a schema-valid incompatible bundle with exit 2", () => {
    const result = run(["scan", "fixtures/mcp-on-web", "--surface", "web", "--json"]);
    expect(result.status).toBe(2);
    const bundle = JSON.parse(result.stdout) as EvidenceBundle;
    expect(bundle.checks).toHaveLength(1);
    expect(bundle.checks[0]?.ruleId).toBe("KIRO-MCP-001");
  });

  it("writes and replays evidence offline", async () => {
    const root = await mkdtemp(resolve(tmpdir(), "kiroscope-cli-"));
    temporaryRoots.push(root);
    const output = resolve(root, "evidence.json");
    const scan = run(["scan", "fixtures/hook-on-web", "--surface", "web", "--output", output]);
    expect(scan.status).toBe(2);
    expect(JSON.parse(await readFile(output, "utf8"))).toHaveProperty("bundleHash");
    const replay = run(["replay", output, "--json"]);
    expect(replay.status).toBe(2);
    expect(JSON.parse(replay.stdout) as ReplayResult).toMatchObject({
      status: "identical",
      exitClassification: "incompatible",
    });
  });

  it("classifies the clean fixture as compatible", () => {
    const result = run(["scan", "fixtures/clean-steering", "--surface", "web", "--json"]);
    expect(result.status).toBe(0);
  });
});
