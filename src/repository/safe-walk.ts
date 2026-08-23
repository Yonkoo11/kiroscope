import { lstat, readFile, readdir, realpath } from "node:fs/promises";
import { posix, resolve, sep } from "node:path";
import { sha256 } from "../evidence/canonical.js";
import type { RepositoryAsset } from "../contracts/types.js";

const MAX_FILES = 256;
const MAX_FILE_BYTES = 1024 * 1024;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;

function isRecognizedAsset(path: string): boolean {
  return (
    /^\.kiro\/steering\/.+\.md$/u.test(path) ||
    /^\.kiro\/skills\/.+\/SKILL\.md$/u.test(path) ||
    path === ".kiro/settings/mcp.json" ||
    /^\.kiro\/agents\/[^/]+\.(?:md|json)$/u.test(path) ||
    /^\.kiro\/hooks\/[^/]+$/u.test(path) ||
    /^\.kiro\/specs\/.+\/(?:requirements|design|tasks)\.md$/u.test(path)
  );
}

function assertContained(canonicalRoot: string, candidate: string): void {
  if (candidate !== canonicalRoot && !candidate.startsWith(`${canonicalRoot}${sep}`)) {
    throw new Error("Repository asset escaped the explicit project root");
  }
}

async function readStableFile(canonicalRoot: string, file: string, path: string): Promise<RepositoryAsset> {
  const before = await lstat(file, { bigint: true });
  if (before.isSymbolicLink()) throw new Error(`Refusing symbolic link: ${path}`);
  if (!before.isFile()) throw new Error(`Expected regular file: ${path}`);
  if (before.size > BigInt(MAX_FILE_BYTES)) throw new Error(`Repository asset exceeds size limit: ${path}`);
  const canonicalFile = await realpath(file);
  assertContained(canonicalRoot, canonicalFile);
  const bytes = await readFile(file);
  const after = await lstat(file, { bigint: true });
  if (
    before.dev !== after.dev ||
    before.ino !== after.ino ||
    before.size !== after.size ||
    before.mtimeNs !== after.mtimeNs
  ) {
    throw new Error(`Repository asset changed while reading: ${path}`);
  }
  return { path, bytes, contentHash: sha256(bytes) };
}

/** Reads only recognized committed Kiro project assets beneath the explicit root. */
export async function readRepositoryAssets(root: string): Promise<RepositoryAsset[]> {
  const requestedRoot = resolve(root);
  const canonicalRoot = await realpath(requestedRoot);
  const kiroDirectory = resolve(canonicalRoot, ".kiro");
  let canonicalKiro: string;
  try {
    const kiroStats = await lstat(kiroDirectory);
    if (kiroStats.isSymbolicLink()) throw new Error("Refusing symbolic link: .kiro");
    if (!kiroStats.isDirectory()) throw new Error("Project .kiro path is not a directory");
    canonicalKiro = await realpath(kiroDirectory);
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
  assertContained(canonicalRoot, canonicalKiro);

  const pending = [canonicalKiro];
  const files: { file: string; path: string }[] = [];
  while (pending.length > 0) {
    const directory = pending.pop();
    if (directory === undefined) break;
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const file = resolve(directory, entry.name);
      const stats = await lstat(file);
      const relative = posix.join(
        ".kiro",
        file
          .slice(canonicalKiro.length + 1)
          .split(sep)
          .join(posix.sep),
      );
      if (stats.isSymbolicLink()) throw new Error(`Refusing symbolic link: ${relative}`);
      if (stats.isDirectory()) pending.push(file);
      else if (stats.isFile() && isRecognizedAsset(relative)) files.push({ file, path: relative });
      if (files.length > MAX_FILES) throw new Error(`Repository exceeds ${MAX_FILES} recognized Kiro assets`);
    }
  }

  const assets: RepositoryAsset[] = [];
  let totalBytes = 0;
  for (const candidate of files.sort((left, right) => left.path.localeCompare(right.path))) {
    const asset = await readStableFile(canonicalRoot, candidate.file, candidate.path);
    totalBytes += asset.bytes.byteLength;
    if (totalBytes > MAX_TOTAL_BYTES) throw new Error("Repository Kiro assets exceed total byte limit");
    assets.push(asset);
  }
  return assets;
}
