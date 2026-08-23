import { mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";

const cli = resolve(import.meta.dirname, "../dist/cli/index.js");
const temporaryRoots: string[] = [];
afterEach(async () =>
  Promise.all(temporaryRoots.splice(0).map(async (path) => rm(path, { recursive: true, force: true }))),
);

function run(args: string[]) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
}

describe("built CLI failure envelopes", () => {
  it("rejects unknown arguments with usage exit 64", () => {
    const result = run(["scan", "fixtures/clean-steering", "--unknown"]);
    expect(result.status).toBe(64);
    expect(JSON.parse(result.stderr)).toMatchObject({
      schemaVersion: "1.0.0",
      code: "USAGE_INVALID",
      exitClassification: "usage",
    });
  });

  it("rejects malformed evidence without a stack trace", async () => {
    const root = await mkdtemp(resolve(tmpdir(), "kiroscope-invalid-"));
    temporaryRoots.push(root);
    const bundle = resolve(root, "bundle.json");
    await writeFile(bundle, "{not-json", "utf8");
    const result = run(["replay", bundle]);
    expect(result.status).toBe(64);
    expect(JSON.parse(result.stderr)).toMatchObject({ code: "BUNDLE_INVALID" });
    expect(result.stderr).not.toContain(root);
  });

  it("rejects a symlinked evidence input", async () => {
    const root = await mkdtemp(resolve(tmpdir(), "kiroscope-link-"));
    temporaryRoots.push(root);
    const target = resolve(root, "target.json");
    const link = resolve(root, "link.json");
    await writeFile(target, "{}", "utf8");
    await symlink(target, link);
    const result = run(["replay", link]);
    expect(result.status).toBe(64);
    expect(JSON.parse(result.stderr)).toMatchObject({ code: "BUNDLE_INVALID" });
  });
});
