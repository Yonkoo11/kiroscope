import { lstat, mkdir, readFile, realpath, rename, writeFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { EvidenceBundle } from "../contracts/types.js";
import { CliFailure } from "./errors.js";

const MAX_BUNDLE_BYTES = 4 * 1024 * 1024;

export async function readBundleFile(path: string): Promise<unknown> {
  const file = resolve(path);
  const stats = await lstat(file);
  if (!stats.isFile() || stats.isSymbolicLink()) {
    throw new CliFailure(
      {
        schemaVersion: "1.0.0",
        code: "BUNDLE_INVALID",
        message: "Evidence input must be a regular file.",
        recovery: "Choose a complete KiroScope JSON evidence file.",
        exitClassification: "invalid",
      },
      64,
    );
  }
  if (stats.size > MAX_BUNDLE_BYTES) {
    throw new CliFailure(
      {
        schemaVersion: "1.0.0",
        code: "INPUT_LIMIT_EXCEEDED",
        message: "Evidence input exceeds the 4 MiB limit.",
        recovery: "Use a bounded KiroScope evidence bundle.",
        exitClassification: "invalid",
      },
      64,
    );
  }
  const text = await readFile(file, "utf8");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new CliFailure(
      {
        schemaVersion: "1.0.0",
        code: "BUNDLE_INVALID",
        message: "Evidence input is not valid JSON.",
        recovery: "Choose an unmodified KiroScope evidence bundle.",
        exitClassification: "invalid",
      },
      64,
    );
  }
}

export async function writeBundleFile(path: string, bundle: EvidenceBundle): Promise<void> {
  const file = resolve(path);
  const parent = dirname(file);
  await mkdir(parent, { recursive: true });
  await realpath(parent);
  try {
    const existing = await lstat(file);
    if (existing.isSymbolicLink() || !existing.isFile()) throw new Error("unsafe output target");
  } catch (error: unknown) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }
  const temporary = resolve(parent, `.${basename(file)}.${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, `${JSON.stringify(bundle, null, 2)}\n`, { encoding: "utf8", flag: "wx", mode: 0o600 });
    await rename(temporary, file);
  } catch {
    throw new CliFailure(
      {
        schemaVersion: "1.0.0",
        code: "EXPORT_FAILED",
        message: "Evidence could not be written atomically.",
        recovery: "Choose a writable output file in an existing local directory.",
        exitClassification: "internal",
      },
      70,
    );
  }
}
