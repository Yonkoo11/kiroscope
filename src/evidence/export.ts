import type { CapabilityGraph, EvidenceBundle, EvidenceCheck, RuleCatalog, Surface } from "../contracts/types.js";
import { hashCanonical } from "./canonical.js";

function deterministicUuid(seed: string): string {
  const hex = seed.slice(0, 32).split("");
  hex[12] = "4";
  hex[16] = "8";
  return `${hex.slice(0, 8).join("")}-${hex.slice(8, 12).join("")}-${hex.slice(12, 16).join("")}-${hex.slice(16, 20).join("")}-${hex.slice(20, 32).join("")}`;
}

export function createEvidenceBundle(
  graph: CapabilityGraph,
  checks: EvidenceCheck[],
  catalog: RuleCatalog,
  surfaces: Surface[],
): EvidenceBundle {
  const content = {
    schemaVersion: "1.0.0" as const,
    complete: true as const,
    run: {
      id: deterministicUuid(hashCanonical({ graph, catalogVersion: catalog.catalogVersion, surfaces })),
      catalogVersion: catalog.catalogVersion,
      surfaces: [...surfaces].sort(),
      toolVersion: "0.1.0",
    },
    graph,
    catalog,
    checks,
  };
  return { ...content, bundleHash: hashCanonical(content) };
}
