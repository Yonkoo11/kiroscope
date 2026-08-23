# KiroScope Decisions

## Decision: one package with JSON Schema contracts

**Date:** 2026-08-23

**Context:** The product needs a CLI, library, deterministic evidence, and a static report, but no hosted service.

**Options considered:** npm workspaces with separate packages; one TypeScript package; a hosted API and web client.

**Chosen:** One strict ESM TypeScript package. JSON Schema 2020-12 is the runtime/public contract, with parity tests for TypeScript types.

**Rationale:** It minimizes dependency and release boundaries while keeping the CLI/library contract publishable. A hosted API would add state, cost, and attack surface outside the approved scope.

## Decision: fixtures isolate one compatibility rule each

**Date:** 2026-08-23

**Context:** The Phase 1 gate requires three planted incompatibilities across at least two Kiro surfaces and reproducible evidence.

**Options considered:** One fixture containing every failure; one clean fixture plus one planted repository; one clean fixture plus three single-condition planted repositories.

**Chosen:** One clean repository and three planted repositories, each with one named expected violation.

**Rationale:** Single-condition fixtures make false positives and rule attribution diagnosable. The full Phase 1 suite can also scan an aggregate fixture later without replacing these unit-like repositories.
