import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

interface KiroExecutionEvidence {
  schemaVersion: "1.0.0";
  tool: "kiro-cli";
  authenticated: true;
  executedAt: string;
  spec: ".kiro/specs/kiroscope";
  phaseOnePassed: true;
  artifactHashes: Record<string, string>;
}

const path = ".kiro/evidence/kiro-execution.json";
const json: unknown = JSON.parse(await readFile(path, "utf8"));
const evidence = json as KiroExecutionEvidence;
assert.equal(evidence.schemaVersion, "1.0.0");
assert.equal(evidence.tool, "kiro-cli");
assert.equal(evidence.authenticated, true);
assert.equal(evidence.spec, ".kiro/specs/kiroscope");
assert.equal(evidence.phaseOnePassed, true);
assert.ok(Number.isFinite(Date.parse(evidence.executedAt)));
assert.ok(Object.keys(evidence.artifactHashes).length >= 3);
const repositoryRoot = await realpath(resolve("."));
for (const [artifact, hash] of Object.entries(evidence.artifactHashes)) {
  assert.match(hash, /^[a-f0-9]{64}$/u);
  const artifactPath = await realpath(resolve(repositoryRoot, artifact));
  const repositoryRelativePath = relative(repositoryRoot, artifactPath);
  assert.ok(
    repositoryRelativePath !== "" && !repositoryRelativePath.startsWith("..") && !isAbsolute(repositoryRelativePath),
    `Execution evidence artifact escapes the repository: ${artifact}`,
  );
  const actualHash = createHash("sha256")
    .update(await readFile(artifactPath))
    .digest("hex");
  assert.equal(actualHash, hash, `Execution evidence hash mismatch: ${artifact}`);
}
console.log("Validated non-sensitive authenticated Kiro execution evidence.");
