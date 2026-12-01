import type { ChoiceId, Question, Reference, VerificationStatus } from '../schema';
import { CHOICE_IDS } from '../schema';

/** A reusable 5-option set: [text, neutral definition] per option, in original order. */
export type ChoiceSet = readonly (readonly [string, string])[];

export const SETS = {
  netLayer: [
    ['ARP', 'ARP (Address Resolution Protocol) ใช้หา MAC Address จาก IPv4 Address ภายใน LAN'],
    ['IP', 'IP (Internet Protocol) โปรโตคอลหลักของชั้น Network กำหนดที่อยู่และส่ง datagram แบบ connectionless'],
    ['MTU', 'MTU (Maximum Transmission Unit) คือขนาดข้อมูลสูงสุดที่ชั้น Data Link ห่อหุ้มได้ในหนึ่งเฟรม ไม่ใช่โปรโตคอล'],
    ['ICMP', 'ICMP (Internet Control Message Protocol) ส่งข้อความรายงานข้อผิดพลาดและข้อความ query เช่น ping'],
    ['TTL', 'TTL (Time To Live) เป็นฟิลด์ 8 บิตใน IP header จำกัดอายุของ datagram ไม่ใช่โปรโตคอล'],
  ],
  icmpMsg: [
    ['Source-quench', 'Source-quench แจ้งต้นทางเมื่อเกิดความหนาแน่น (traffic congestion)'],
    ['Time-exceeded', 'Time-exceeded แจ้งเมื่อ TTL หมดหรือประกอบ fragment ไม่ทันเวลา'],
    ['Parameter problem', 'Parameter problem แจ้งเมื่อ header ของ datagram ผิดพลาด'],
    ['Redirection', 'Redirection แจ้งโฮสต์ต้นทางให้ปรับตารางเส้นทางไปยังเราเตอร์ที่ดีกว่า'],
    ['Echo-request และ echo-reply', 'Echo-request/echo-reply เป็นข้อความ query ใช้ทดสอบการเชื่อมต่อ (ping)'],
  ],
  bits: [
    ['16 บิท', '16 บิต'],
    ['32 บิท', '32 บิต คือขนาด address ของ IPv4'],
    ['64 บิท', '64 บิต'],
    ['128 บิท', '128 บิต คือขนาด address ของ IPv6'],
    ['256 บิท', '256 บิต'],
  ],
  cast: [
    ['Unicasting', 'Unicasting การส่งแบบหนึ่งต่อหนึ่ง (one-to-one) ไปยังปลายทางที่ระบุ'],
    ['Multicasting', 'Multicasting การส่งแบบหนึ่งต่อกลุ่ม ไปเฉพาะสมาชิกกลุ่มที่กำหนด'],
    ['Broadcasting', 'Broadcasting การส่งแบบหนึ่งต่อทั้งหมด ไม่เจาะจงผู้รับ'],
    ['Flooding', 'Flooding การส่งต่อแพ็กเก็ตออกทุกพอร์ต เป็นเทคนิคการส่งต่อ ไม่ใช่รูปแบบการสื่อสาร'],
    ['Time Out', 'Time Out การหมดเวลารอ ไม่ใช่รูปแบบการกระจายข้อมูล'],
  ],
  routing: [
    ['Metric', 'Metric ค่าที่ใช้วัดและเลือกเส้นทาง (RIP = hop count, OSPF = cost, BGP = policy)'],
    ['AS', 'AS (Autonomous System) กลุ่มเครือข่ายและเราเตอร์ภายใต้การบริหารเดียวกัน'],
    ['RIP', 'RIP โปรโตคอลภายใน AS แบบ Distance Vector ใช้จำนวน hop เป็น metric'],
    ['OSPF', 'OSPF โปรโตคอลภายใน AS แบบ Link State แบ่ง AS เป็น area'],
    ['BGP', 'BGP โปรโตคอลระหว่าง AS แบบ Path Vector'],
  ],
  multicast: [
    ['IGMP', 'IGMP โปรโตคอลจัดการสมาชิกกลุ่ม multicast ระหว่างโฮสต์กับเราเตอร์'],
    ['Source-based tree', 'Source-based tree ต้นไม้ที่กำหนดโดยคู่ (source, group)'],
    ['Group-based tree', 'Group-shared tree ต้นไม้เดียวที่กำหนดโดยกลุ่ม ใช้ร่วมกันทุกผู้ส่ง'],
    ['RPF', 'RPF (Reverse Path Forwarding) ส่งต่อเฉพาะแพ็กเก็ตที่มาตามเส้นทางสั้นที่สุดจากต้นทาง ป้องกัน loop'],
    ['MOSPF', 'MOSPF (Multicast OSPF) ส่วนขยายของ OSPF สำหรับ multicast'],
  ],
  transport: [
    ['UDP', 'UDP โปรโตคอลชั้น Transport แบบ connectionless ไม่น่าเชื่อถือ ไม่มี flow/error control'],
    ['TCP', 'TCP โปรโตคอลชั้น Transport แบบ connection-oriented เชื่อถือได้'],
    ['UDP และ TCP', 'UDP และ TCP ทั้งสองโปรโตคอลของชั้น Transport'],
    ['Well-known port number', 'Well-known port หมายเลขพอร์ตมาตรฐาน (0–1023) กำหนดโดย IANA'],
    ['Ephemeral port number', 'Ephemeral port หมายเลขพอร์ตชั่วคราวที่สุ่มให้ฝั่ง client'],
  ],
  socket: [
    ['Socket', 'Socket address คือการรวม IP Address กับ Port Number'],
    ['Flow control', 'Flow control การควบคุมอัตราการส่งข้อมูลไม่ให้เกินที่ผู้รับรับได้'],
    ['Checksum', 'Checksum ฟิลด์ตรวจสอบความถูกต้องของข้อมูล'],
    ['Connectionless', 'Connectionless การสื่อสารโดยไม่สร้างการเชื่อมต่อก่อน'],
    ['Connection-oriented', 'Connection-oriented การสื่อสารที่สร้างการเชื่อมต่อก่อนส่งข้อมูล'],
  ],
  dns: [
    ['Client-Server', 'Client-Server รูปแบบการสื่อสารที่ client ร้องขอและ server ตอบกลับ'],
    ['Tree Structure', 'Tree Structure โครงสร้างแบบลำดับชั้น (hierarchical name space)'],
    ['Primary Server', 'Primary server เก็บไฟล์ของโซน และสร้าง บำรุงรักษา อัปเดตข้อมูลโซน'],
    ['Secondary Server', 'Secondary server โหลดข้อมูลโซนจาก primary server ไม่ได้สร้างหรือแก้ไขเอง'],
    ['FQDN', 'FQDN (Fully Qualified Domain Name) ชื่อเต็มที่ลงท้ายด้วย root (จุดว่าง)'],
  ],
  count: [
    ['1', '1 กลุ่ม'],
    ['2', '2 กลุ่ม'],
    ['3', '3 กลุ่ม: generic, country และ inverse domain'],
    ['4', '4 กลุ่ม'],
    ['5', '5 กลุ่ม'],
  ],
  resolve: [
    ['DNS Client', 'DNS Client (resolver) ผู้ส่งคำขอแปลงชื่อ'],
    ['Query และ Response', 'Query และ Response คือข้อความสองชนิดของ DNS'],
    ['PQDN', 'PQDN (Partially Qualified Domain Name) ชื่อที่ไม่ได้สิ้นสุดที่ root'],
    ['Iterative resolution', 'Iterative resolution เซิร์ฟเวอร์ตอบที่อยู่เซิร์ฟเวอร์ถัดไป ให้ client ถามซ้ำเอง'],
    ['Recursive resolution', 'Recursive resolution เซิร์ฟเวอร์ถามต่อแทน client จนได้คำตอบสุดท้าย'],
  ],
  mail: [
    ['SMTP', 'SMTP (Simple Mail Transfer Protocol) โปรโตคอลส่งอีเมลระหว่าง MTA'],
    ['UA', 'UA (User Agent) โปรแกรมฝั่งผู้ใช้ เตรียม เขียน อ่าน และจัดการข้อความ'],
    ['MTA', 'MTA (Mail Transfer Agent) ทำหน้าที่ส่งต่ออีเมลผ่านอินเทอร์เน็ต'],
    ['MIME', 'MIME ส่วนขยายให้ SMTP ส่งข้อมูลที่ไม่ใช่ ASCII เช่น ภาพ เสียง วิดีโอ'],
    ['FTP', 'FTP (File Transfer Protocol) โอนไฟล์ระหว่างเครื่องผ่าน TCP'],
  ],
  web: [
    ['HTTP', 'HTTP โปรโตคอลเข้าถึงข้อมูลบน WWW ผ่าน TCP port 80'],
    ['WWW', 'WWW บริการแบบกระจายของเอกสารที่เชื่อมโยงกันทั่วโลก'],
    ['BROWSER', 'Browser โปรแกรมฝั่ง client ที่แปลความหมายและแสดงผล web document'],
    ['WEB DOCUMENT', 'Web document แบ่งเป็น static, dynamic และ active'],
    ['CGI', 'CGI (Common Gateway Interface) มาตรฐานสร้าง dynamic document ฝั่ง server'],
  ],
  lang: [
    ['PHP', 'PHP ภาษาสคริปต์ฝั่ง server'],
    ['PERL', 'Perl ภาษาสคริปต์ ใช้เขียน CGI ได้'],
    ['JAVA', 'Java ใช้สร้าง applet ซึ่งเป็น active document'],
    ['CSS', 'CSS ภาษากำหนดรูปแบบการแสดงผล ไม่ใช่ภาษาโปรแกรม'],
    ['PYTHON', 'Python ภาษาโปรแกรมทั่วไป ไม่ได้ใช้สร้าง applet'],
  ],
  doc: [
    ['Active Document', 'Active document ส่งจาก server ไปประมวลผลที่ browser ฝั่ง client (เช่น Java applet)'],
    ['Binary Code', 'Binary code รหัสเครื่อง ไม่ใช่ประเภทของ web document'],
    ['Dynamic Document', 'Dynamic document สร้างโดย web server ทุกครั้งที่มีการร้องขอ (เช่น CGI)'],
    ['URL', 'URL มาตรฐานระบุตำแหน่งทรัพยากรบนอินเทอร์เน็ต'],
    ['HTML', 'HTML ภาษามาร์กอัปสำหรับสร้างหน้าเว็บ (static document)'],
  ],
} as const satisfies Record<string, ChoiceSet>;

