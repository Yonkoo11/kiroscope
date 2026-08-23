import { readFile } from "node:fs/promises";

const content = await readFile(new URL("../docs/threat-model.md", import.meta.url), "utf8");
const required = [
  "## 1. Threat actor inventory",
  "## 2. Assets to protect",
  "## 3. Trust boundary definition",
  "## 5. Input validation principles",
  "## 7. Misuse scenarios and responses",
  "## 9. Blast radius containment strategy",
  "## 10. Security failure behavior",
  "## 15. OWASP Top 10 compliance",
  "Implementation verification: **24/40 after Phase 1**",
  "remain unproven",
];

for (const heading of required) {
  if (!content.includes(heading)) throw new Error(`Threat model is missing required content: ${heading}`);
}
if (content.length < 8_000) throw new Error("Threat model is too small to cover the approved security contract");
console.log(`Threat model contains ${required.length} required controls.`);
