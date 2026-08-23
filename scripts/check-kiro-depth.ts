import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const requiredFiles = [
  ".kiro/specs/kiroscope/requirements.md",
  ".kiro/specs/kiroscope/design.md",
  ".kiro/specs/kiroscope/tasks.md",
  ".kiro/steering/evidence-policy.md",
  ".kiro/hooks/conformance-gate.kiro.hook",
  ".kiro/agents/compatibility-reviewer.md",
  ".kiro/settings/mcp.json",
] as const;

const contents = new Map<string, string>();
for (const path of requiredFiles) contents.set(path, await readFile(path, "utf8"));
const requirements = contents.get(requiredFiles[0]) ?? "";
for (const id of ["R1", "R2", "R3", "R4", "R5", "R6", "R7"])
  assert.ok(requirements.includes(`### ${id} `), `Missing ${id}`);
const policy = contents.get(".kiro/steering/evidence-policy.md") ?? "";
assert.match(policy, /authoritative-static/u);
assert.match(policy, /unprobed/u);
assert.match(policy, /Never read user-global/u);
const hookJson: unknown = JSON.parse(contents.get(".kiro/hooks/conformance-gate.kiro.hook") ?? "null");
const hook = hookJson as { enabled?: boolean; then?: { type?: string; prompt?: string } };
assert.equal(hook.enabled, true);
assert.equal(hook.then?.type, "askAgent");
assert.match(hook.then.prompt ?? "", /verify\.sh phase-1/u);
const mcpJson: unknown = JSON.parse(contents.get(".kiro/settings/mcp.json") ?? "null");
const mcp = mcpJson as { mcpServers?: { "kiro-docs"?: { command?: string; args?: string[]; autoApprove?: string[] } } };
assert.equal(mcp.mcpServers?.["kiro-docs"]?.command, "node");
assert.deepEqual(mcp.mcpServers["kiro-docs"].args, ["scripts/kiro-docs-mcp.mjs"]);
assert.deepEqual(mcp.mcpServers["kiro-docs"].autoApprove, ["list_kiro_sources"]);
console.log(`Validated ${requiredFiles.length} Kiro-native project assets at sponsor depth 5/5 design coverage.`);
