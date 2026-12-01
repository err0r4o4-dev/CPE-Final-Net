// Searches extracted slide text (.extract/*.txt) for keywords and prints page hits.
// Usage: node scripts/search-slides.mjs "term1" "term2" ...
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), '.extract');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.txt') && !f.startsWith('Final'));
const docs = files.map((f) => {
  const raw = fs.readFileSync(path.join(dir, f), 'utf8');
  const pages = raw.split(/=== PAGE (\d+) ===\n/).slice(1);
  const map = [];
  for (let i = 0; i < pages.length; i += 2) map.push({ n: Number(pages[i]), t: pages[i + 1].toLowerCase() });
  return { f, map };
});
for (const term of process.argv.slice(2)) {
  const t = term.toLowerCase();
  const hits = [];
  for (const d of docs) {
    const ps = d.map.filter((p) => p.t.includes(t)).map((p) => p.n);
    if (ps.length) hits.push(`${d.f.slice(0, 22)}:[${ps.join(',')}]`);
  }
  console.log(`${term} => ${hits.join('  ') || 'NONE'}`);
}
