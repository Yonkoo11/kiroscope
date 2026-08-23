import { readFileSync } from "node:fs";
import { Ajv2020, type AnySchema, type ErrorObject } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import type { EvidenceBundle } from "../contracts/types.js";

export type ValidationResult =
  { valid: true; value: EvidenceBundle } | { valid: false; errors: { path: string; message: string }[] };

function loadSchema(relativePath: string): AnySchema {
  const value: unknown = JSON.parse(readFileSync(new URL(relativePath, import.meta.url), "utf8"));
  return value as AnySchema;
}

const ajv = new Ajv2020({ allErrors: true, strict: true });
(addFormats as unknown as (instance: Ajv2020) => void)(ajv);
ajv.addSchema(loadSchema("../../schemas/capability-graph.schema.json"));
ajv.addSchema(loadSchema("../../schemas/rule-catalog.schema.json"));
const validate = ajv.compile(loadSchema("../../schemas/evidence-bundle.schema.json"));

function safeErrors(errors: ErrorObject[] | null | undefined): { path: string; message: string }[] {
  return (errors ?? []).slice(0, 50).map(({ instancePath, message }) => ({
    path: instancePath || "/",
    message: (message ?? "invalid value").slice(0, 200),
  }));
}

/** Validates untrusted evidence without repository discovery, network calls, or mutation. */
export function validateEvidence(value: unknown): ValidationResult {
  if (!validate(value)) return { valid: false, errors: safeErrors(validate.errors) };
  return { valid: true, value: value as EvidenceBundle };
}
