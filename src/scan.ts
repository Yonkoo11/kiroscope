import type { EvidenceBundle, Surface } from "./contracts/types.js";
import { createEvidenceBundle } from "./evidence/export.js";
import { buildCapabilityGraph } from "./graph/capability-graph.js";
import { parseKiroAssets } from "./parser/kiro-parser.js";
import { readRepositoryAssets } from "./repository/safe-walk.js";
import { loadDefaultCatalog } from "./rules/catalog.js";
import { evaluateCompatibility } from "./rules/evaluate.js";

export interface ScanOptions {
  root: string;
  surfaces: Surface[];
}

export async function scanRepository({ root, surfaces }: ScanOptions): Promise<EvidenceBundle> {
  if (surfaces.length === 0) throw new Error("At least one target surface is required");
  const uniqueSurfaces = [...new Set(surfaces)].sort();
  const [assets, catalog] = await Promise.all([readRepositoryAssets(root), loadDefaultCatalog()]);
  const parsed = parseKiroAssets(assets);
  const graph = buildCapabilityGraph(parsed);
  const checks = evaluateCompatibility(graph, parsed, catalog, uniqueSurfaces);
  return createEvidenceBundle(graph, checks, catalog, uniqueSurfaces);
}
