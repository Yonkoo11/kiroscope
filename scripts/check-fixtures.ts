import { access, readFile, realpath, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { Ajv2020, type AnySchema } from "ajv/dist/2020.js";

const root = resolve(new URL("../fixtures/", import.meta.url).pathname);
const manifestJson: unknown = JSON.parse(await readFile(resolve(root, "manifest.json"), "utf8"));
interface FixtureManifest {
  fixtures: {
    path: string;
    expectedViolations: { ruleId: string; surface: string; clientVersion: string; assetPath: string }[];
  }[];
}
const schemaJson: unknown = JSON.parse(
  await readFile(new URL("../schemas/fixture-manifest.schema.json", import.meta.url), "utf8"),
);
const schema = schemaJson as AnySchema;
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
if (!validate(manifestJson))
  throw new Error(`Fixture manifest failed schema validation: ${JSON.stringify(validate.errors)}`);
const manifest = manifestJson as FixtureManifest;

const canonicalRoot = await realpath(root);
const ruleIds = new Set<string>();
const surfaces = new Set<string>();
const clientVersions = new Set<string>();
for (const fixture of manifest.fixtures) {
  const fixtureRoot = resolve(root, fixture.path);
  const canonicalFixture = await realpath(fixtureRoot);
  if (!canonicalFixture.startsWith(`${canonicalRoot}${sep}`)) throw new Error(`Fixture escapes root: ${fixture.path}`);
  if (!(await stat(fixtureRoot)).isDirectory()) throw new Error(`Fixture is not a directory: ${fixture.path}`);
  for (const violation of fixture.expectedViolations) {
    const asset = resolve(fixtureRoot, violation.assetPath);
    if (!asset.startsWith(`${fixtureRoot}${sep}`)) throw new Error(`Asset escapes fixture: ${violation.assetPath}`);
    await access(asset);
    ruleIds.add(violation.ruleId);
    surfaces.add(violation.surface);
    clientVersions.add(violation.clientVersion);
  }
}

if (ruleIds.size < 3) throw new Error(`Expected 3 planted rule violations, found ${ruleIds.size}`);
if (surfaces.size < 2) throw new Error(`Expected violations across 2 surfaces, found ${surfaces.size}`);
if (clientVersions.size < 2) throw new Error(`Expected 2 client versions, found ${clientVersions.size}`);
console.log(
  `Validated ${manifest.fixtures.length} fixtures, ${ruleIds.size} planted rules, ${surfaces.size} surfaces, ${clientVersions.size} client versions.`,
);
