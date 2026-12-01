// Extracts per-page text from every PDF in the workspace root and renders
// selected pages to PNG for visual inspection. Read-only on source PDFs.
// Usage: node scripts/extract-pdfs.mjs [--render <file> <pages|all> <scale>]
import fs from 'node:fs';
import path from 'node:path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const root = process.cwd();
const outDir = path.join(root, '.extract');
fs.mkdirSync(outDir, { recursive: true });

function findPdfs(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', '.extract', 'dist', 'public'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...findPdfs(p));
    else if (e.name.toLowerCase().endsWith('.pdf')) out.push(p);
  }
  return out;
}

async function load(file) {
  const data = new Uint8Array(fs.readFileSync(file));
  return getDocument({ data, disableFontFace: true, useSystemFonts: false, verbosity: 0 }).promise;
}

async function extractText(file) {
  const doc = await load(file);
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    let s = '';
    for (const it of tc.items) s += it.str + (it.hasEOL ? '\n' : ' ');
    pages.push(s.replace(/[ \t]+/g, ' ').trim());
  }
  return { numPages: doc.numPages, pages };
}

async function render(file, pageSpec, scale) {
  const { createCanvas } = await import('@napi-rs/canvas');
  class NapiCanvasFactory {
    create(w, h) {
      const canvas = createCanvas(w, h);
      return { canvas, context: canvas.getContext('2d') };
    }
    reset(cc, w, h) {
      cc.canvas.width = w;
      cc.canvas.height = h;
    }
    destroy(cc) {
      cc.canvas.width = 0;
      cc.canvas.height = 0;
    }
  }
  const data = new Uint8Array(fs.readFileSync(file));
  const doc = await getDocument({
    data,
    verbosity: 0,
    CanvasFactory: NapiCanvasFactory,
    standardFontDataUrl: path.join(root, 'node_modules/pdfjs-dist/standard_fonts') + path.sep,
  }).promise;
  const list =
    pageSpec === 'all'
      ? Array.from({ length: doc.numPages }, (_, i) => i + 1)
      : pageSpec.split(',').flatMap((r) => {
          const [a, b] = r.split('-').map(Number);
          return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a];
        });
  const base = path.basename(file, '.pdf').replace(/[^\w-]+/g, '_');
  for (const n of list) {
    const page = await doc.getPage(n);
    const vp = page.getViewport({ scale });
    const canvas = createCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const out = path.join(outDir, `${base}_p${n}.png`);
    fs.writeFileSync(out, canvas.toBuffer('image/png'));
    console.log(out);
  }
}

const args = process.argv.slice(2);
if (args[0] === '--render') {
  await render(path.resolve(args[1]), args[2] ?? 'all', Number(args[3] ?? 2));
} else {
  const inventory = [];
  for (const f of findPdfs(root)) {
    const rel = path.relative(root, f);
    const { numPages, pages } = await extractText(f);
    const chars = pages.reduce((a, p) => a + p.length, 0);
    inventory.push({ file: rel, numPages, textChars: chars, bytes: fs.statSync(f).size });
    const txt = pages.map((p, i) => `=== PAGE ${i + 1} ===\n${p}`).join('\n\n');
    fs.writeFileSync(path.join(outDir, rel.replace(/[^\w.-]+/g, '_') + '.txt'), txt);
  }
  fs.writeFileSync(path.join(outDir, 'inventory.json'), JSON.stringify(inventory, null, 2));
  console.table(inventory);
}
