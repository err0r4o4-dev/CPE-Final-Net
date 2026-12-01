import type { Chapter, StudyDocument } from './schema';

/**
 * Document manifest. IDs are stable and decoupled from file names.
 * Page counts and sizes were measured with scripts/extract-pdfs.mjs.
 * Titles were checked against each PDF's own title slide (not the file name).
 */
export const documents: StudyDocument[] = [
  {
    id: 'final-exam',
    title: 'ข้อสอบปลายภาค CPE330 (ฉบับตรวจแล้ว)',
    chapterLabel: 'Final Exam',
    sourceFile: 'Final-Net ตรวจแล้ว.pdf',
    pageCount: 9,
    sizeBytes: 2430711,
    kind: 'exam',
    textLayer: 'partial',
    note: 'ภาพสแกนพร้อมไฮไลต์และลายมือ ข้อความโจทย์ถอดจากภาพหน้าเอกสาร',
  },
  {
    id: 'chapter-20',
    title: 'Network Layer Protocols: ARP, IPv4, ICMPv4, IPv6, and ICMPv6',
    chapterLabel: 'Chapter 20',
    sourceFile: 'Chapter 20_NetworkLayerIP)AfterMidterm.pdf',
    pageCount: 45,
    sizeBytes: 29126832,
    kind: 'lecture',
    textLayer: 'partial',
  },
  {
    id: 'chapter-21',
    title: 'Unicast and Multicast Routing: Routing Protocols',
    chapterLabel: 'Chapter 21',
    sourceFile: 'Chapter 21_RoutingProtocol).pdf',
    pageCount: 99,
    sizeBytes: 10466597,
    kind: 'lecture',
    textLayer: 'partial',
  },
  {
    id: 'chapter-22',
    title: 'Process-to-Process Delivery: UDP and TCP',
    chapterLabel: 'Chapter 22',
    sourceFile: 'Chapter 22_TransportProtocol).pdf',
    pageCount: 74,
    sizeBytes: 20778085,
    kind: 'lecture',
    textLayer: 'partial',
  },
  {
    id: 'chapter-24',
    title: 'Client-Server Model: Socket Interface',
    chapterLabel: 'Chapter 24',
    sourceFile: 'Chapter 24_ClientServer).pdf',
    pageCount: 15,
    sizeBytes: 566320,
    kind: 'lecture',
    textLayer: 'partial',
  },
  {
    id: 'chapter-25',
    title: 'Domain Name System',
    chapterLabel: 'Chapter 25',
    sourceFile: 'Chapter 25_DNS).pdf',
    pageCount: 46,
    sizeBytes: 38433209,
    kind: 'lecture',
    textLayer: 'partial',
  },
  {
    id: 'chapter-26',
    title: 'SMTP and FTP',
    chapterLabel: 'Chapter 26',
    sourceFile: 'Chapter 26_SMT-FTPFinal).pdf',
    pageCount: 39,
    sizeBytes: 27936092,
    kind: 'lecture',
    textLayer: 'partial',
  },
  {
    id: 'chapter-27',
    title: 'WWW and HTTP',
    chapterLabel: 'Chapter 27',
    sourceFile: 'newChapter 27_2_HTTP-WWW.pdf',
    pageCount: 44,
    sizeBytes: 14233411,
    kind: 'lecture',
    textLayer: 'partial',
  },
  {
    id: 'chapter-30',
    title: 'Cryptography',
    chapterLabel: 'Chapter 30',
    sourceFile: 'newChapter 27 OKCrytography.pdf',
    pageCount: 31,
    sizeBytes: 18611335,
    kind: 'lecture',
    textLayer: 'partial',
    note: 'ชื่อไฟล์ระบุ "Chapter 27" แต่สไลด์ชื่อเรื่องภายในเอกสารระบุ "Chapter 30 Cryptography"',
  },
  {
    id: 'chapter-29',
    title: 'Cyber Attack Lifecycle (Pegasus case study)',
    chapterLabel: 'Chapter 29',
    sourceFile: 'Chapter 29_Cyber_Attack_Lifecycle.pdf',
    pageCount: 48,
    sizeBytes: 117885099,
    kind: 'lecture',
    textLayer: 'image-only',
    note: 'ไฟล์ขนาดใหญ่ (~118 MB) และเป็นภาพเกือบทั้งหมด การเปิดครั้งแรกอาจใช้เวลานาน',
  },
];

