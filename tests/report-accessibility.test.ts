import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function channel(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

function contrast(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort((left, right) => right - left);
  const lighter = values[0] ?? 0;
  const darker = values[1] ?? 0;
  return (lighter + 0.05) / (darker + 0.05);
}

describe("report accessibility contract", () => {
  it("provides semantic landmarks, labels, live status, and recovery states", async () => {
    const html = await readFile(resolve("report/index.html"), "utf8");
    expect(html).toContain('class="skip-link"');
    expect(html).toContain('<main id="main-content"');
    expect(html).toContain('for="bundle-file"');
    expect(html).toContain('role="status" aria-live="polite"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("Choose another file");
    expect(html).toContain("Content-Security-Policy");
  });

  it("keeps interaction and motion rules explicit", async () => {
    const css = await readFile(resolve("report/styles.css"), "utf8");
    expect(css).toContain(":focus-visible");
    expect(css).toContain("min-height: 48px");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).not.toMatch(/transition:\s*all/iu);
    expect(css).not.toContain("scale(0)");
  });

  it("meets WCAG AA contrast for the primary text roles", () => {
    const background = "0c0d0e";
    expect(contrast("ece9e3", background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("b8b6b1", background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("898a85", background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("e8ad4a", background)).toBeGreaterThanOrEqual(3);
  });
});
