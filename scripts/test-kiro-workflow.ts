import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const requests = [
  {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "kiroscope-test", version: "0.1.0" },
    },
  },
  { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
  { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_kiro_sources", arguments: {} } },
];
const input = `${requests.map((request) => JSON.stringify(request)).join("\n")}\n`;
const result = spawnSync(process.execPath, ["scripts/kiro-docs-mcp.mjs"], { input, encoding: "utf8" });
assert.equal(result.status, 0, result.stderr);
const responses = result.stdout
  .trim()
  .split("\n")
  .map(
    (line) => JSON.parse(line) as { id: number; result?: { tools?: { name: string }[]; content?: { text: string }[] } },
  );
assert.deepEqual(
  responses.map(({ id }) => id),
  [1, 2, 3],
);
assert.deepEqual(
  responses[1]?.result?.tools?.map(({ name }) => name),
  ["list_kiro_sources", "read_kiro_source"],
);
const listed = JSON.parse(responses[2]?.result?.content?.[0]?.text ?? "null") as Record<string, string>;
assert.deepEqual(Object.keys(listed), ["configuration", "customAgents", "mcp"]);
for (const url of Object.values(listed)) assert.match(url, /^https:\/\/kiro\.dev\/docs\//u);
const oversized = spawnSync(process.execPath, ["scripts/kiro-docs-mcp.mjs"], {
  input: `${"x".repeat(70_000)}\n`,
  encoding: "utf8",
});
assert.equal(oversized.status, 0, oversized.stderr);
const limitResponse = JSON.parse(oversized.stdout) as { error?: { code?: number; message?: string } };
assert.equal(limitResponse.error?.code, -32600);
assert.match(limitResponse.error.message ?? "", /byte limit/u);
console.log("Executed the local Kiro documentation MCP handshake and allowlist tool.");
