import { readFile, writeFile } from "node:fs/promises";
import { decodePng, cropRgba, encodePng } from "./png-tools.mjs";

const source = new URL("../assets/brand/logo-om-original.png", import.meta.url);
const tokenSource = new URL("../src/styles/tokens.css", import.meta.url);
const fullOutput = new URL("../public/logo-om-full.png", import.meta.url);
const markOutput = new URL("../public/logo-om-mark.png", import.meta.url);
const fullLightOutput = new URL("../public/logo-om-full-light.png", import.meta.url);
const markLightOutput = new URL("../public/logo-om-mark-light.png", import.meta.url);
const iconOutput = new URL("../public/icon-om.png", import.meta.url);
const logo = decodePng(await readFile(source));
const width = logo.width;
const height = logo.height;
const background = new Uint8Array(width * height);
const queue = new Int32Array(width * height);
let head = 0;
let tail = 0;

function isBackground(x, y) {
  const index = (y * width + x) * 4;
  const red = logo.pixels[index];
  const green = logo.pixels[index + 1];
  const blue = logo.pixels[index + 2];
  const high = Math.max(red, green, blue);
  const low = Math.min(red, green, blue);
  const luminance = (red + green + blue) / 3;
  return high - low < 48 && luminance > 142;
}

function add(x, y) {
  const position = y * width + x;
  if (background[position] || !isBackground(x, y)) return;
  background[position] = 1;
  queue[tail++] = position;
}

for (let x = 0; x < width; x += 1) {
  add(x, 0);
  add(x, height - 1);
}
for (let y = 1; y < height - 1; y += 1) {
  add(0, y);
  add(width - 1, y);
}

while (head < tail) {
  const position = queue[head++];
  const x = position % width;
  const y = Math.floor(position / width);
  if (x > 0) add(x - 1, y);
  if (x + 1 < width) add(x + 1, y);
  if (y > 0) add(x, y - 1);
  if (y + 1 < height) add(x, y + 1);
}

for (let position = 0; position < background.length; position += 1) {
  if (background[position]) logo.pixels[position * 4 + 3] = 0;
}

// The checker pattern is also printed inside enclosed parts of the monogram.
// Remove those neutral light pixels globally, while retaining dark neutral outlines.
for (let offset = 0; offset < logo.pixels.length; offset += 4) {
  const red = logo.pixels[offset];
  const green = logo.pixels[offset + 1];
  const blue = logo.pixels[offset + 2];
  if (Math.max(red, green, blue) - Math.min(red, green, blue) < 30 && (red + green + blue) / 3 > 142) {
    logo.pixels[offset + 3] = 0;
  }
}

const mark = cropRgba(logo, 280, 125, 980, 610);
const tokenCss = await readFile(tokenSource, "utf8");
const foregroundHex = tokenCss.match(/--fg:\s*#([0-9a-fA-F]{6})/)?.[1];
if (!foregroundHex) throw new Error("Token --fg tidak ditemukan untuk latar ikon.");
const iconBackground = [0, 2, 4].map((index) => Number.parseInt(foregroundHex.slice(index, index + 2), 16));
function lightVariant(image) {
  const pixels = Buffer.from(image.pixels);
  const navy = [0, 2, 4].map((index) => Number.parseInt(foregroundHex.slice(index, index + 2), 16));
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    if (pixels[offset + 3] === 0 || blue - red < 16 || blue - green < 8) continue;
    const luminance = (red + green + blue) / 3;
    const shade = 0.8 + Math.max(0, Math.min(1, (luminance - 15) / 75)) * 0.2;
    for (let channel = 0; channel < 3; channel += 1) {
      pixels[offset + channel] = Math.round(navy[channel] * shade);
    }
  }
  return { width: image.width, height: image.height, pixels };
}
const lightLogo = lightVariant(logo);
const lightMark = lightVariant(mark);
const iconSize = 512;
const icon = Buffer.alloc(iconSize * iconSize * 4);
for (let offset = 0; offset < icon.length; offset += 4) {
  icon[offset] = iconBackground[0];
  icon[offset + 1] = iconBackground[1];
  icon[offset + 2] = iconBackground[2];
  icon[offset + 3] = 255;
}
const markWidth = 480;
const markHeight = Math.round(markWidth * mark.height / mark.width);
const markX = Math.floor((iconSize - markWidth) / 2);
const markY = Math.floor((iconSize - markHeight) / 2);
for (let y = 0; y < markHeight; y += 1) {
  for (let x = 0; x < markWidth; x += 1) {
    const sourceX = Math.min(mark.width - 1, Math.floor(x * mark.width / markWidth));
    const sourceY = Math.min(mark.height - 1, Math.floor(y * mark.height / markHeight));
    const sourceOffset = (sourceY * mark.width + sourceX) * 4;
    const targetOffset = ((markY + y) * iconSize + markX + x) * 4;
    const alpha = mark.pixels[sourceOffset + 3] / 255;
    for (let channel = 0; channel < 3; channel += 1) {
      icon[targetOffset + channel] = Math.round(mark.pixels[sourceOffset + channel] * alpha + iconBackground[channel] * (1 - alpha));
    }
  }
}
await Promise.all([
  writeFile(fullOutput, encodePng(logo)),
  writeFile(markOutput, encodePng(mark)),
  writeFile(fullLightOutput, encodePng(lightLogo)),
  writeFile(markLightOutput, encodePng(lightMark)),
  writeFile(iconOutput, encodePng({ width: iconSize, height: iconSize, pixels: icon })),
]);
console.log(`Logo full transparan: ${logo.width}×${logo.height} -> public/logo-om-full.png`);
console.log(`Logo monogram transparan: ${mark.width}×${mark.height} -> public/logo-om-mark.png`);
console.log(`Varian terang logo untuk latar gelap: public/logo-om-full-light.png dan public/logo-om-mark-light.png`);
console.log(`Ikon aplikasi: ${iconSize}×${iconSize} -> public/icon-om.png`);
