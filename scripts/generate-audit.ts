// Generates docs/CONTENT_AUDIT.md from the validated question bank.
// Usage: npx tsx scripts/generate-audit.ts
import fs from 'node:fs';
import path from 'node:path';
import { questions } from '../src/data/questions/index.ts';
import { chapters, documents, documentById } from '../src/data/documents.ts';
import { CHOICE_LABELS } from '../src/data/schema.ts';

const L = (c: string | null) => (c ? CHOICE_LABELS[c as keyof typeof CHOICE_LABELS] : '—');
const count = (f: (q: (typeof questions)[number]) => boolean) => questions.filter(f).length;

const lines: string[] = [];
lines.push('# Content Audit Report — CPE330 Final Exam', '');
lines.push('> สร้างอัตโนมัติจาก `src/data/questions` ด้วย `npx tsx scripts/generate-audit.ts` (ห้ามแก้ไขด้วยมือ)', '');
lines.push('## 1. Method', '');
lines.push(
  '- ข้อสอบ `Final-Net ตรวจแล้ว.pdf` (9 หน้า) เป็นภาพสแกน ข้อความที่ PDF text layer ให้มาเป็นเพียงลายมือ/คำอธิบายบางส่วน จึงถอดโจทย์และตัวเลือกจาก **ภาพหน้าเอกสารที่เรนเดอร์ที่ 2x** ทีละหน้า (ไม่ได้ใช้ OCR อัตโนมัติ)',
  '- เฉลยต้นฉบับอ่านจากเครื่องหมายกากบาท/วงกลมและไฮไลต์สีชมพูบนตัวเลือก',
  '- เลขหน้าที่เขียนกำกับ (เช่น "Page 384") คือ **หน้าหนังสือเรียน** เก็บแยกในฟิลด์ `textbookPage` ไม่นำไปใช้เป็นหน้า PDF',
  '- ตรวจคำตอบกับสไลด์: ดึงข้อความทุกหน้าด้วย pdf.js และเรนเดอร์สไลด์ที่เป็นภาพเพื่ออ่านแผนภาพ (เช่น Figure 20.13, 20.14, 20.15, 22.2, 22.5, 26.15) เลขหน้าอ้างอิงเป็น **หน้า PDF แบบ 1-based** ของไฟล์สไลด์',
  '- ความรู้ที่ไม่ได้มาจากสไลด์ถูกแยกไว้ในฟิลด์ `supplementary` และแสดงในแอปเป็น "ความรู้เพิ่มเติม (นอกสไลด์)"',
  '- ข้อ 81–100 เป็นข้อสอบเพิ่มเติม (Cryptography, Cyber Attack Lifecycle) ไม่อยู่ในไฟล์ข้อสอบ ไม่มีเฉลยต้นฉบับ เฉลยตรวจกับสไลด์ที่เรนเดอร์เป็นภาพ',
  '- Schema (Zod) และ unit test ตรวจ: 80 ข้อต้นฉบับ + 20 ข้อเพิ่มเติม, ID ไม่ซ้ำ, 5 ตัวเลือก, เฉลยอ้างถึง choice ที่มีอยู่, หน้าอ้างอิงอยู่ในขอบเขต PDF',
  '',
);
lines.push('## 2. Summary', '');
lines.push('| รายการ | จำนวน |', '|---|---|');
lines.push(`| ข้อสอบที่ถอดได้ | ${questions.filter((q) => q.examPage !== null).length} / 80 |`);
lines.push(`| ข้อสอบเพิ่มเติม (ข้อ 81+, ไม่อยู่ในไฟล์ข้อสอบ) | ${questions.filter((q) => q.examPage === null).length} |`);
lines.push(`| verified | ${count((q) => q.status === 'verified')} |`);
lines.push(`| verified_with_note | ${count((q) => q.status === 'verified_with_note')} |`);
lines.push(`| needs_review | ${count((q) => q.status === 'needs_review')} |`);
lines.push(`| อ้างอิงสไลด์ครบ (found) | ${count((q) => q.referenceStatus === 'found')} |`);
lines.push(`| อ้างอิงได้บางส่วน (partial) | ${count((q) => q.referenceStatus === 'partial')} |`);
lines.push(`| reference_not_found | ${count((q) => q.referenceStatus === 'reference_not_found')} |`);
lines.push(
  `| เฉลยต้นฉบับ ≠ เฉลยที่ตรวจ | ${count((q) => !!q.originalAnswer && !!q.verifiedAnswer && q.originalAnswer !== q.verifiedAnswer)} |`,
);
lines.push('');

lines.push('## 3. Items requiring attention', '');
for (const q of questions.filter((x) => x.status !== 'verified' || x.referenceStatus !== 'found')) {
  lines.push(`### ข้อ ${q.number} — \`${q.status}\` / \`${q.referenceStatus}\``, '');
  lines.push(`- โจทย์: ${q.text}`);
  lines.push(`- เฉลยต้นฉบับ: ${L(q.originalAnswer)} · เฉลยที่ตรวจ: ${L(q.verifiedAnswer)}`);
  if (q.auditNote) lines.push(`- หมายเหตุ: ${q.auditNote}`);
  if (q.supplementary) lines.push(`- นอกสไลด์: ${q.supplementary}`);
  lines.push('');
}

lines.push('## 4. Full inventory', '');
lines.push('| ข้อ | บท | หัวข้อ | หน้าข้อสอบ | หน้าหนังสือ | ต้นฉบับ | ตรวจแล้ว | สถานะ | อ้างอิง (ไฟล์ · หน้า PDF) |');
lines.push('|---|---|---|---|---|---|---|---|---|');
for (const q of questions) {
  const ch = chapters.find((c) => c.id === q.chapterId)!;
  const refs = q.references.length
    ? q.references.map((r) => `${documentById(r.documentId)!.chapterLabel} · ${r.page}`).join('<br>')
    : 'reference_not_found';
  lines.push(
    `| ${q.number} | ${ch.number} | ${q.topic} | ${q.examPage ?? 'เพิ่มเติม'} | ${q.textbookPage ?? '—'} | ${L(q.originalAnswer)} | ${L(q.verifiedAnswer)} | ${q.status} | ${refs} |`,
  );
}
lines.push('');

lines.push('## 5. Document inventory', '');
lines.push('| Document ID | ไฟล์ต้นฉบับ | ชื่อบทจากเนื้อหา | หน้า | ขนาด | Text layer | หมายเหตุ |');
lines.push('|---|---|---|---|---|---|---|');
for (const d of documents)
  lines.push(
    `| \`${d.id}\` | ${d.sourceFile} | ${d.chapterLabel}: ${d.title} | ${d.pageCount} | ${(d.sizeBytes / 1048576).toFixed(1)} MB | ${d.textLayer} | ${d.note ?? ''} |`,
  );
lines.push('');
lines.push(
  'ข้อสังเกต: ไม่มีข้อสอบปลายภาคข้อใดมาจาก Chapter 24 (Client-Server), Chapter 30 (Cryptography) หรือ Chapter 29 (Cyber Attack Lifecycle) เอกสารเหล่านี้แสดงในหน้าเอกสารประกอบเท่านั้น',
  '',
);

const out = path.resolve('docs/CONTENT_AUDIT.md');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join('\n'));
console.log(`wrote ${out}`);
