// Renders the Translater logo SVGs into the raster app-icon PNGs.
// Usage:  npm i @resvg/resvg-js && node scripts/render-icons.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, "assets", "images");

const targets = [
  // [sourceSvg, outPng, width]
  ["logo.svg", "icon.png", 1024], // primary app icon
  ["logo.svg", "splash-icon.png", 512], // pre-JS splash logo
  ["logo-mark.svg", "android-icon-foreground.png", 1024], // adaptive foreground
  ["logo-mark.svg", "favicon.png", 512], // web favicon
];

for (const [src, name, width] of targets) {
  const svg = readFileSync(join(outDir, src), "utf8");
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: width } });
  const png = resvg.render().asPng();
  const dest = join(outDir, name);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, png);
  console.log(`✓ wrote ${name} (${width}px)`);
}
console.log("Done. App icon PNGs regenerated from the logo.");
