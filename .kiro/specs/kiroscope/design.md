# KiroScope Design

## Architecture

```text
contracts <- repository/parser <- graph <- rules <- evidence/replay <- scan <- CLI/report
```

Dependencies point inward. `repository` is the only module that reads target repositories. `replay` consumes only a complete bundle and reuses the pure evaluator. Kiro workflow files affect development checks but cannot change runtime verdict facts.

## Data flow

1. `readRepositoryAssets(root)` resolves the explicit root, walks only `.kiro/`, rejects links, enforces limits, and hashes stable bytes.
2. `parseKiroAssets` identifies the asset kind and records malformed JSON.
3. `buildCapabilityGraph` creates stable IDs from kind and path.
4. `loadDefaultCatalog` validates versioned rules against JSON Schema.
5. `evaluateCompatibility` joins nodes, selected versioned clients, rules, and provenance.
6. `createEvidenceBundle` embeds graph, catalog, checks, and canonical hashes.
7. `replayEvidenceBundle` re-evaluates checks offline and compares semantic output and integrity hashes.

## Trust boundaries

- Repository content is untrusted bytes. It never becomes a shell command or HTML.
- The local rule catalog is trusted only after schema validation and source-reference checks.
- MCP input is untrusted JSON-RPC. The documentation server maps an enum identifier to a fixed `https://kiro.dev/docs/` URL; callers cannot supply a URL.
- Kiro reviewer output is explanatory only. It cannot mutate evidence, rules, source hashes, or expected fixture results.

## Kiro-native workflow

- Spec: this requirements/design/tasks set is the durable product contract.
- Steering: `evidence-policy.md` applies the truth and boundary rules to every Kiro session.
- Hook: `conformance-gate.kiro.hook` asks Kiro to run the unchanged local gate after core evidence files change.
- Agent: `compatibility-reviewer.md` has read-only tools and may explain remediation only.
- MCP: `kiro-docs` exposes allowlisted official reference pages without secrets or auto-approved network reads.

## Verification mapping

| Requirement | Evidence                                                                      |
| ----------- | ----------------------------------------------------------------------------- |
| R1          | `tests/filesystem-boundary.test.ts`, `scripts/test-security.ts`               |
| R2-R4       | fixture integration tests and JSON Schema contract test                       |
| R5          | semantic tamper regression in `tests/replay.test.ts`                          |
| R6          | `./verify.sh phase-1`                                                         |
| R7          | Phase 2 depth/workflow/provenance checks plus genuine Kiro execution evidence |
