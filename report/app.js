"use strict";

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_CHECKS = 500;
const report = document.querySelector("#report");
const emptyState = document.querySelector("#empty-state");
const errorState = document.querySelector("#error-state");
const status = document.querySelector("#status");
const fileInput = document.querySelector("#bundle-file");
const trace = document.querySelector("#trace");
const surfaceList = document.querySelector("#surface-list");
let activeBundle;
let activeSurface;

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value, maximum = 500) {
  return typeof value === "string" && value.length > 0 && value.length <= maximum;
}

function validSource(value) {
  if (!isRecord(value) || !isText(value.url, 1000) || !isText(value.retrievedAt, 100)) return false;
  try {
    const url = new URL(value.url);
    return url.protocol === "https:" && url.hostname === "kiro.dev" && url.pathname.startsWith("/docs/");
  } catch {
    return false;
  }
}

function validCheck(value) {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isText(value.ruleId) &&
    isText(value.surface, 20) &&
    isText(value.clientVersion, 40) &&
    isText(value.state, 40) &&
    isText(value.evidenceClass, 40) &&
    typeof value.critical === "boolean" &&
    Array.isArray(value.inputPaths) &&
    value.inputPaths.length > 0 &&
    value.inputPaths.length <= 20 &&
    value.inputPaths.every((path) => isText(path, 500) && path.startsWith(".kiro/")) &&
    validSource(value.source) &&
    isText(value.remediation, 500) &&
    typeof value.verdictHash === "string" &&
    /^[a-f0-9]{64}$/u.test(value.verdictHash)
  );
}

function validGraph(value) {
  return (
    isRecord(value) &&
    value.schemaVersion === "1.0.0" &&
    Array.isArray(value.nodes) &&
    value.nodes.length <= 2000 &&
    value.nodes.every(
      (node) =>
        isRecord(node) &&
        isText(node.id) &&
        isText(node.kind, 40) &&
        node.scope === "project" &&
        isText(node.path, 500) &&
        node.path.startsWith(".kiro/") &&
        typeof node.contentHash === "string" &&
        /^[a-f0-9]{64}$/u.test(node.contentHash) &&
        typeof node.malformed === "boolean",
    ) &&
    Array.isArray(value.edges) &&
    value.edges.length <= 4000 &&
    value.edges.every((edge) => isRecord(edge) && isText(edge.from) && isText(edge.to) && isText(edge.type, 40))
  );
}

function validCatalog(value) {
  return (
    isRecord(value) &&
    value.schemaVersion === "1.0.0" &&
    isText(value.catalogVersion, 100) &&
    Array.isArray(value.sources) &&
    value.sources.length <= 500 &&
    value.sources.every(validSource) &&
    Array.isArray(value.rules) &&
    value.rules.length <= 1000 &&
    value.rules.every(
      (rule) =>
        isRecord(rule) &&
        isText(rule.id) &&
        isText(rule.assetKind, 40) &&
        Array.isArray(rule.targets) &&
        rule.targets.length > 0 &&
        isText(rule.outcome, 40) &&
        typeof rule.critical === "boolean" &&
        isText(rule.sourceId) &&
        isText(rule.remediation, 500),
    )
  );
}

function validBundle(value) {
  return (
    isRecord(value) &&
    value.schemaVersion === "1.0.0" &&
    value.complete === true &&
    isRecord(value.run) &&
    isText(value.run.id, 100) &&
    isText(value.run.catalogVersion, 100) &&
    isText(value.run.toolVersion, 100) &&
    Array.isArray(value.run.surfaces) &&
    value.run.surfaces.length > 0 &&
    value.run.surfaces.every((surface) => ["ide", "cli", "web", "mobile"].includes(surface)) &&
    validGraph(value.graph) &&
    validCatalog(value.catalog) &&
    Array.isArray(value.checks) &&
    value.checks.length <= MAX_CHECKS &&
    value.checks.every(validCheck) &&
    typeof value.bundleHash === "string" &&
    /^[a-f0-9]{64}$/u.test(value.bundleHash)
  );
}

