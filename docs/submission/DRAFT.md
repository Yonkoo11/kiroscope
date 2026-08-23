# Ready, Spec, Ship submission draft

## Project name

KiroScope

## One-line description

Prove committed Kiro capabilities survive across clients—with evidence that replays offline.

## Long description

Teams can commit a working Kiro hook, custom agent, or MCP configuration and discover too late that another Kiro client cannot honor it. KiroScope scans the project’s committed `.kiro/` directory, compiles it into a deterministic capability graph, and evaluates each capability against a versioned catalog of official Kiro surface rules.

Every verdict binds the exact project path to a client version, official source, remediation, and cryptographic hash. The exported bundle includes the graph and catalog, so offline replay re-runs compatibility evaluation instead of merely trusting stored hashes. The included fixture suite detects three planted incompatibilities across Web and Mobile while refusing filesystem escape, user-global Kiro reads, repository-provided commands, and false cloud-execution claims.

Kiro is load-bearing in both the product and its workflow: committed specs define the invariants, steering enforces evidence policy, a hook requests real conformance gates, a read-only compatibility agent explains findings, and a bounded MCP server exposes allowlisted official Kiro documentation. The static report requires no login and clearly distinguishes generated replayed evidence from an uploaded bundle that has not been replayed in-browser.

An authenticated Kiro CLI 2.19.1 session reviewed the committed spec, steering, hook, reviewer, and MCP configuration in read-only mode. Its non-sensitive execution record binds the review to the reviewed artifact hashes and a passing Phase 1 gate.

## Technology

TypeScript, Node.js 22, AJV/JSON Schema, Vitest, vanilla HTML/CSS/JavaScript, Kiro specs, steering, hooks, custom agents, and MCP.

## Links still required

- Public repository: **not created or published**
- Live demo: **not deployed**
- Demo video: **recorded and verified locally; not uploaded**
- Team member names and handles: **not yet recorded**

## Honest limitations

- KiroScope uses authoritative static rules for unavailable cloud clients; it does not claim CI executed Web or Mobile.
- The authenticated Kiro review validates the committed workflow assets; it does not claim that Kiro executed Web or Mobile clients.
- Chrome-specific screenshot validation is not proven in the build environment; isolated WebKit validation passed.