export interface QInput {
  n: number;
  ch: string;
  topic: string;
  text: string;
  set: ChoiceSet;
  /** 1-based index letter of the marked answer, or null. */
  orig: ChoiceId | null;
  ver: ChoiceId | null;
  status?: VerificationStatus;
  why: string;
  /** Per-choice overrides of the auto-generated choice explanation. */
  notes?: Partial<Record<ChoiceId, string>>;
  concept: string;
  /** null = supplementary question that is not part of the exam PDF. */
  examPage: number | null;
  book: number | null;
  refs: Reference[];
  refStatus?: 'found' | 'partial' | 'reference_not_found';
  extra?: string;
  audit?: string;
}

export function q(i: QInput): Question {
  const key = i.ver ?? i.orig;
  const choiceExplanations = {} as Record<ChoiceId, string>;
  CHOICE_IDS.forEach((id, idx) => {
    const def = i.set[idx]![1];
    choiceExplanations[id] =
      i.notes?.[id] ?? (id === key ? `${def} — ตรงกับสิ่งที่โจทย์ถาม` : `${def} — จึงไม่ใช่คำตอบของข้อนี้`);
  });
  return {
    id: `q${String(i.n).padStart(2, '0')}`,
    number: i.n,
    bank: 'main',
    chapterId: i.ch,
    topic: i.topic,
    text: i.text,
    choices: CHOICE_IDS.map((id, idx) => ({ id, text: i.set[idx]![0] })),
    originalAnswer: i.orig,
    verifiedAnswer: i.ver,
    status: i.status ?? 'verified',
    explanation: i.why,
    choiceExplanations,
    keyConcept: i.concept,
    examPage: i.examPage,
    textbookPage: i.book,
    references: i.refs,
    referenceStatus: i.refStatus ?? (i.refs.length ? 'found' : 'reference_not_found'),
    supplementary: i.extra,
    auditNote: i.audit,
  };
}

export const r = (documentId: string, page: number, evidence: string): Reference => ({ documentId, page, evidence });
