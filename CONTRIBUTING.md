# Contributing to KiroScope

KiroScope treats compatibility claims as a versioned evidence contract. Changes to rules, schemas, fixtures, or replay behavior need executable proof.

## Local setup

```bash
npm ci
npm run build
npm run check
```

Node.js 22 or newer is required.

## Change requirements

- Keep repository access beneath the explicit scan root; never add user-global Kiro reads.
- Never execute command text supplied by a scanned repository.
- Add official Kiro provenance when adding or changing a compatibility rule.
- Add or update a synthetic fixture when changing expected compatibility behavior.
- Preserve deterministic evidence and offline semantic replay.
- Record unavailable execution as `unprobed` or `indeterminate`, not supported.
- Do not commit credentials, environment files, private keys, tokens, or private test data.

## Pull requests

Explain the behavior being changed, its evidence source, the tests added, and any compatibility/catalog version impact. Run:

```bash
npm run check
./verify.sh phase-1
./verify.sh phase-3
./verify.sh phase-4
```

Keep unrelated formatting and refactors out of the same change.

## Reporting security issues

Follow [SECURITY.md](SECURITY.md). Do not open a public issue for a vulnerability that could expose credentials, escape the repository boundary, or forge evidence.