export const chapters: Chapter[] = [
  {
    id: 'ch20',
    number: 20,
    title: 'Network Layer: ARP, IP, ICMP',
    titleTh: 'ชั้นเครือข่าย ARP, IPv4/IPv6, ICMP',
    documentId: 'chapter-20',
    summary:
      'ARP แปลง IP เป็น MAC (request แบบ broadcast, reply แบบ unicast), IP เป็นโปรโตคอลหลักแบบ datagram, ICMP แบ่งข้อความเป็น error-reporting และ query, MTU จำกัดขนาด fragment, IPv6 ใช้ address 128 บิต',
  },
  {
    id: 'ch21',
    number: 21,
    title: 'Unicast & Multicast Routing',
    titleTh: 'การหาเส้นทาง Unicast และ Multicast',
    documentId: 'chapter-21',
    summary:
      'AS, metric, RIP (distance vector, นับ hop), OSPF (link state, แบ่ง area), BGP (path vector ระหว่าง AS), IGMP, source-based/group-shared tree, RPF และ MOSPF',
  },
  {
    id: 'ch22',
    number: 22,
    title: 'Transport Layer: UDP & TCP',
    titleTh: 'ชั้นขนส่ง UDP และ TCP',
    documentId: 'chapter-22',
    summary:
      'Port number (well-known / ephemeral), socket address, UDP แบบ connectionless ไม่มี flow/error control, TCP แบบ connection-oriented เชื่อถือได้ มี checksum และ state transition diagram',
  },
  {
    id: 'ch24',
    number: 24,
    title: 'Client-Server Model',
    titleTh: 'โมเดล Client-Server และ Socket',
    documentId: 'chapter-24',
    summary: 'ความสัมพันธ์ client-server, iterative / concurrent server และ socket interface',
  },
  {
    id: 'ch25',
    number: 25,
    title: 'Domain Name System',
    titleTh: 'ระบบชื่อโดเมน (DNS)',
    documentId: 'chapter-25',
    summary:
      'Name space แบบลำดับชั้น (tree), FQDN/PQDN, primary/secondary server, DNS ในอินเทอร์เน็ต 3 ส่วน (generic, country, inverse), recursive/iterative resolution, query & response',
  },
  {
    id: 'ch26',
    number: 26,
    title: 'SMTP & FTP',
    titleTh: 'อีเมล (SMTP) และการโอนไฟล์ (FTP)',
    documentId: 'chapter-26',
    summary: 'UA, MTA, MIME, SMTP, POP3/IMAP และ FTP (control port 21, data port 20, store/retrieve file/list)',
  },
  {
    id: 'ch27',
    number: 27,
    title: 'WWW & HTTP',
    titleTh: 'เวิลด์ไวด์เว็บและ HTTP',
    documentId: 'chapter-27',
    summary: 'HTTP (TCP port 80), สถาปัตยกรรม WWW, browser, URL, web document แบบ static/dynamic (CGI)/active (Java applet)',
  },
  {
    id: 'ch30',
    number: 30,
    title: 'Cryptography',
    titleTh: 'วิทยาการเข้ารหัสลับ',
    documentId: 'chapter-30',
    summary: 'Symmetric / asymmetric key, substitution, shift (Caesar) และ transposition cipher',
  },
  {
    id: 'ch29',
    number: 29,
    title: 'Cyber Attack Lifecycle',
    titleTh: 'วงจรการโจมตีทางไซเบอร์',
    documentId: 'chapter-29',
    summary: 'กรณีศึกษา Pegasus: Recon → Exploit → Payload → C2 → Collection/Exfiltration และการป้องกัน',
  },
];

export const documentById = (id: string) => documents.find((d) => d.id === id);
export const chapterById = (id: string) => chapters.find((c) => c.id === id);
