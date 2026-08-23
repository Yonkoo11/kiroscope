import { readFile } from "node:fs/promises";
import { Ajv2020, type AnySchema } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import type { RuleCatalog } from "../contracts/types.js";

export async function loadDefaultCatalog(): Promise<RuleCatalog> {
  const [catalogText, schemaText] = await Promise.all([
    readFile(new URL("../../rules/kiro-surfaces-2026.08.23.json", import.meta.url), "utf8"),
    readFile(new URL("../../schemas/rule-catalog.schema.json", import.meta.url), "utf8"),
  ]);
  const catalogJson: unknown = JSON.parse(catalogText);
  const schemaJson: unknown = JSON.parse(schemaText);
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  (addFormats as unknown as (instance: Ajv2020) => void)(ajv);
  const validate = ajv.compile(schemaJson as AnySchema);
  if (!validate(catalogJson)) throw new Error(`Rule catalog is invalid: ${ajv.errorsText(validate.errors)}`);
  return catalogJson as RuleCatalog;
}
