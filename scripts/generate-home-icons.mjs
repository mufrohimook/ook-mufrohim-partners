import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as icons from "lucide-react";
import { writeFileSync } from "node:fs";

const names = ["Building2", "FileCheck2", "Gavel", "Handshake", "Landmark", "LockKeyhole", "MessageSquareText", "Scale"];
const symbols = names.map((name) => {
  const svg = renderToStaticMarkup(createElement(icons[name]));
  const content = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  return `<symbol id="${icons[name].displayName}" viewBox="0 0 24 24">${content}</symbol>`;
});
writeFileSync(new URL("../public/home-icons.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>\n`);
