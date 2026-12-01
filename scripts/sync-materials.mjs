// Copies the workspace PDFs into public/materials/<documentId>.pdf for LOCAL use.
// Source PDFs are never modified. public/materials is git-ignored and
// docker-ignored by default so copyrighted documents are not committed or shipped.
// Usage: node scripts/sync-materials.mjs [--source <dir>]
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcArg = process.argv.indexOf('--source');
const sourceDir = srcArg > 0 ? path.resolve(process.argv[srcArg + 1]) : root;
const outDir = path.join(root, 'public', 'materials');

// Keep in sync with src/data/documents.ts (validated by tests/data).
const MAP = {
  'final-exam': 'Final-Net ตรวจแล้ว.pdf',
  'chapter-20': 'Chapter 20_NetworkLayerIP)AfterMidterm.pdf',
  'chapter-21': 'Chapter 21_RoutingProtocol).pdf',
  'chapter-22': 'Chapter 22_TransportProtocol).pdf',
  'chapter-24': 'Chapter 24_ClientServer).pdf',
  'chapter-25': 'Chapter 25_DNS).pdf',
  'chapter-26': 'Chapter 26_SMT-FTPFinal).pdf',
  'chapter-27': 'newChapter 27_2_HTTP-WWW.pdf',
  'chapter-30': 'newChapter 27 OKCrytography.pdf',
  'chapter-29': 'Chapter 29_Cyber_Attack_Lifecycle.pdf',
};

function findFile(dir, name) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'public', '.extract'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const hit = findFile(p, name);
      if (hit) return hit;
    } else if (e.name.normalize('NFC') === name.normalize('NFC')) return p;
  }
  return null;
}

fs.mkdirSync(outDir, { recursive: true });
let ok = 0;
for (const [id, name] of Object.entries(MAP)) {
  const src = findFile(sourceDir, name);
  const dest = path.join(outDir, `${id}.pdf`);
  if (!src) {
    console.warn(`MISSING  ${id}  <- ${name}`);
    continue;
  }
  const same = fs.existsSync(dest) && fs.statSync(dest).size === fs.statSync(src).size;
  if (!same) fs.copyFileSync(src, dest);
  console.log(`${same ? 'UP-TO-DATE' : 'COPIED   '} ${id}.pdf`);
  ok++;
}
console.log(`\n${ok}/${Object.keys(MAP).length} documents available in public/materials/`);
