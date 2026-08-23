import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readRepositoryAssets } from "../src/repository/safe-walk.js";

const temporaryRoots: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map(async (path) => rm(path, { recursive: true, force: true })));
});

describe("repository filesystem boundary", () => {
  it("rejects a symlinked file before reading its target", async () => {
    const parent = await mkdtemp(resolve(tmpdir(), "kiroscope-boundary-"));
    temporaryRoots.push(parent);
    const project = resolve(parent, "project");
    await mkdir(resolve(project, ".kiro/steering"), { recursive: true });
    const outside = resolve(parent, "outside.md");
    await writeFile(outside, "outside sentinel", "utf8");
    await symlink(outside, resolve(project, ".kiro/steering/escape.md"));
    await expect(readRepositoryAssets(project)).rejects.toThrow(/symbolic link/i);
  });

  it("never scans user-scope Kiro configuration outside the explicit root", async () => {
    const parent = await mkdtemp(resolve(tmpdir(), "kiroscope-scope-"));
    temporaryRoots.push(parent);
    const project = resolve(parent, "project");
    await mkdir(resolve(project, ".kiro/steering"), { recursive: true });
    await mkdir(resolve(parent, ".kiro/agents"), { recursive: true });
    await writeFile(resolve(project, ".kiro/steering/project.md"), "project", "utf8");
    await writeFile(resolve(parent, ".kiro/agents/private.md"), "must not be read", "utf8");
    const assets = await readRepositoryAssets(project);
    expect(assets.map(({ path }) => path)).toEqual([".kiro/steering/project.md"]);
  });
});
