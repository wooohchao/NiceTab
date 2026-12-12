import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const dir = path.join(root, 'entrypoints/options/opendesign');
const manifest = JSON.parse(readFileSync(path.join(dir, 'source-manifest.json'), 'utf8'));
const digest = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const failures = [];
for (const entry of manifest.styles) {
  if (digest(path.join(dir, entry.file)) !== entry.sha256) failures.push(entry.file);
}
for (const entry of [...manifest.scripts, ...(manifest.resources || [])]) {
  if (digest(path.join(root, entry.file)) !== entry.sha256) failures.push(entry.file);
}
const imports = [...readFileSync(path.join(dir, 'index.css'), 'utf8').matchAll(/@import "\.\/(.*?)"/g)].map(m => m[1]);
if (JSON.stringify(imports) !== JSON.stringify(manifest.styles.map(e => e.file))) failures.push('stylesheet order');
if (failures.length) throw new Error(`OpenDesign source changed: ${failures.join(', ')}`);
console.log(`OpenDesign source verified: ${manifest.styles.length} original stylesheets, ${manifest.scripts.length} presentation script, exact stylesheet order.`);
