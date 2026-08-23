import { deflateSync } from "node:zlib";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const iconSizes = [16, 32, 48];

function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type, "ascii");
  const output = Buffer.alloc(12 + data.length);
  output.writeUInt32BE(data.length, 0);
  name.copy(output, 4);
  data.copy(output, 8);
  output.writeUInt32BE(crc32(Buffer.concat([name, data])), 8 + data.length);
  return output;
}

function renderPixels(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const scale = size / 64;
  const rectangles = [
    [20, 4, 28, 28],
    [20, 20, 44, 28],
    [36, 20, 44, 44],
    [20, 36, 44, 44],
    [20, 36, 28, 60],
  ];
  for (const rectangle of rectangles) {
    const [left, top, right, bottom] = rectangle.map((value) => Math.round(value * scale));
    for (let y = top; y < bottom; y += 1) {
      for (let x = left; x < right; x += 1) {
        const offset = (y * size + x) * 4;
        pixels.writeUInt8(0xe8, offset);
        pixels.writeUInt8(0xad, offset + 1);
        pixels.writeUInt8(0x4a, offset + 2);
        pixels.writeUInt8(0xff, offset + 3);
      }
    }
  }
  return pixels;
}

function encodePng(size) {
  const pixels = renderPixels(size);
  const scanlines = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    scanlines.writeUInt8(0, row);
    pixels.copy(scanlines, row + 1, y * size * 4, (y + 1) * size * 4);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(scanlines, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function encodeIco(frames) {
  const directorySize = 6 + frames.length * 16;
  const header = Buffer.alloc(directorySize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = directorySize;
  for (const [index, frame] of frames.entries()) {
    const entry = 6 + index * 16;
    header.writeUInt8(frame.size, entry);
    header.writeUInt8(frame.size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(frame.png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += frame.png.length;
  }
  return Buffer.concat([header, ...frames.map(({ png }) => png)]);
}

await mkdir(resolve("brand/final/raster"), { recursive: true });
const frames = iconSizes.map((size) => ({ size, png: encodePng(size) }));
await Promise.all([
  writeFile(resolve("public/logo.png"), encodePng(512), { mode: 0o644 }),
  ...frames.map(({ size, png }) => writeFile(resolve(`brand/final/raster/logo-${size}.png`), png, { mode: 0o644 })),
  writeFile(resolve("public/favicon.ico"), encodeIco(frames), { mode: 0o644 }),
]);
process.stdout.write("Exported transparent 16px, 32px, 48px, and 512px logo rasters plus favicon.ico.\n");
