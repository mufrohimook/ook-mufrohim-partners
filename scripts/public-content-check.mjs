import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const paths = [
  "/", "/tentang", "/bidang-praktik", "/bidang-praktik/litigasi", "/bidang-praktik/corporate",
  "/bidang-praktik/debt-recovery", "/bidang-praktik/employment", "/bidang-praktik/intellectual-property",
  "/bidang-praktik/corporate-retainer", "/bidang-praktik/perceraian-hukum-keluarga",
  "/bidang-praktik/kredit-macet", "/bidang-praktik/lelang", "/glosarium", "/faq",
  "/profesional/ook-mufrohim", "/insight", "/kontak", "/kebijakan-privasi",
];
const unresolved = ["[PERLU DATA", "[VERIFIKASI", "[KONFIRMASI"];
const forbidden = [
  ["winrate", /winrate/i], ["terbaik", /terbaik/i],
  ["nomor 1", /\bnomor\s+1\b(?!\s+tahun\s+\d{4})/i], ["nomor satu", /nomor\s+satu/i],
  ["pasti menang", /pasti\s+menang/i], ["dijamin", /dijamin/i], ["garansi", /garansi/i],
  ["termurah", /termurah/i], ["tarif", /\btarif\b/i], ["testimoni", /testimoni/i],
];
const ownServer = !process.env.PUBLIC_CONTENT_BASE_URL;
const base = (process.env.PUBLIC_CONTENT_BASE_URL || "http://127.0.0.1:3175").replace(/\/$/, "");
let server;

if (ownServer) {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3175"], { stdio: "ignore", windowsHide: true });
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Next server exited with code ${server.exitCode}`);
    try { const response = await fetch(`${base}/`); if (response.ok) { ready = true; break; } } catch {}
    await delay(500);
  }
  if (!ready) { server.kill(); throw new Error("Timed out waiting for the production server."); }
}

const failures = [];
try {
  for (const route of paths) {
    let response;
    try { response = await fetch(`${base}${route}`, { redirect: "follow" }); }
    catch (error) { failures.push(`${route} request failed: ${error instanceof Error ? error.message : "network error"}`); continue; }
    if (!response.ok) { failures.push(`${route} returned HTTP ${response.status}`); continue; }
    const html = await response.text();
    for (const marker of unresolved) if (html.includes(marker)) failures.push(`${route} contains unresolved marker ${marker}`);
    for (const [label, pattern] of forbidden) if (pattern.test(html)) failures.push(`${route} contains prohibited promotional term: ${label}`);
  }
} finally {
  if (server && server.exitCode === null) server.kill();
}

if (failures.length) {
  console.error("Public content gate failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Public content gate passed: checked ${paths.length} rendered public routes; no unresolved markers or prohibited terms.`);
}
