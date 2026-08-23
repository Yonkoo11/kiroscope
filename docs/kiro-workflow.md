# Kiro workflow

KiroScope uses committed Kiro assets as enforceable build inputs rather than presentation-only files.

| Asset                                    | Purpose                                                                           | Executable evidence                                |
| ---------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------- |
| `.kiro/specs/kiroscope/requirements.md`  | Defines repository, graph, evidence, replay, fixture, and Kiro-control invariants | Schema, fixture, boundary, and replay tests        |
| `.kiro/specs/kiroscope/design.md`        | Maps invariants to modules and trust boundaries                                   | Strict typecheck and module tests                  |
| `.kiro/specs/kiroscope/tasks.md`         | Tracks implementation against immutable phase gates                               | `check:kiro-depth`                                 |
| `.kiro/steering/evidence-policy.md`      | Prohibits global reads, arbitrary commands, and unsupported claims                | `test:kiro-workflow`                               |
| `.kiro/hooks/conformance-gate.kiro.hook` | Requests the actual repository phase gate                                         | Hook fixture execution                             |
| `.kiro/agents/compatibility-reviewer.md` | Explains evidence without mutating verdict facts                                  | Agent policy assertions                            |
| `.kiro/settings/mcp.json`                | Connects a bounded local official-doc server                                      | MCP initialize/list/call and oversized-input tests |

The MCP server in `scripts/kiro-docs-mcp.mjs` accepts newline-delimited JSON-RPC, caps requests at 64 KiB and responses at 256 KiB, rejects redirects, times out upstream reads, and exposes a fixed allowlist of official Kiro documentation. Source listing is auto-approved; network-backed source reads are not.

Run the complete local path:

```bash
npm run check:kiro-depth
npm run test:kiro-workflow
npm run test:provenance
```

These tests prove the committed asset structure and local MCP behavior. Separately, an authenticated Kiro CLI 2.19.1 session read the allowlisted Kiro assets and assessed their spec-to-ship coherence without write or command tools. [The non-sensitive execution record](../.kiro/evidence/kiro-execution.json) binds that review to artifact hashes and a passing Phase 1 gate; it does not claim that Kiro executed Web or Mobile clients.
