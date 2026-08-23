import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const output = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
  encoding: "utf8",
});
const files = output.split("\0").filter(Boolean);
const textExtensions = new Set(["", ".css", ".html", ".js", ".json", ".md", ".mjs", ".sh", ".svg", ".ts"]);
const forbiddenPaths = files.filter((file) => /(^|\/)\.env(?:\.|$)|\.(?:key|pem|p12|pfx)$/iu.test(file));
assert.deepEqual(forbiddenPaths, [], `Secret-bearing path entered public tree: ${forbiddenPaths.join(", ")}`);

const patterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/u,
  /\bAKIA[A-Z0-9]{16}\b/u,
  /\bgh[pousr]_[A-Za-z0-9]{24,}\b/u,
  /\bsk-[A-Za-z0-9]{20,}\b/u,
  /\b(?:api[_-]?key|password|secret|token)\s*[:=]\s*["'][^"'\s]{8,}["']/iu,
];
let scanned = 0;
for (const file of files) {
  if (!textExtensions.has(extname(file))) continue;
  const text = await readFile(file, "utf8");
  for (const pattern of patterns) assert.doesNotMatch(text, pattern, `Potential secret in ${file}`);
  scanned += 1;
}
process.stdout.write(`Scanned ${scanned} public text files and found no credential patterns.\n`);
