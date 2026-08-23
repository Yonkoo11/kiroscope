import type { CapabilityGraph, ParsedAsset } from "../contracts/types.js";
import { sha256 } from "../evidence/canonical.js";

export function buildCapabilityGraph(assets: ParsedAsset[]): CapabilityGraph {
  return {
    schemaVersion: "1.0.0",
    nodes: assets
      .map(({ kind, path, contentHash, malformed }) => ({
        id: `asset-${sha256(`${kind}:${path}`).slice(0, 16)}`,
        kind,
        scope: "project" as const,
        path,
        contentHash,
        malformed,
      }))
      .sort((left, right) => left.path.localeCompare(right.path)),
    edges: [],
  };
}
