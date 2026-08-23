import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { canonicalJson } from "../src/evidence/canonical.js";
import { parseKiroAssets } from "../src/parser/kiro-parser.js";
import { staticProbeRegistry } from "../src/probes/registry.js";
import { readRepositoryAssets } from "../src/repository/safe-walk.js";
import { scanRepository } from "../src/scan.js";

const temporaryRoots: string[] = [];
afterEach(async () =>
  Promise.all(temporaryRoots.splice(0).map(async (path) => rm(path, { recursive: true, force: true }))),
);

describe("domain edge behavior", () => {
  it("canonicalizes object keys without reordering arrays", () => {
    expect(canonicalJson({ z: 1, a: [{ y: 2, x: 3 }] })).toBe('{"a":[{"x":3,"y":2}],"z":1}');
  });

  it("marks malformed JSON as evidence rather than throwing", async () => {
    const root = await mkdtemp(resolve(tmpdir(), "kiroscope-malformed-"));
    temporaryRoots.push(root);
    await mkdir(resolve(root, ".kiro/settings"), { recursive: true });
    await writeFile(resolve(root, ".kiro/settings/mcp.json"), "{not json", "utf8");
    const assets = parseKiroAssets(await readRepositoryAssets(root));
    expect(assets).toMatchObject([{ kind: "mcp", malformed: true }]);
    const bundle = await scanRepository({ root, surfaces: ["web"] });
    expect(bundle.checks[0]?.state).toBe("malformed");
  });

  it("rejects a scan with no target surface", async () => {
    await expect(
      scanRepository({ root: resolve(import.meta.dirname, "../fixtures/clean-steering"), surfaces: [] }),
    ).rejects.toThrow(/surface/i);
  });

  it("keeps unavailable platform probes explicit", () => {
    expect(staticProbeRegistry(["web", "mobile"])).toEqual([
      { surface: "web", evidenceClass: "unprobed", available: false },
      { surface: "mobile", evidenceClass: "unprobed", available: false },
    ]);
  });
});
