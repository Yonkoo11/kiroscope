export type Surface = "ide" | "cli" | "web" | "mobile";
export type AssetKind = "steering" | "skill" | "mcp" | "agent" | "hook" | "spec";
export type Outcome =
  "supported" | "unsupported" | "scope-shadowed" | "stale-source" | "malformed" | "unprobed" | "indeterminate";
export type EvidenceClass = "authoritative-static" | "executed-local" | "unprobed";

export interface RepositoryAsset {
  path: string;
  bytes: Uint8Array;
  contentHash: string;
}

export interface ParsedAsset extends RepositoryAsset {
  kind: AssetKind;
  malformed: boolean;
}

export interface CapabilityNode {
  id: string;
  kind: AssetKind;
  scope: "project";
  path: string;
  contentHash: string;
  malformed: boolean;
}

export interface CapabilityGraph {
  schemaVersion: "1.0.0";
  nodes: CapabilityNode[];
  edges: { from: string; to: string; type: "depends-on" | "includes" | "configures" | "shadows" }[];
}

export interface CatalogSource {
  id: string;
  url: string;
  retrievedAt: string;
  sourceVersion: string;
  contentHash: string;
}

export interface CompatibilityRule {
  id: string;
  assetKind: AssetKind;
  targets: { surface: Surface; clientVersion: string }[];
  outcome: Outcome;
  critical: boolean;
  sourceId: string;
  remediation: string;
}

export interface RuleCatalog {
  schemaVersion: "1.0.0";
  catalogVersion: string;
  sources: CatalogSource[];
  rules: CompatibilityRule[];
}

export interface EvidenceCheck {
  id: string;
  ruleId: string;
  surface: Surface;
  clientVersion: string;
  state: Outcome;
  evidenceClass: EvidenceClass;
  critical: boolean;
  inputPaths: string[];
  source: CatalogSource;
  remediation: string;
  verdictHash: string;
}

export interface EvidenceBundle {
  schemaVersion: "1.0.0";
  complete: true;
  run: {
    id: string;
    catalogVersion: string;
    surfaces: Surface[];
    toolVersion: string;
  };
  graph: CapabilityGraph;
  catalog: RuleCatalog;
  checks: EvidenceCheck[];
  bundleHash: string;
}

export interface ReplayResult {
  schemaVersion: "1.0.0";
  status: "identical" | "mismatch";
  originalHash: string;
  recomputedHash: string;
  differences: string[];
  exitClassification: "compatible" | "incompatible" | "indeterminate" | "invalid";
}

export interface FixtureViolation {
  ruleId: string;
  surface: Surface;
  clientVersion: string;
  state: Exclude<Outcome, "supported">;
  assetPath: string;
}

export interface FixtureManifest {
  schemaVersion: "1.0.0";
  fixtures: {
    id: string;
    path: string;
    license: "CC0-1.0";
    origin: string;
    synthetic: true;
    expectedViolations: FixtureViolation[];
  }[];
}
