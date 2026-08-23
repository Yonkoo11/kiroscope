import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { EvidenceBundle, ReplayResult } from "../src/contracts/types.js";
import { replayEvidenceBundle } from "../src/replay/replay.js";
import { validateEvidence } from "../src/validation/evidence.js";

interface GeneratedCase {
  fixture: string;
  bundle: EvidenceBundle;
  replay: ReplayResult;
}

async function generatedCases(): Promise<GeneratedCase[]> {
  const source = await readFile(resolve("dist/report/data.js"), "utf8");
  const prefix = "window.KIROSCOPE_REPORT_DATA = ";
  expect(source.startsWith(prefix)).toBe(true);
  const payload: unknown = JSON.parse(source.slice(prefix.length).replace(/;\s*$/u, ""));
  expect(payload).toBeTypeOf("object");
  return (payload as { cases: GeneratedCase[] }).cases;
}

describe("generated report evidence", () => {
  it("preserves exactly three independently valid and identical fixture replays", async () => {
    const cases = await generatedCases();
    expect(cases).toHaveLength(3);
    expect(cases.flatMap(({ bundle }) => bundle.checks)).toHaveLength(3);
    for (const item of cases) {
      expect(validateEvidence(item.bundle).valid).toBe(true);
      expect(item.replay.status).toBe("identical");
      expect(replayEvidenceBundle(item.bundle)).toEqual(item.replay);
    }
  });

  it("ships every report asset and never injects evidence as HTML", async () => {
    const [html, css, app, logo] = await Promise.all([
      readFile(resolve("dist/report/index.html"), "utf8"),
      readFile(resolve("dist/report/styles.css"), "utf8"),
      readFile(resolve("dist/report/app.js"), "utf8"),
      readFile(resolve("dist/report/logo.svg"), "utf8"),
    ]);
    expect(html).toContain('id="report"');
    expect(html).toContain('id="empty-state"');
    expect(html).toContain('id="error-state"');
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(app).not.toContain("innerHTML");
    expect(app).toContain("textContent");
    expect(app).toContain("MAX_FILE_BYTES");
    expect(logo).toContain("#E8AD4A");
  });
});
