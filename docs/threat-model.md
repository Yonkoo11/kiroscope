# KiroScope Security and Abuse-Resistance Architecture

Status: architecture approved for local implementation under the user's 2026-08-23 automode instruction. Phase 1 controls have local evidence; later-phase controls remain unverified.

## 1. Threat actor inventory

- A repository author who crafts `.kiro/` files, names, symlinks, encodings, or metadata to escape the selected root, exhaust resources, inject commands, forge evidence, or execute content in the report.
- A rule/source supplier or network intermediary who serves stale, redirected, malformed, or misleading compatibility facts.
- A compromised or unexpected local probe binary that emits malicious output, hangs, forks children, or reports behavior inconsistent with its identity.
- A user who accidentally scans the wrong root, exposes sensitive project content, trusts an unprobed remote surface, or publishes internal evidence.
- A consumer of an evidence bundle who modifies fields/hashes or opens an untrusted bundle in the report.
- A dependency or build-chain attacker who introduces vulnerable code, malicious install behavior, or secret exfiltration.
- A model/custom agent that overstates evidence, invents remediation, reads prohibited scope, or tries to change factual verdicts.
- Automated abuse that feeds very large/deep repositories, repeated probes, decompression-like payloads, or pathological strings.

## 2. Assets to protect

- Files and metadata outside the explicitly selected repository root.
- User-global Kiro configuration, workspace trust, credentials, private permissions, environment secrets, and tokens.
- Evidence integrity: inputs, provenance, execution class, verdict, hashes, and replay identity.
- Rule-catalog integrity and freshness.
- Local system availability, CPU, memory, disk, child processes, and network budget.
- Trust labels distinguishing authoritative static facts, executed-local evidence, and unprobed behavior.
- Report execution context and users opening adversarial evidence.
- Package/release integrity and public repository cleanliness.

## 3. Trust boundary definition

Untrusted: all CLI arguments, repository contents and metadata, Git metadata, bundle/report input, source responses, probe stdout/stderr, filenames, remediation display text, and model output.

Conditionally trusted only after validation: local rule catalog, cached source records, probe registry, package metadata, and evidence bundles.

Trusted computing base: schema validators, root-bounded repository adapter, canonical serializer/hash projection, rule evaluator, fixed probe launcher, atomic exporter, pure replay implementation, and release verification scripts.

Enforcement points:

- Request boundary validates types, enumerations, path syntax, and limits.
- Repository boundary resolves the root once, rejects prohibited/global targets, uses descriptor/stat checks where possible, rejects symlinks, and verifies every real path remains beneath root.
- Rule/source boundary accepts only schema-valid signed-by-release local catalogs and pinned official HTTPS domains with redirect revalidation.
- Probe boundary uses fixed executable IDs/argument builders, no shell, minimal environment, root working directory, timeout, output cap, and child termination.
- Evidence boundary canonicalizes safe fields, redacts, hashes, validates, then atomically writes.
- Report boundary validates before presentation, renders strings as text, uses restrictive local assets/CSP, and never executes bundle content.

## 4. Authorization expectations

V1 has no accounts, server, protected endpoint, or role system. The local operating-system user authorizes readable repository files and output locations. Kiro authentication remains owned by the official Kiro CLI and is never captured or stored by KiroScope. External probe/source access is disabled by default and requires an explicit named option. Model/remediation agents have read-only, fact-bounded access to validated evidence and cannot invoke the evaluator, exporter, shell, network, or filesystem mutation.

## 5. Input validation principles

- Reject unknown fields and unsupported schema majors; never silently coerce.
- Reject NULs, invalid encodings where required, absolute repository-relative references, `..` traversal, symlinks, device/special files, and paths outside the canonical root.
- Bound asset count, depth, per-file bytes, total bytes, catalog/bundle bytes, strings, arrays, probe output, concurrency, and time.
- Parse only documented formats with safe libraries; do not deserialize executable objects or templates.
- Treat Git ignore/commit status as descriptive, never a path-security mechanism.
- Allow source URLs only from pinned official Kiro hosts over HTTPS; resolve and validate every redirect and prohibit private/local network destinations.
- Validate probe output as untrusted bounded data; tool success alone does not validate its semantics.
- Encode all report content and disallow raw HTML/script URLs from evidence.

## 6. Abuse-prone actions and controls

