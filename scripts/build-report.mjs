import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { replay, scan } from "../dist/index.js";

const projectRoot = resolve(import.meta.dirname, "..");
const outputRoot = resolve(projectRoot, "dist/report");
const fixtures = [
  { path: "hook-on-web", surfaces: ["web"] },
  { path: "mcp-on-web", surfaces: ["web"] },
  { path: "agent-on-mobile", surfaces: ["mobile"] },
];
const cases = await Promise.all(
  fixtures.map(async ({ path, surfaces }) => {
    const bundle = await scan({ root: resolve(projectRoot, "fixtures", path), surfaces });
    return { fixture: path, bundle, replay: replay(bundle) };
  }),
);
const checkCount = cases.reduce((total, item) => total + item.bundle.checks.length, 0);
if (checkCount !== 3 || cases.some((item) => item.replay.status !== "identical")) {
  throw new Error("Generated report evidence did not satisfy the immutable three-check replay gate.");
}

await mkdir(outputRoot, { recursive: true });
await Promise.all([
  copyFile(resolve(projectRoot, "report/index.html"), resolve(outputRoot, "index.html")),
  copyFile(resolve(projectRoot, "report/styles.css"), resolve(outputRoot, "styles.css")),
  copyFile(resolve(projectRoot, "report/app.js"), resolve(outputRoot, "app.js")),
  copyFile(resolve(projectRoot, "public/logo.svg"), resolve(outputRoot, "logo.svg")),
  writeFile(resolve(outputRoot, "data.js"), `window.KIROSCOPE_REPORT_DATA = ${JSON.stringify({ cases })};\n`, {
    encoding: "utf8",
    mode: 0o644,
  }),
]);

process.stdout.write(`Built report viewer with ${checkCount} independently replayed fixture checks.\n`);
