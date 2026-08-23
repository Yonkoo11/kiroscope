import type { EvidenceBundle, ReplayResult } from "../contracts/types.js";
import { hashCanonical } from "../evidence/canonical.js";
import { evaluateCompatibility } from "../rules/evaluate.js";

export function replayEvidenceBundle(bundle: EvidenceBundle): ReplayResult {
  const differences: string[] = [];
  const recomputedChecks = evaluateCompatibility(bundle.graph, bundle.catalog, bundle.run.surfaces);
  for (const check of bundle.checks) {
    const { verdictHash, ...unhashed } = check;
    if (hashCanonical(unhashed) !== verdictHash) differences.push(`Verdict hash mismatch: ${check.id}`);
  }
  if (hashCanonical(recomputedChecks) !== hashCanonical(bundle.checks)) {
    differences.push("Compatibility evaluation mismatch");
  }
  const { bundleHash, ...content } = bundle;
  const recomputedHash = hashCanonical(content);
  if (recomputedHash !== bundleHash) differences.push("Bundle hash mismatch");
  const invalid = differences.length > 0;
  const incompatible = bundle.checks.some(({ critical, state }) => critical && state !== "supported");
  const indeterminate = bundle.checks.some(({ state }) => state === "indeterminate" || state === "unprobed");
  return {
    schemaVersion: "1.0.0",
    status: invalid ? "mismatch" : "identical",
    originalHash: bundleHash,
    recomputedHash,
    differences,
    exitClassification: invalid
      ? "invalid"
      : incompatible
        ? "incompatible"
        : indeterminate
          ? "indeterminate"
          : "compatible",
  };
}