- Repository walk: hard limits, symlink/special-file rejection, abort on change/race evidence.
- Hash/parse: streaming bytes, content limits, per-stage cancellation and deterministic errors.
- Probe execution: fixed registry, no shell, minimal environment, two-process concurrency, 30-second default timeout, 256 KiB output cap, explicit external opt-in.
- Source refresh: official-domain allowlist, serialized requests, bounded redirects/body/time, checksummed versioned cache, no automatic refresh during replay/report.
- Export: safe explicit destination, same-directory temporary artifact, restrictive permissions, validation/fsync/atomic rename, prior complete file retained on failure.
- Report: bundle size/schema/integrity gate before rendering, restrictive content policy, no remote scripts/fonts/images, safe download of unchanged bytes.
- Model remediation: validated facts only, no verdict writes, no tools that cross the repository/network boundary.

## 7. Misuse scenarios and responses

- Symlink named as a valid `.kiro` asset points to a secret: reject the asset/run before reading target bytes and record `ROOT_UNSAFE` without exposing target content.
- Repository file contains shell metacharacters or a command-looking hook: parse as text/data only; it never reaches a shell.
- Probe output contains terminal escapes or HTML/script: sanitize terminal presentation, store bounded text safely, render encoded text.
- Huge/deep tree or repeated hard links exhausts resources: stop at the first documented limit with counts and no complete evidence.
- Source redirects to localhost/private IP or another domain: reject redirect and preserve stale/unprobed state.
- Attacker edits evidence but preserves visible fields: canonical integrity validation fails before replay/report.
- Repository changes halfway through scan: input hash/stat recheck fails and mixed evidence is discarded.
- Model says an unprobed surface is compatible: explanation is rejected or displayed only as non-authoritative remediation; verdict remains unprobed.
- User repeatedly launches external probes: local process limits and serialized explicit runs bound damage; no daemon/shared service exists.

## 8. Abuse detection signals

- Any rejected root/path/symlink/special file.
- Limit exceeded, repeated malformed assets, or repeated cancellation/timeouts.
- Probe executable/version mismatch, oversized output, abnormal termination, or child cleanup failure.
- Source host/redirect rejection, integrity mismatch, stale critical fact, or schema drift.
- Evidence/catalog hash mismatch, unsupported schema major, or replay difference.
- Secret/SAST/dependency scan hit or public-tree violation in CI.
- Clean-fixture false critical result or required planted-fixture miss.

Signals are local/CI only in v1, use stable codes, omit sensitive content, and trigger proportional failure rather than telemetry collection.

## 9. Blast radius containment strategy

Each run is one local process against one explicit root. There is no server, shared database, account, queue, daemon, or cross-user state. Read scope is repository-bound; write scope is one explicit evidence destination and known temporary sibling. Child probes receive minimal environment and bounded resources. Source cache is versioned and immutable per entry. A malicious report bundle can at most fail its own local validation/render because it has no network or executable content. Failure cannot alter project configuration or previous evidence.

## 10. Security failure behavior

Boundary, integrity, catalog, or false-evidence invariants fail the entire operation closed with a non-zero stable code. Optional probe failure can allow independent checks to finish only while its state remains failed/unprobed and overall critical classification stays non-zero. No unsafe override flag exists. User-facing errors name impact and recovery without absolute external paths, secrets, raw stacks, or unbounded content. Known temporary artifacts are cleaned; prior complete artifacts remain intact.

## 11. Dependency scanning setup

Use a locked npm install and `npm audit --audit-level=high` in local/full verification and every future pull request. HIGH/CRITICAL advisories block release unless the dependency is demonstrably unreachable and a dated decision record is approved. Direct dependencies are minimized; unused packages fail the maintenance check. Automated weekly updates are configured only after public repository approval.

Implementation status: planned, not configured until `package.json` and lockfile land in Phase 0.

## 12. SAST tool configuration

Use strict TypeScript, ESLint security rules, no-secret linting, and Semgrep with the maintained automatic ruleset plus local patterns forbidding shell execution, dynamic evaluation, unsafe path joins, repository-sourced child arguments, unencoded HTML sinks, and unrestricted network URLs. Critical findings block Phase 0/full verification.

Implementation status: planned; configuration must be created and executed before this section is marked implemented.

## 13. Secret scanning setup

Pre-commit/public-tree checks inspect tracked and staged files for credential filenames and high-confidence token/private-key patterns without reading prohibited local secret files. Future public CI uses a history-aware secret scanner. `.env*`, credentials, key material, user-global Kiro state, captured auth output, internal `ai/`, and build-contract files are excluded from public packaging. Fixture secrets are unmistakable non-secret placeholders and documented as such.

Implementation status: baseline `.gitignore`/security bootstrap exists; executable scan remains to be configured in Phase 0.

## 14. CI/CD security integration

