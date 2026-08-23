#!/usr/bin/env node
import { replay } from "../index.js";
import { scanRepository } from "../scan.js";
import { validateEvidence } from "../validation/evidence.js";
import { parseArguments } from "./arguments.js";
import { CliFailure, safeOperationalFailure } from "./errors.js";
import { readBundleFile, writeBundleFile } from "./io.js";

const HELP = `KiroScope — evidence-backed Kiro surface compatibility

Usage:
  kiroscope scan <root> [--surface web|mobile|ide|cli]... [--output evidence.json] [--json]
  kiroscope replay <evidence.json> [--json]

Exit codes: 0 compatible/identical, 2 incompatible, 3 indeterminate, 64 invalid input, 70 internal failure.`;

function resultExit(checks: { critical: boolean; state: string }[]): number {
  if (checks.some(({ critical, state }) => critical && state !== "supported")) return 2;
  if (checks.some(({ state }) => state === "indeterminate" || state === "unprobed")) return 3;
  return 0;
}

async function execute(): Promise<number> {
  const request = parseArguments(process.argv.slice(2));
  if (request.command === "help") {
    process.stdout.write(`${HELP}\n`);
    return 0;
  }
  if (request.command === "scan") {
    const bundle = await scanRepository({ root: request.root, surfaces: request.surfaces });
    if (request.output !== undefined) await writeBundleFile(request.output, bundle);
    if (request.json || request.output === undefined) process.stdout.write(`${JSON.stringify(bundle)}\n`);
    else process.stdout.write(`Evidence written: ${request.output}\n`);
    return resultExit(bundle.checks);
  }
  const value = await readBundleFile(request.bundlePath);
  const validated = validateEvidence(value);
  if (!validated.valid) {
    throw new CliFailure(
      {
        schemaVersion: "1.0.0",
        code: "BUNDLE_INVALID",
        message: "Evidence bundle failed schema validation.",
        recovery: "Use a complete bundle emitted by this KiroScope schema version.",
        exitClassification: "invalid",
      },
      64,
    );
  }
  const result = replay(validated.value);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  return result.exitClassification === "incompatible"
    ? 2
    : result.exitClassification === "indeterminate"
      ? 3
      : result.exitClassification === "invalid"
        ? 64
        : 0;
}

try {
  process.exitCode = await execute();
} catch (error: unknown) {
  const failure = safeOperationalFailure(error);
  process.stderr.write(`${JSON.stringify(failure.envelope)}\n`);
  process.exitCode = failure.exitCode;
}
