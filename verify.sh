#!/usr/bin/env bash
# KiroScope done predicates. This file intentionally starts RED.
# Never weaken a predicate to match a broken build.

set -uo pipefail
cd "$(dirname "$0")"

FILTER="${1:-}"
pass=0
fail=0

check() {
  local tag="$1" desc="$2"
  shift 2
  if [ -n "$FILTER" ] && [ "$tag" != "$FILTER" ]; then return 0; fi
  if "$@" >/dev/null 2>&1; then
    printf '  PASS  [%s] %s\n' "$tag" "$desc"
    pass=$((pass + 1))
  else
    printf '  FAIL  [%s] %s\n' "$tag" "$desc"
    fail=$((fail + 1))
  fi
}

checksh() {
  local tag="$1" desc="$2" cmd="$3"
  check "$tag" "$desc" sh -c "$cmd"
}

echo "== KiroScope verify =="

checksh phase-0 "Kiro CLI is installed" 'command -v kiro-cli >/dev/null 2>&1 || command -v kiro >/dev/null 2>&1'
checksh phase-0 "project manifest and locked install exist" 'test -s package.json && test -s package-lock.json'
checksh phase-0 "rules and evidence schemas validate" 'npm run check:schemas'
checksh phase-0 "fixture provenance and threat model validate" 'npm run check:fixtures && npm run check:threat-model'

checksh phase-1 "tests prove the unchanged Phase 1 gate" 'npm run test:phase1'
checksh phase-1 "three planted violations span two client versions" 'npm run test:fixtures -- --required-violations=3 --required-client-versions=2'
checksh phase-1 "evidence replay is deterministic offline" 'npm run test:replay -- --offline'
checksh phase-1 "parser cannot escape repository or read user scope" 'npm run test:security -- --case=filesystem-boundary'

checksh phase-2 "Kiro project assets pass sponsor-depth checks" 'npm run check:kiro-depth'
checksh phase-2 "authenticated Kiro execution evidence exists" 'npm run check:kiro-execution'
checksh phase-2 "Kiro specs contain requirements design and tasks" 'test -s .kiro/specs/kiroscope/requirements.md && test -s .kiro/specs/kiroscope/design.md && test -s .kiro/specs/kiroscope/tasks.md'
checksh phase-2 "steering hook agent and MCP fixtures execute" 'npm run test:kiro-workflow'
checksh phase-2 "every Kiro verdict has versioned provenance" 'npm run test:provenance'

checksh phase-3 "clean install test passes in scratch space" 'npm run test:cold-install'
checksh phase-3 "CLI emits stable JSON and meaningful exit codes" 'npm run test:cli-contract'
checksh phase-3 "all explicit unhappy paths pass" 'npm run test:failure-states'
checksh phase-3 "library and report viewer build" 'npm run build && test -s dist/cli/index.js && test -s dist/report/index.html'

checksh phase-4 "selected brand assets survive the 16px gate" 'npm run check:brand'
checksh phase-4 "three proposals and one recorded selection exist" 'test -s proposals/proposal-1.html && test -s proposals/proposal-2.html && test -s proposals/proposal-3.html && test -s brand/SELECTION.md'
checksh phase-4 "report viewer states and accessibility pass" 'npm run test:report && npm run test:a11y'

checksh phase-5 "public repository package is complete" 'test -s README.md && test -s LICENSE && test -s CONTRIBUTING.md && test -s SECURITY.md && test -d .kiro && test -d fixtures'
checksh phase-5 "README passes judge-runnable audit" 'npm run check:readme'
checksh phase-5 "public-tree and secret gates pass" 'npm run check:public-tree && npm run check:secrets'
checksh phase-5 "live URL and cold judge journey pass" 'npm run test:live && npm run test:judge-journey'
checksh phase-5 "named Kiro outreach evidence exists" 'npm run check:outreach'

checksh phase-6 "demo rehearsal evidence passes" 'npm run check:demo-rehearsal'
checksh phase-6 "video and submission package match shipped claims" 'npm run check:submission-assets'
checksh phase-6 "every referenced URL returns success" 'npm run check:links'
checksh phase-6 "official deliverables checklist is complete" 'npm run check:deliverables'

echo
printf 'passed %d, failed %d\n' "$pass" "$fail"

cat <<'MANUAL'

manual:
  [ ] The selected report UI is visually clear in desktop Chrome and mobile width.
  [ ] A judge understands the pitch, failure, evidence, and remediation without narration.
  [ ] The demo pacing shows a real repository-to-verdict path and no simulated platform execution.
  [ ] README, landing copy, and submission language sound human and make no unsupported quality claims.
  [ ] Outward publication, outreach, and submission received the approval required by plan.md.
MANUAL

[ "$fail" -eq 0 ] || exit 1
