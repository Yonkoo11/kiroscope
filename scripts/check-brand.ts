import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";

const [svg, png, ico, stateText] = await Promise.all([
  readFile(resolve("public/logo.svg"), "utf8"),
  readFile(resolve("public/logo.png")),
  readFile(resolve("public/favicon.ico")),
  readFile(resolve("brand/LOGO-STATE.json"), "utf8"),
]);

assert.match(svg, /viewBox="0 0 64 64"/u);
assert.equal((svg.match(/<path\b/gu) ?? []).length, 1);
assert.doesNotMatch(svg, /<(?:text|circle|ellipse|polygon|image)\b/iu);
assert.deepEqual([...new Set(svg.match(/#[A-Fa-f0-9]{6}/gu) ?? [])], ["#E8AD4A"]);

assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
assert.equal(png.readUInt32BE(16), 512);
assert.equal(png.readUInt32BE(20), 512);
assert.equal(png.readUInt8(25), 6);
const idatLength = png.readUInt32BE(33);
assert.equal(png.toString("ascii", 37, 41), "IDAT");
const pixels = inflateSync(png.subarray(41, 41 + idatLength));
assert.equal(pixels.readUInt8(4), 0, "The top-left pixel must be transparent.");
const markPixel = 1 + 64 * (512 * 4 + 1) + 192 * 4;
assert.equal(pixels.readUInt8(markPixel), 0xe8);
assert.equal(pixels.readUInt8(markPixel + 3), 0xff);

assert.equal(ico.readUInt16LE(0), 0);
assert.equal(ico.readUInt16LE(2), 1);
assert.equal(ico.readUInt16LE(4), 3);
assert.deepEqual([ico.readUInt8(6), ico.readUInt8(22), ico.readUInt8(38)], [16, 32, 48]);

const state: unknown = JSON.parse(stateText);
assert.equal((state as { logo_forge?: { selectedVariant?: string } }).logo_forge?.selectedVariant, "logo-v2.svg");
process.stdout.write(
  "Verified final SVG, transparent 512px PNG, three-frame ICO, palette, geometry, and V2 selection.\n",
);
