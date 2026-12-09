import { readFile, writeFile } from "node:fs/promises";
import { decodePng } from "./png-tools.mjs";

const sourceUrl = new URL("../assets/brand/logo-om-original.png", import.meta.url);
const tokenUrl = new URL("../src/styles/tokens.css", import.meta.url);
const image = decodePng(await readFile(sourceUrl));
const bins = new Map();
const stepX = Math.max(1, Math.floor(image.width / 160));
const stepY = Math.max(1, Math.floor(image.height / 160));
let chromaticCount = 0;

for (let y = 0; y < image.height; y += stepY) {
  for (let x = 0; x < image.width; x += stepX) {
    const offset = (y * image.width + x) * 4;
    const red = image.pixels[offset];
    const green = image.pixels[offset + 1];
    const blue = image.pixels[offset + 2];
    const alpha = image.pixels[offset + 3] / 255;
    const chroma = Math.max(red, green, blue) - Math.min(red, green, blue);
    if (alpha < 0.1 || chroma < 24) continue;
    const key = [red, green, blue].map((value) => Math.floor(value / 8)).join(":");
    const bin = bins.get(key) || { red: 0, green: 0, blue: 0, count: 0 };
    bin.red += red;
    bin.green += green;
    bin.blue += blue;
    bin.count += 1;
    bins.set(key, bin);
    chromaticCount += 1;
  }
}

const colors = [...bins.values()]
  .map((bin) => ({
    red: Math.round(bin.red / bin.count),
    green: Math.round(bin.green / bin.count),
    blue: Math.round(bin.blue / bin.count),
    count: bin.count,
  }))
  .sort((a, b) => b.count - a.count);

const hex = ({ red, green, blue }) => `#${[red, green, blue].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
const hue = ({ red, green, blue }) => {
  const r = red / 255, g = green / 255, b = blue / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  if (!delta) return 0;
  const value = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (value * 60 + 360) % 360;
};
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
function oklch({ red, green, blue }) {
  const r = linear(red / 255), g = linear(green / 255), b = linear(blue / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const c = -0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const angle = (Math.atan2(c, a) * 180 / Math.PI + 360) % 360;
  return `oklch(${(L * 100).toFixed(1)}% ${(Math.hypot(a, c)).toFixed(3)} ${angle.toFixed(1)}°)`;
}
const mix = (a, b, amount) => a.map((channel, i) => Math.round(channel * (1 - amount) + b[i] * amount));
const gray = (value) => [value, value, value];
const toRgb = (color) => [color.red, color.green, color.blue];
const gold = colors.filter((color) => {
  const h = hue(color);
  return h >= 28 && h <= 78 && Math.max(color.red, color.green, color.blue) - Math.min(color.red, color.green, color.blue) > 55;
}).sort((a, b) => b.count - a.count)[0];
const navy = colors.filter((color) => {
  const h = hue(color);
  return h >= 185 && h <= 255 && (color.red + color.green + color.blue) / 3 < 150;
}).sort((a, b) => b.count - a.count)[0];

if (!gold || !navy || chromaticCount === 0) throw new Error("Warna emas/navy tidak berhasil dikenali dari logo.");

const brand = toRgb(gold);
const navyRgb = toRgb(navy);
const values = {
  "--brand": hex(gold),
  "--brand-light": hex({ red: mix(brand, gray(255), 0.28)[0], green: mix(brand, gray(255), 0.28)[1], blue: mix(brand, gray(255), 0.28)[2] }),
  "--brand-deep": hex({ red: mix(brand, gray(0), 0.12)[0], green: mix(brand, gray(0), 0.12)[1], blue: mix(brand, gray(0), 0.12)[2] }),
  "--brand-2": hex(navy),
  "--bg": hex({ red: mix(navyRgb, gray(0), 0.44)[0], green: mix(navyRgb, gray(0), 0.44)[1], blue: mix(navyRgb, gray(0), 0.44)[2] }),
  "--bg-2": hex({ red: mix(navyRgb, gray(0), 0.3)[0], green: mix(navyRgb, gray(0), 0.3)[1], blue: mix(navyRgb, gray(0), 0.3)[2] }),
  "--surface": hex({ red: mix(navyRgb, gray(255), 0.12)[0], green: mix(navyRgb, gray(255), 0.12)[1], blue: mix(navyRgb, gray(255), 0.12)[2] }),
  "--surface-2": hex({ red: mix(navyRgb, gray(255), 0.19)[0], green: mix(navyRgb, gray(255), 0.19)[1], blue: mix(navyRgb, gray(255), 0.19)[2] }),
};

function parseHex(value) {
  return [1, 3, 5].map((index) => Number.parseInt(value.slice(index, index + 2), 16));
}
function relativeLuminance(value) {
  const [r, g, b] = parseHex(value).map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return ((lighter + 0.05) / (darker + 0.05)).toFixed(2);
}

const start = "/* palette:generated:start */";
const end = "/* palette:generated:end */";
let tokens = await readFile(tokenUrl, "utf8");
if (!tokens.includes(start) || !tokens.includes(end)) throw new Error("Penanda token otomatis tidak ditemukan di tokens.css.");
const generated = `${start}\n:root {\n${Object.entries(values).map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n  --brand-grad: linear-gradient(135deg, var(--brand-deep), var(--brand-light) 46%, var(--brand) 72%, var(--brand-deep));\n  --brand-glow: color-mix(in srgb, var(--brand) 18%, transparent);\n  --line: color-mix(in srgb, var(--brand) 22%, transparent);\n}\n${end}`;
tokens = tokens.replace(new RegExp(`${start}[\\s\\S]*?${end}`), generated);
await writeFile(tokenUrl, tokens);

console.log("Palet diekstrak dari assets/brand/logo-om-original.png");
console.log("Sampel warna kromatik:");
for (const [index, color] of colors.slice(0, 8).entries()) {
  console.log(`${index + 1}. ${hex(color)} | ${(color.count * 100 / chromaticCount).toFixed(2)}% | ${oklch(color)}`);
}
console.log("Token otomatis:");
for (const [name, value] of Object.entries(values)) console.log(`${name}: ${value}`);
console.log("Rasio kontras WCAG:");
const tokenValue = (name) => {
  const value = tokens.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  if (!value) throw new Error(`Token manual ${name} tidak ditemukan.`);
  return value;
};
console.log(`--fg / --bg: ${contrast(tokenValue("--fg"), values["--bg"])}:1`);
console.log(`--muted / --bg: ${contrast(tokenValue("--muted"), values["--bg"])}:1`);
console.log(`--brand / --bg: ${contrast(values["--brand"], values["--bg"])}:1`);
console.log(`--on-brand / --brand: ${contrast(tokenValue("--on-brand"), values["--brand"])}:1`);
