import type { ChoiceId, Question, Reference } from '../schema';
import { CHOICE_IDS } from '../schema';
import raw from './extra-101-205.json';
import { extraChoiceExplanations } from './extra-choice-explanations';

/**
 * Separate practice set 101–205 ("แนวข้อสอบเพิ่มเติม: หัวข้อที่ยังขาด").
 * Source: CPE330_supplementary_101-205.json supplied by the user, kept verbatim in
 * extra-101-205.json and converted here. Not part of the original exam nor the main 100.
 */
const THAI_TO_ID: Record<string, ChoiceId> = { ก: 'a', ข: 'b', ค: 'c', ง: 'd', จ: 'e' };

/** JSON chapter labels → app chapter ids. "28" = Cryptography, shown in the app as Chapter 30. */
const CHAPTER: Record<string, string> = {
  '20': 'ch20',
  '21': 'ch21',
  '22': 'ch22',
  '24': 'ch24',
  '25': 'ch25',
  '26': 'ch26',
  '27': 'ch27',
  '28': 'ch30',
  '29': 'ch29',
  subnet: 'ch20',
};

/** Source file names → document ids. The exam PDF is not a lecture document, so it is not referenced. */
const DOC: Record<string, string | undefined> = {
  'Chapter 20_NetworkLayerIP)AfterMidterm.pdf': 'chapter-20',
  'Chapter 21_RoutingProtocol).pdf': 'chapter-21',
  'Chapter 22_TransportProtocol).pdf': 'chapter-22',
  'Chapter 24_ClientServer).pdf': 'chapter-24',
  'Chapter 25_DNS).pdf': 'chapter-25',
  'Chapter 26_SMT-FTPFinal).pdf': 'chapter-26',
  'newChapter 27_2_HTTP-WWW.pdf': 'chapter-27',
  'newChapter 27 OKCrytography.pdf': 'chapter-30',
  'Chapter 29_Cyber_Attack_Lifecycle.pdf': 'chapter-29',
};

interface RawQuestion {
  id: number;
  chapter: string;
  topic: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  answer: string;
  explanation: string;
  references: { file: string; pdfPages: number[]; pageLabel: string }[];
}

/** One reference per contiguous page run, pointing at the first page of the run. */
function toRefs(q: RawQuestion): Reference[] {
  const out: Reference[] = [];
  for (const ref of q.references) {
    const documentId = DOC[ref.file];
    if (!documentId) continue;
    const pages = [...ref.pdfPages].sort((a, b) => a - b);
    let start = pages[0]!;
    for (let i = 1; i <= pages.length; i++) {
      if (i < pages.length && pages[i] === pages[i - 1]! + 1) continue;
      const end = pages[i - 1]!;
      out.push({
        documentId,
        page: start,
        evidence: `${q.topic} — สไลด์หน้า ${start === end ? start : `${start}–${end}`}`,
      });
      if (i < pages.length) start = pages[i]!;
    }
  }
  return out;
}

const AUDIT = 'ข้อสอบจำลองจากชุดเพิ่มเติม (ไม่ใช่ข้อสอบจริง) เฉลยและหน้าอ้างอิงมาจากไฟล์ที่ได้รับ ยังไม่ได้ตรวจทีละหน้ากับสไลด์';

function convert(q: RawQuestion): Question {
  const key = THAI_TO_ID[q.correctOptionId]!;
  const refs = toRefs(q);
  const isSubnet = q.chapter === 'subnet';
  const explanations = extraChoiceExplanations[q.id];
  const choiceExplanations = {} as Record<ChoiceId, string>;
  CHOICE_IDS.forEach((id, idx) => {
    const text = q.options[idx]!.text;
    choiceExplanations[id] =
      explanations?.[idx] ?? (id === key ? `${text} — ตรงกับสิ่งที่โจทย์ถาม` : `${text} — จึงไม่ใช่คำตอบของข้อนี้`);
  });
  return {
    id: `q${q.id}`,
    number: q.id,
    bank: 'extra',
    chapterId: CHAPTER[q.chapter]!,
    topic: isSubnet ? `Subnetting — ${q.topic}` : q.topic,
    text: q.question,
    choices: CHOICE_IDS.map((id, idx) => ({ id, text: q.options[idx]!.text })),
    originalAnswer: null,
    verifiedAnswer: key,
    status: 'verified_with_note',
    explanation: q.explanation,
    choiceExplanations,
    keyConcept: `${q.topic}: ${q.answer}`,
    examPage: null,
    textbookPage: null,
    references: refs,
    referenceStatus: refs.length ? 'found' : 'reference_not_found',
    supplementary: isSubnet
      ? 'การคำนวณ subnet mask ไม่มีในสไลด์ที่ได้รับ ข้อนี้ทำตามรูปแบบข้อ 72–76 (หน้า 9 ของข้อสอบเดิม)'
      : undefined,
    auditNote: AUDIT,
  };
}

export const extraSet = { title: raw.title, note: raw.note };
export const extraRaw = raw.questions as RawQuestion[];
export const extra: Question[] = extraRaw.map(convert);
