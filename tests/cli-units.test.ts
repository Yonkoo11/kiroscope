import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { parseArguments } from "../src/cli/arguments.js";
import { CliFailure, safeOperationalFailure } from "../src/cli/errors.js";
import { readBundleFile, writeBundleFile } from "../src/cli/io.js";
import { scanRepository } from "../src/scan.js";
import { validateEvidence } from "../src/validation/evidence.js";

const temporaryRoots: string[] = [];
afterEach(async () =>
  Promise.all(temporaryRoots.splice(0).map(async (path) => rm(path, { recursive: true, force: true }))),
);

describe("CLI argument and error units", () => {
  it("parses help, scan defaults/options, and replay", () => {
    expect(parseArguments([])).toEqual({ command: "help" });
    expect(parseArguments(["scan", "repo"])).toEqual({
      command: "scan",
      root: "repo",
      surfaces: ["web", "mobile"],
      json: false,
    });
    expect(
      parseArguments(["scan", "repo", "--surface", "web", "--surface", "web", "--output", "out.json", "--json"]),
    ).toEqual({ command: "scan", root: "repo", surfaces: ["web"], output: "out.json", json: true });
    expect(parseArguments(["replay", "bundle.json", "--json"])).toEqual({
      command: "replay",
      bundlePath: "bundle.json",
      json: true,
    });
  });

  it("rejects missing values, invalid surfaces, and unknown flags", () => {
    for (const args of [
      ["wat"],
      ["scan"],
      ["scan", "repo", "--surface", "cloud"],
      ["scan", "repo", "--output"],
      ["replay"],
      ["replay", "a", "--wat"],
    ]) {
      expect(() => parseArguments(args)).toThrow(CliFailure);
    }
  });

  it("maps unsafe, limit, existing, and unexpected failures safely", () => {
    expect(safeOperationalFailure(new Error("symbolic link"))).toMatchObject({
      envelope: { code: "ROOT_UNSAFE" },
      exitCode: 64,
    });
    expect(safeOperationalFailure(new Error("size limit exceeded"))).toMatchObject({
      envelope: { code: "INPUT_LIMIT_EXCEEDED" },
      exitCode: 64,
    });
    const existing = new CliFailure(
      { schemaVersion: "1.0.0", code: "BUNDLE_INVALID", message: "bad", exitClassification: "invalid" },
      64,
    );
    expect(safeOperationalFailure(existing)).toBe(existing);
    expect(safeOperationalFailure("unknown")).toMatchObject({ envelope: { code: "INTERNAL_FAILURE" }, exitCode: 70 });
  });
});

describe("evidence validation and atomic I/O units", () => {
  it("round-trips a valid bundle and rejects invalid values", async () => {
    const bundle = await scanRepository({
      root: resolve(import.meta.dirname, "../fixtures/mcp-on-web"),
      surfaces: ["web"],
    });
    expect(validateEvidence(bundle)).toMatchObject({ valid: true });
    const invalid = validateEvidence({ schemaVersion: "1.0.0" });
    expect(invalid.valid).toBe(false);
    if (invalid.valid) throw new Error("Expected invalid evidence");
    expect(invalid.errors.length).toBeGreaterThan(0);

    const root = await mkdtemp(resolve(tmpdir(), "kiroscope-io-"));
    temporaryRoots.push(root);
    const output = resolve(root, "nested/evidence.json");
    await writeBundleFile(output, bundle);
    expect(validateEvidence(await readBundleFile(output))).toMatchObject({ valid: true });
    expect((await readFile(output, "utf8")).endsWith("\n")).toBe(true);
  });

  it("rejects a directory and oversized evidence", async () => {
    const root = await mkdtemp(resolve(tmpdir(), "kiroscope-io-invalid-"));
    temporaryRoots.push(root);
    await mkdir(resolve(root, "directory"));
    await expect(readBundleFile(resolve(root, "directory"))).rejects.toBeInstanceOf(CliFailure);
    const large = resolve(root, "large.json");
    await writeFile(large, "x".repeat(4 * 1024 * 1024 + 1), "utf8");
    await expect(readBundleFile(large)).rejects.toMatchObject({ envelope: { code: "INPUT_LIMIT_EXCEEDED" } });
  });
});
