<p align="center">
  <img src="public/logo.svg" width="56" height="56" alt="KiroScope" />
</p>

# KiroScope

**Prove whether committed Kiro capabilities survive across versioned clients—with evidence that replays offline.**

KiroScope scans a repository’s project-scoped `.kiro/` assets, builds a deterministic capability graph, applies a versioned catalog of official Kiro surface rules, and exports a self-contained evidence bundle. It never reads user-global Kiro configuration and never presents static documentation as executed Web or Mobile behavior.

![KiroScope evidence report showing two unsupported Web capabilities](docs/screenshots/report-desktop.png)

## Why this exists

A hook, custom agent, or MCP configuration can work in one Kiro client and be unavailable in another. That gap is easy to miss during a handoff because the same committed project directory travels between surfaces.

KiroScope turns the handoff into a contract:

1. inventory committed `.kiro/` inputs;
2. bind each input to a versioned official rule;
3. classify the target surface without inventing platform execution;
4. export the graph, catalog, sources, remediation, and hashes;
5. re-evaluate the bundle offline and reject semantic tampering.

The included fixture suite plants exactly three incompatibilities across `web@2026.08` and `mobile@2026.08`.

## Judge quick start

Requirements: Node.js 22 or newer. No account, API key, test credential, or paid service is required.

```bash
npm ci
npm run build
```

Scan the planted Web hook fixture:

```bash
node dist/cli/index.js scan fixtures/hook-on-web --surface web --output evidence.json
```

Exit code `2` is expected: the fixture is intentionally incompatible. Replay the exported evidence without repository discovery or network access:

```bash
node dist/cli/index.js replay evidence.json
```

Replay also exits `2` because it reproduces the incompatible classification. A successful semantic replay reports `"status":"identical"`.

Open `dist/report/index.html` directly in a browser. The bundled report is generated during `npm run build` from three independent fixture bundles and three real offline replay results. Use **Open bundle** to inspect your own KiroScope JSON locally; the browser labels uploaded evidence as not replayed until the CLI replays it.

## CLI contract

```text
kiroscope scan <root> [--surface web|mobile|ide|cli]... [--output evidence.json] [--json]
kiroscope replay <evidence.json> [--json]
```

| Exit | Meaning                                        |
| ---: | ---------------------------------------------- |
|  `0` | Compatible scan or identical compatible replay |
|  `2` | Incompatible critical check                    |
|  `3` | Indeterminate or unprobed check                |
| `64` | Invalid input or evidence bundle               |
| `70` | Bounded internal/operational failure           |

The package also exports `scan`, `replay`, and `validateEvidence` as an ESM library API.

## Evidence, not a score

Every check records the committed input path, surface and client version, evidence class, official source metadata, remediation, and verdict hash. The exported bundle also contains the normalized capability graph and exact rule catalog used for evaluation.

Offline replay does more than compare hashes. It re-runs compatibility evaluation from the bundled graph and catalog, so changing a verdict and recomputing its integrity hashes still produces a semantic mismatch.

Evidence classes are intentionally distinct:

- `authoritative-static`: supported by a versioned official source;
- `executed-local`: observed by an allowlisted local probe;
- `unprobed`: execution was unavailable and is not presented as a pass.

## Meaningful Kiro use

Kiro is both the subject of the product and the project workflow:

- [requirements, design, and tasks](.kiro/specs/kiroscope/) define the evidence and replay invariants;
- [evidence steering](.kiro/steering/evidence-policy.md) forbids global configuration reads and false execution claims;
- the [conformance hook](.kiro/hooks/conformance-gate.kiro.hook) requests real phase gates rather than simulated completion;
- the [compatibility reviewer](.kiro/agents/compatibility-reviewer.md) can explain evidence but cannot override evaluator facts;
- the [least-privilege MCP configuration](.kiro/settings/mcp.json) exposes only allowlisted official Kiro documentation through a bounded local server.

`npm run test:kiro-workflow` executes the local steering/hook/agent/MCP acceptance path. `npm run check:kiro-depth` and `npm run test:provenance` verify the committed Kiro surface area and official rule sources.

Current limitation: an authenticated Kiro CLI 2.19.1 session performed a read-only review of the committed spec, steering, hook, reviewer, and MCP configuration; it did not execute Web or Mobile clients. The non-sensitive execution record in [`.kiro/evidence/kiro-execution.json`](.kiro/evidence/kiro-execution.json) binds that run to the reviewed artifact hashes and a passing Phase 1 gate without containing account data.

See [the Kiro workflow walkthrough](docs/kiro-workflow.md) for the asset-to-test map.

## Verification

```bash
npm run check
./verify.sh phase-1
./verify.sh phase-2
./verify.sh phase-3
./verify.sh phase-4
```

Current local evidence:

- 31 tests across 10 files;
- coverage: 88.30% statements, 77.16% branches, 93.47% functions, 95.04% lines;
- Phase 1: 4/4 predicates;
- Phase 2: 5/5 predicates;
- Phase 3: 4/4 predicates;
- Phase 4: 3/3 predicates;
- Semgrep: 230 applicable rules, 0 findings;
- dependency audit: 0 known vulnerabilities.

## Demo video source

The reproducible Remotion project lives in [`video/`](video/). It builds a 123.562-second 1920×1080 narrated demo and a silent 10-second 1080×1920 social cut from the real report screenshot, actual CLI output, committed Kiro assets, and the selected V2 logo. [`video/RENDER-MANIFEST.json`](video/RENDER-MANIFEST.json) records the locally verified output metadata and hashes; the rendered MP4 files remain local until upload is explicitly approved.

The installed Chrome and Firefox headless binaries crashed in this build environment. The report was visually inspected with isolated Playwright WebKit at 1440×1100 and 390×844; Chrome-specific pixel validation is not claimed.

## Security boundaries

- Only files beneath the explicit repository root are considered.
- Symlinks, containment changes, oversized files, and walker races fail closed.
- Repository-provided command text is never executed.
- Evidence file reads and report uploads are size-bounded.
- Browser rendering uses `textContent`, restricts official links to `https://kiro.dev/docs/`, and ships a restrictive Content Security Policy.
- No `.env`, credentials, private keys, tokens, user-global Kiro state, or shell configuration is required or read.

See [SECURITY.md](SECURITY.md) and the [threat model](docs/threat-model.md).

## Project map

```text
.kiro/       Kiro specs, steering, hook, agent, and MCP configuration
fixtures/    synthetic CC0 fixtures and planted compatibility oracle
rules/       versioned Kiro surface catalog with official provenance
schemas/     portable JSON contracts
src/         scanner, graph, evaluator, evidence, replay, CLI, and validation
report/      dependency-free evidence viewer source
tests/       unit, integration, boundary, CLI, report, and accessibility tests
```

## Technology

TypeScript 6, Node.js 22 ESM, AJV 2020-12, Vitest, vanilla HTML/CSS/JavaScript, JSON Schema, ESLint, Semgrep, and Kiro project tooling.

## Scope

KiroScope currently proves versioned project-configuration compatibility from committed inputs and official static rules. It does not execute Kiro Web or Mobile from CI, inspect user-global configuration, rewrite projects, make legal conclusions, or replace a real client execution probe with model opinion.

## Contributing and license

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [Apache License 2.0](LICENSE).