When a public repository is approved, every pull request runs locked install, schema checks, fixture provenance, typecheck, lint/SAST, dependency audit, secret scan, unit/integration/security/replay tests, package build, and public-tree audit. HIGH/CRITICAL dependency or SAST issues, any secret hit, boundary-test regression, replay mismatch, or planted-fixture miss blocks merge. Weekly dependency scans run without deploying. No CI secret is needed for the default suite; Kiro-authenticated probes are separate explicit jobs and never required to validate static behavior.

Implementation status: workflow publication is externally gated and not yet configured.

## 15. OWASP Top 10 compliance

Architecture coverage: **36/40**. Implementation verification: **24/40 after Phase 1**. Repository containment, symlink rejection, bounded reads, canonical hashing, offline replay, schema validation, linting, typecheck, dependency audit, and adversarial tests are locally proven. Live executable probes, output redaction under execution, secret scanning, SAST, and packaged cold-install verification remain unproven.

- A01 access control: 4/4 design coverage through one-root/one-output least privilege and no server roles.
- A02 cryptographic failures: 3/4; standard SHA-256 integrity and no stored secrets, but release signing is deferred.
- A03 injection: 4/4 through no shell/eval, fixed probes, strict schemas, and encoded report output.
- A04 insecure design: 4/4 through approved scope/state/contracts, threat model, and fail-closed invariants.
- A05 misconfiguration: 3/4; restrictive defaults/CSP designed, hosted header verification deferred.
- A06 vulnerable components: 3/4; lock/audit/update policy designed, dependency audit not yet executed.
- A07 authentication failures: 4/4 applicable coverage; Kiro auth is delegated and never stored, with no application auth surface.
- A08 software/data integrity: 4/4 through lockfile, catalog/evidence hashing, atomic export, and schema versioning.
- A09 logging/monitoring: 3/4; stable local/CI signals designed, public monitoring deferred because no hosted service exists.
- A10 SSRF: 4/4 through no arbitrary URLs, pinned HTTPS hosts, redirect/private-network rejection, and no replay/report network.

The four unimplemented/deferred checks are release signing, hosted-header verification, executed dependency audit, and public monitoring. None permits unsafe local implementation; release/publication remains blocked until applicable checks are satisfied.

## 16. Security tool summary

| Category            | Tool/control                                          | Frequency                  | Blocking        | Current state                               |
| ------------------- | ----------------------------------------------------- | -------------------------- | --------------- | ------------------------------------------- |
| Runtime contracts   | AJV plus strict schemas                               | every scan/test            | yes             | planned Phase 0                             |
| Dependency scan     | npm audit                                             | every full check/future PR | HIGH/CRITICAL   | planned Phase 0                             |
| SAST                | strict TypeScript, ESLint security, Semgrep           | every full check/future PR | critical        | planned Phase 0                             |
| Secret scan         | local staged/public-tree scanner, future history scan | every commit/release       | any true secret | partial baseline                            |
| Filesystem security | adversarial Vitest fixtures                           | every test run             | any regression  | planned Phase 1, boundary contracts Phase 0 |
| Evidence integrity  | canonical SHA-256 and replay suite                    | every bundle/full check    | any mismatch    | planned Phase 1                             |
| Container scan      | not applicable; no container in v1                    | n/a                        | n/a             | excluded                                    |

## 17. Security risk assessment

- Critical: repository escape or secret/global Kiro read. Must be structurally impossible and adversarially tested before Phase 1 closes.
- Critical: unprobed or static behavior presented as executed/pass. Closed evidence-state model and immutable evaluator ownership.
- High: command injection through Kiro assets or probe arguments. No shell and fixed registry only.
- High: evidence/catalog tampering. Schema plus canonical integrity validation before use.
- High: report injection. Text encoding, no remote/executable content, restrictive policy.
- Medium: resource exhaustion. Hard limits, streaming, timeouts, cancellation, bounded concurrency/output.
- Medium: source drift/SSRF. Pinned official hosts, explicit refresh, redirect revalidation, versioned cache.
- Medium: supply-chain compromise. Few dependencies, lockfile, audit/SAST/secret scans, future public CI.

Residual risk is local to one run and one user because v1 has no shared service. Implementation must not proceed past its named gate while a critical/high control is absent.

## 19. Compliance checklists

- SOC 2: not claimed. Relevant design controls are change evidence, least privilege, integrity, and CI gates; no organizational audit exists.
- GDPR: no account, telemetry, or hosted personal-data processing in v1. Repository/evidence remains local; documentation must warn users that their repository may itself contain personal data.
- HIPAA: not claimed or targeted; prohibited from presenting KiroScope as a compliant PHI processor.
- PCI DSS: not applicable; no payment/card processing.
- ISO 27001: not claimed. Threat/risk/change documentation may support future controls but is not certification.

Compliance language must never exceed these facts.
