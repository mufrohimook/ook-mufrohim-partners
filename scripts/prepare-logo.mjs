import { readFile, writeFile } from "node:fs/promises";
import { decodePng, cropRgba, encodePng } from "./png-tools.mjs";

const source = new URL("../assets/brand/logo-om-original.png", import.meta.url);
const fullOutput = new URL("../public/logo-om-full.png", import.meta.url);
const markOutput = new URL("../public/logo-om-mark.png", import.meta.url);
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
await Promise.all([
  writeFile(fullOutput, encodePng(logo)),
  writeFile(markOutput, encodePng(mark)),
]);
console.log(`Logo full transparan: ${logo.width}×${logo.height} -> public/logo-om-full.png`);
console.log(`Logo monogram transparan: ${mark.width}×${mark.height} -> public/logo-om-mark.png`);
