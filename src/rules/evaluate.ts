import type { CapabilityGraph, EvidenceCheck, ParsedAsset, RuleCatalog, Surface } from "../contracts/types.js";
import { hashCanonical, sha256 } from "../evidence/canonical.js";

type UnhashedCheck = Omit<EvidenceCheck, "verdictHash">;

function finalizeCheck(check: UnhashedCheck): EvidenceCheck {
  return { ...check, verdictHash: hashCanonical(check) };
}

export function evaluateCompatibility(
  graph: CapabilityGraph,
  parsedAssets: ParsedAsset[],
  catalog: RuleCatalog,
  surfaces: Surface[],
): EvidenceCheck[] {
  const selected = new Set(surfaces);
  const malformed = new Set(parsedAssets.filter(({ malformed: value }) => value).map(({ path }) => path));
  const sourceIds = new Set(catalog.sources.map(({ id }) => id));
  const checks: EvidenceCheck[] = [];
  for (const node of graph.nodes) {
    for (const rule of catalog.rules.filter(({ assetKind }) => assetKind === node.kind)) {
      if (!sourceIds.has(rule.sourceId)) throw new Error(`Rule ${rule.id} references missing source ${rule.sourceId}`);
      const source = catalog.sources.find(({ id }) => id === rule.sourceId);
      if (source === undefined) throw new Error(`Rule ${rule.id} references missing source ${rule.sourceId}`);
      for (const target of rule.targets.filter(({ surface }) => selected.has(surface))) {
        const state = malformed.has(node.path) ? "malformed" : rule.outcome;
        const check: UnhashedCheck = {
          id: `check-${sha256(`${rule.id}:${target.clientVersion}:${node.path}`).slice(0, 16)}`,
          ruleId: rule.id,
          surface: target.surface,
          clientVersion: target.clientVersion,
          state,
          evidenceClass: "authoritative-static",
          critical: rule.critical,
          inputPaths: [node.path],
          source,
          remediation: rule.remediation,
        };
        checks.push(finalizeCheck(check));
      }
    }
  }
  return checks.sort((left, right) => left.id.localeCompare(right.id));
}
