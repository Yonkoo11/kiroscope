import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { Ajv2020, type AnySchema } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const schemasDirectory = new URL("../schemas/", import.meta.url);
const ajv = new Ajv2020({ allErrors: true, strict: true });
(addFormats as unknown as (instance: Ajv2020) => void)(ajv);

const names = (await readdir(schemasDirectory)).filter((name) => name.endsWith(".schema.json")).sort();
if (names.length < 6) throw new Error(`Expected at least 6 schemas, found ${names.length}`);

const schemas: AnySchema[] = [];
for (const name of names) {
  const file = join(schemasDirectory.pathname, name);
  const schema = JSON.parse(await readFile(file, "utf8")) as AnySchema;
  if (!ajv.validateSchema(schema)) {
    throw new Error(`${name} is not a valid schema: ${ajv.errorsText(ajv.errors)}`);
  }
  schemas.push(schema);
}

for (const schema of schemas) ajv.addSchema(schema);
for (const name of names) {
  const schema = schemas[names.indexOf(name)] as { $id?: string };
  if (!schema.$id || !ajv.getSchema(schema.$id)) throw new Error(`${name} did not compile`);
}

console.log(`Validated and compiled ${names.length} JSON Schemas.`);
