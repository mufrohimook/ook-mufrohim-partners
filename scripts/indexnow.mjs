import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = JSON.parse(await readFile(path.join(root, 'seo.config.json'), 'utf8')).siteUrl.replace(/\/$/, '');
const xml = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const keyFile = (await readdir(root)).find(name => /^[a-f0-9]{32}\.txt$/.test(name));
if (!keyFile) throw new Error('IndexNow key file was not found.');
const key = keyFile.slice(0, -4);
const dryRun = !process.argv.includes('--send');
const payload = { host: new URL(site).host, key, keyLocation: `${site}/${keyFile}`, urlList: urls };
if (dryRun) { console.log(JSON.stringify(payload, null, 2)); console.log('Dry run only. Use --send after deployment to submit.'); }
else {
  const response = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload) });
  console.log(`IndexNow response: HTTP ${response.status}`);
  if (!response.ok) process.exitCode = 1;
}
