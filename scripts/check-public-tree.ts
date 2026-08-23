import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const output = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
  encoding: "utf8",
});
const files = output.split("\0").filter(Boolean);
const forbidden = ["Goal.md", "prompt.md", "plan.md", "CLAUDE.md", "ai/", ".ralph/"];
for (const file of files) {
  assert.ok(
    !forbidden.some((entry) => file === entry || file.startsWith(entry)),
    `Internal file entered public tree: ${file}`,
  );
  assert.ok(!/(^|\/)\.env(?:\.|$)/u.test(file), `Environment file entered public tree: ${file}`);
}

const required = [
  "README.md",
  "LICENSE",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "package-lock.json",
  ".kiro/specs/kiroscope/requirements.md",
  ".kiro/steering/evidence-policy.md",
  ".kiro/hooks/conformance-gate.kiro.hook",
  ".kiro/agents/compatibility-reviewer.md",
  ".kiro/settings/mcp.json",
  "fixtures/manifest.json",
  "docs/screenshots/report-desktop.png",
];
for (const file of required) assert.ok(files.includes(file), `Public tree is missing ${file}`);
const license = await readFile(resolve("LICENSE"), "utf8");
assert.match(license, /Apache License\s+Version 2\.0/iu);
process.stdout.write(
  `Public tree contains ${files.length} files, all required deliverables, and no internal build controls.\n`,
);