function setText(selector, value) {
  document.querySelector(selector).textContent = value;
}

function shortened(value, start = 10, end = 8) {
  return value.length > start + end + 1 ? `${value.slice(0, start)}…${value.slice(-end)}` : value;
}

function stateTitle(check) {
  const kind = check.ruleId
    .replace(/^KIRO-/u, "")
    .split("-")[0]
    .toLowerCase();
  const label = kind === "mcp" ? "MCP configuration" : kind === "agent" ? "custom agent" : kind;
  return check.state === "supported"
    ? `Project ${label} is supported on ${check.surface}`
    : `Project ${label} cannot travel to ${check.surface}`;
}

function setView(name, message) {
  report.hidden = name !== "report";
  emptyState.hidden = name !== "empty";
  errorState.hidden = name !== "error";
  status.className = `status ${name === "error" ? "failed" : name === "report" ? "ready" : ""}`;
  status.lastChild.textContent = message;
}

function renderInspector(check) {
  setText("#detail-title", check.ruleId);
  setText("#detail-path", check.inputPaths.join(", "));
  setText("#detail-rule", `${check.state} on ${check.clientVersion} · ${check.evidenceClass}`);
  setText("#detail-remediation", check.remediation);
  setText("#detail-hash", shortened(check.verdictHash, 16, 12));
  const source = document.querySelector("#detail-source");
  source.textContent = check.source.url.replace("https://", "");
  source.href = check.source.url;
  setText("#detail-retrieved", `Retrieved ${check.source.retrievedAt.slice(0, 10)} · ${check.source.sourceVersion}`);
}

