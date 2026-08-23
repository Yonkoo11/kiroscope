import type { EvidenceClass, Surface } from "../contracts/types.js";

export interface ProbeAvailability {
  surface: Surface;
  evidenceClass: EvidenceClass;
  available: boolean;
}

/** Phase 1 performs no platform process execution and reports that boundary explicitly. */
export function staticProbeRegistry(surfaces: Surface[]): ProbeAvailability[] {
  return surfaces.map((surface) => ({ surface, evidenceClass: "unprobed", available: false }));
}
