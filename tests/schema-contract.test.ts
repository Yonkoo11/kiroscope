import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Ajv2020, type AnySchema } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";
import { replayEvidenceBundle } from "../src/replay/replay.js";
import { scanRepository } from "../src/scan.js";

async function loadSchema(name: string): Promise<AnySchema> {
  const json: unknown = JSON.parse(await readFile(resolve(import.meta.dirname, `../schemas/${name}`), "utf8"));
  return json as AnySchema;
}

describe("exported JSON contracts", () => {
  it("validates generated evidence and replay output against their schemas", async () => {
    const ajv = new Ajv2020({ allErrors: true, strict: true });
    (addFormats as unknown as (instance: Ajv2020) => void)(ajv);
    ajv.addSchema(await loadSchema("capability-graph.schema.json"));
    ajv.addSchema(await loadSchema("rule-catalog.schema.json"));
    const validateBundle = ajv.compile(await loadSchema("evidence-bundle.schema.json"));
    const validateReplay = ajv.compile(await loadSchema("replay-result.schema.json"));
    const bundle = await scanRepository({
      root: resolve(import.meta.dirname, "../fixtures/agent-on-mobile"),
      surfaces: ["mobile"],
    });
    const replay = replayEvidenceBundle(bundle);
    expect(validateBundle(bundle), JSON.stringify(validateBundle.errors)).toBe(true);
    expect(validateReplay(replay), JSON.stringify(validateReplay.errors)).toBe(true);
  });
});