function renderChecks(checks) {
  trace.replaceChildren();
  checks.forEach((check, index) => {
    const step = document.createElement("div");
    step.className = "trace-step";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "check";
    button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    const copy = document.createElement("span");
    const title = document.createElement("span");
    title.className = "check-title";
    title.textContent = stateTitle(check);
    const path = document.createElement("span");
    path.className = "check-path";
    path.textContent = check.inputPaths.join(", ");
    copy.append(title, path);
    const state = document.createElement("span");
    state.className = `state ${check.state === "supported" ? "supported" : ""}`;
    state.textContent = check.state;
    button.append(copy, state);
    button.addEventListener("click", () => {
      trace.querySelectorAll(".check").forEach((item) => item.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      renderInspector(check);
    });
    step.append(button);
    trace.append(step);
  });
  if (checks[0]) renderInspector(checks[0]);
}

function renderSurfaces(bundle) {
  surfaceList.replaceChildren();
  const surfaces = [...new Set(bundle.checks.map((check) => check.surface))].sort((left, right) => {
    const countDifference =
      bundle.checks.filter((check) => check.surface === right).length -
      bundle.checks.filter((check) => check.surface === left).length;
    return countDifference || left.localeCompare(right);
  });
  surfaces.forEach((surface, index) => {
    const checks = bundle.checks.filter((check) => check.surface === surface);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "surface";
    button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    button.textContent = surface[0].toUpperCase() + surface.slice(1);
    const detail = document.createElement("span");
    detail.textContent = `${checks[0]?.clientVersion ?? surface} · ${checks.length} ${checks.length === 1 ? "check" : "checks"}`;
    button.append(detail);
    button.addEventListener("click", () => {
      activeSurface = surface;
      surfaceList.querySelectorAll(".surface").forEach((item) => item.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      renderSurface();
    });
    surfaceList.append(button);
  });
  activeSurface = surfaces[0];
}

function renderSurface() {
  const checks = activeBundle.checks.filter((check) => check.surface === activeSurface);
  const incompatible = checks.filter((check) => check.critical && check.state !== "supported");
  const surfaceName = activeSurface[0].toUpperCase() + activeSurface.slice(1);
  const title = document.querySelector("#verdict-title");
  title.replaceChildren();
  if (incompatible.length > 0) {
    const strong = document.createElement("strong");
    strong.textContent = `${surfaceName} cannot honor`;
    title.append(
      strong,
      ` ${incompatible.length} committed ${incompatible.length === 1 ? "capability" : "capabilities"}.`,
    );
  } else {
    title.textContent = `${surfaceName} honors the checked capabilities.`;
  }
  setText("#check-count", `${incompatible.length} incompatible / ${checks.length} total`);
  renderChecks(checks);
}

function renderBundle(bundle, replayResult) {
  activeBundle = bundle;
  setText("#run-id", bundle.run.id);
  setText("#catalog-version", bundle.run.catalogVersion);
  setText("#bundle-hash", shortened(bundle.bundleHash));
  setText(
    "#evidence-class",
    replayResult
      ? "Authoritative static evidence · replayed offline"
      : "Complete evidence bundle · replay not run in browser",
  );
  const seal = document.querySelector("#replay-seal");
  const replayed = replayResult?.status === "identical";
  seal.classList.toggle("unverified", !replayed);
  seal.firstElementChild.textContent = replayed ? "✓" : "○";
  setText("#replay-label", replayed ? "Semantic replay identical" : "Replay with the KiroScope CLI");
  renderSurfaces(bundle);
  renderSurface();
  setView(
    "report",
    replayed
      ? "Generated fixture evidence loaded and replayed offline."
      : "Evidence bundle loaded. Browser replay was not performed.",
  );
}

function renderSuite(cases) {
  const validCases =
    Array.isArray(cases) &&
    cases.length === 3 &&
    cases.every((item) => isRecord(item) && validBundle(item.bundle) && item.replay?.status === "identical") &&
    cases.reduce((total, item) => total + item.bundle.checks.length, 0) === 3;
  if (!validCases) return false;
  const bundles = cases.map((item) => item.bundle);
  const suite = {
    run: {
      id: "3 deterministic fixture runs",
      catalogVersion: bundles[0].run.catalogVersion,
    },
    checks: bundles.flatMap((bundle) => bundle.checks),
    bundleHash: "3 verified bundle hashes",
  };
  activeBundle = suite;
  setText("#run-id", suite.run.id);
  setText("#catalog-version", suite.run.catalogVersion);
  setText("#bundle-hash", suite.bundleHash);
  setText("#evidence-class", "Authoritative static evidence suite · 3 offline replays");
  const seal = document.querySelector("#replay-seal");
  seal.classList.remove("unverified");
  seal.firstElementChild.textContent = "✓";
  setText("#replay-label", "All 3 semantic replays identical");
  renderSurfaces(suite);
  renderSurface();
  setView("report", "Three generated fixture bundles loaded and replayed offline.");
  return true;
}

function showError(message) {
  setText("#error-message", message);
  setText("#run-id", "No valid run");
  surfaceList.replaceChildren();
  setView("error", "Evidence bundle rejected. Choose another file to recover.");
}

function loadFile(file) {
  if (!file) return;
  if (file.size > MAX_FILE_BYTES) {
    showError("The selected file exceeds the 2 MB safety limit. Generate a smaller complete bundle and try again.");
    return;
  }
  setView("empty", "Reading evidence bundle…");
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const value = JSON.parse(String(reader.result));
      if (!validBundle(value)) throw new Error("invalid bundle");
      renderBundle(value, undefined);
    } catch {
      showError(
        "The JSON is malformed or missing required KiroScope evidence fields. Export a complete bundle with the current CLI and try again.",
      );
    }
  });
  reader.addEventListener("error", () =>
    showError("The browser could not read this file. Choose another local bundle and try again."),
  );
  reader.readAsText(file);
}

fileInput.addEventListener("change", () => loadFile(fileInput.files?.[0]));

const generated = window.KIROSCOPE_REPORT_DATA;
if (isRecord(generated) && renderSuite(generated.cases)) {
  // The generated demo preserves three independently replayable bundle boundaries.
} else if (isRecord(generated) && validBundle(generated.bundle)) {
  renderBundle(generated.bundle, isRecord(generated.replay) ? generated.replay : undefined);
} else {
  setText("#run-id", "Awaiting bundle");
  setView("empty", "No generated evidence found. Choose a local bundle to continue.");
}
