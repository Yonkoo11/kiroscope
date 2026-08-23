import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const readmePath = resolve("README.md");
const readme = await readFile(readmePath, "utf8");
const required = [
  "# KiroScope",
  "## Judge quick start",
  "## CLI contract",
  "## Meaningful Kiro use",
  "## Verification",
  "## Security boundaries",
  "## Technology",
  "Current limitation:",
];
for (const value of required) assert.ok(readme.includes(value), `README is missing: ${value}`);
assert.doesNotMatch(readme, /\b(?:TODO|TBD|COMING SOON)\b/iu);

const links = [...readme.matchAll(/!?(?:\[[^\]]*\])\(([^)]+)\)/gu)].flatMap((match) =>
  match[1] === undefined ? [] : [match[1]],
);
for (const link of links) {
  if (link.startsWith("http://") || link.startsWith("https://") || link.startsWith("#")) continue;
  assert.doesNotMatch(link, /[<>]/u, `README link is still a placeholder: ${link}`);
  await access(resolve(dirname(readmePath), link));
}

process.stdout.write(`README contains ${required.length} required judge sections and ${links.length} valid links.\n`);
