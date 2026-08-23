# KiroScope Requirements

## Scope

KiroScope checks committed project `.kiro/` configuration against versioned Kiro client-surface rules and exports replayable evidence. It never reads user-global Kiro configuration or presents unavailable platform execution as observed behavior.

## Functional requirements

### R1 — Repository boundary

WHEN a user supplies a repository root, THE SYSTEM SHALL inspect only recognized files beneath that root's project `.kiro/` directory.

IF a recognized path or traversed directory is a symbolic link, changes during reading, exceeds a byte/count limit, or resolves outside the root, THEN THE SYSTEM SHALL fail closed without returning its bytes.

### R2 — Capability graph

WHEN committed Kiro assets are read, THE SYSTEM SHALL normalize steering, skills, MCP settings, agents, hooks, and specs into deterministic project-scope graph nodes containing content hashes and parse state.

### R3 — Versioned evaluation

WHEN a target surface is selected, THE SYSTEM SHALL evaluate graph nodes using a schema-valid versioned catalog whose rules cite official Kiro documentation with retrieval metadata and content hashes.

WHEN a JSON asset is malformed, THE SYSTEM SHALL record `malformed` instead of crashing or silently omitting the asset.

### R4 — Evidence

WHEN evaluation completes, THE SYSTEM SHALL export a complete evidence bundle containing the graph, applied catalog, checks, source provenance, remediation, verdict hashes, and a bundle hash.

THE SYSTEM SHALL distinguish `authoritative-static`, `executed-local`, and `unprobed` evidence and SHALL NOT label static documentation facts as executed platform behavior.

### R5 — Offline replay

WHEN an evidence bundle is replayed, THE SYSTEM SHALL use no repository discovery, network access, or platform tool execution.

THE SYSTEM SHALL re-evaluate the bundled graph with the bundled catalog and reject a changed verdict even if its integrity hashes were recomputed.

### R6 — Fixture oracle

WHEN the four competition fixtures run, THE SYSTEM SHALL find exactly three planted violations across `web@2026.08` and `mobile@2026.08`, and the clean steering fixture SHALL produce no critical violation.

### R7 — Kiro build controls

WHEN Kiro assists with this project, steering SHALL prohibit global configuration reads and unsupported execution claims; the conformance hook SHALL request the real phase gate; the reviewer agent SHALL be read-only; and the documentation MCP SHALL expose only allowlisted official Kiro pages.

## Non-functional requirements

- Identical repository bytes, catalog, and targets SHALL produce identical evidence hashes.
- Phase 1 SHALL pass strict TypeScript, ESLint, schema compilation, tests, coverage thresholds, dependency audit, and the four immutable verification predicates.
- No Kiro, MCP, or repository-provided command text SHALL be executed by the scanner.
- Public and external actions remain governed by `plan.md` and are not authorized by these requirements.
