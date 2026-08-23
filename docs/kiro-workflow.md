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

These tests prove the committed asset structure and local MCP behavior. They do not prove an authenticated Kiro client session, and KiroScope does not label them that way.
