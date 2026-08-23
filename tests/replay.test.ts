import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { hashCanonical } from "../src/evidence/canonical.js";
import { replayEvidenceBundle } from "../src/replay/replay.js";
import { scanRepository } from "../src/scan.js";

describe("offline evidence replay", () => {
  it("recomputes every verdict and the bundle hash without repository access", async () => {
    const bundle = await scanRepository({
      root: resolve(import.meta.dirname, "../fixtures/mcp-on-web"),
      surfaces: ["web"],
    });
    const detached = structuredClone(bundle);
    const first = replayEvidenceBundle(detached);
    const second = replayEvidenceBundle(JSON.parse(JSON.stringify(detached)) as typeof detached);
    expect(first).toEqual(second);
    expect(first.status).toBe("identical");
    expect(first.exitClassification).toBe("incompatible");
  });

  it("detects a changed verdict even when integrity hashes are recomputed", async () => {
    const bundle = await scanRepository({
      root: resolve(import.meta.dirname, "../fixtures/mcp-on-web"),
      surfaces: ["web"],
    });
    const check = bundle.checks[0];
    expect(check).toBeDefined();
    if (check === undefined) throw new Error("Expected planted fixture verdict");
    check.state = "supported";
    const { verdictHash: oldVerdictHash, ...unhashedCheck } = check;
    expect(oldVerdictHash).toHaveLength(64);
    check.verdictHash = hashCanonical(unhashedCheck);
    const { bundleHash: oldBundleHash, ...unhashedBundle } = bundle;
    expect(oldBundleHash).toHaveLength(64);
    bundle.bundleHash = hashCanonical(unhashedBundle);
    const replay = replayEvidenceBundle(bundle);
    expect(replay.status).toBe("mismatch");
    expect(replay.exitClassification).toBe("invalid");
    expect(replay.differences).toContain("Compatibility evaluation mismatch");
  });
});
