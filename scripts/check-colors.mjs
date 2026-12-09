import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const extensions = new Set([".css", ".ts", ".tsx", ".js", ".mjs", ".svg"]);
const pattern = /#[\da-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\s*\(/gi;
const findings = [];

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      await visit(path.join(directory, entry.name));
      continue;
    }
    const filePath = path.join(directory, entry.name);
    if (!extensions.has(path.extname(entry.name)) || filePath.endsWith(path.join("src", "styles", "tokens.css"))) continue;
    const content = await readFile(filePath, "utf8");
    for (const [index, line] of content.split(/\r?\n/).entries()) {
      if (pattern.test(line)) findings.push(`${path.relative(root, filePath)}:${index + 1}: ${line.trim()}`);
      pattern.lastIndex = 0;
    }
  }
}

for (const sourceDir of ["app", "src", "scripts"]) await visit(path.join(root, sourceDir));
for (const file of ["next.config.ts", "proxy.ts"]) {
  const filePath = path.join(root, file);
  const content = await readFile(filePath, "utf8").catch(() => "");
  for (const [index, line] of content.split(/\r?\n/).entries()) {
    if (pattern.test(line)) findings.push(`${file}:${index + 1}: ${line.trim()}`);
    pattern.lastIndex = 0;
  }
}
if (findings.length) {
  console.error("Warna literal ditemukan di luar src/styles/tokens.css:");
  console.error(findings.join("\n"));
  process.exitCode = 1;
} else {
  console.log("OK: tidak ada warna hex/rgb/hsl di luar src/styles/tokens.css.");
}
