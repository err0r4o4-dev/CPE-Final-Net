import { q, r, type ChoiceSet } from './build';

const C30 = 'chapter-30';
const C29 = 'chapter-29';

/**
 * Questions 81–100 — supplementary practice questions (NOT in the final exam PDF).
 * Answers were checked against the lecture slides; there is no original exam mark,
 * so originalAnswer is null and examPage/textbookPage are null.
 */
const extra = { examPage: null, book: null, orig: null } as const;

const T = {
  plaintext: ['Plaintext', 'Plaintext ข้อความต้นฉบับก่อนเข้ารหัส อ่านความหมายได้'],
  ciphertext: ['Ciphertext', 'Ciphertext ข้อความที่ผ่านการเข้ารหัสแล้ว อ่านความหมายเดิมโดยตรงไม่ได้'],
  encryption: ['Encryption', 'Encryption กระบวนการแปลง plaintext เป็น ciphertext'],
  decryption: ['Decryption', 'Decryption กระบวนการแปลง ciphertext กลับเป็น plaintext'],
  secretKey: ['Secret Key', 'Secret key กุญแจลับที่ใช้ร่วมกันใน symmetric-key cryptography'],
  encapsulation: ['Encapsulation', 'Encapsulation การห่อหุ้มข้อมูลด้วย header ของแต่ละชั้นโปรโตคอล ไม่เกี่ยวกับการถอดรหัส'],
  substitution: ['Substitution', 'Substitution การแทนที่สัญลักษณ์หนึ่งด้วยอีกสัญลักษณ์หนึ่ง เป็นวิธีเข้ารหัส'],
  transposition: ['Transposition', 'Transposition การสลับตำแหน่งสัญลักษณ์ เป็นวิธีเข้ารหัส'],
} as const;

const SET81: ChoiceSet = [T.plaintext, T.ciphertext, T.encryption, T.decryption, T.secretKey];
const SET82: ChoiceSet = [T.encapsulation, T.encryption, T.decryption, T.substitution, T.transposition];
const SET83: ChoiceSet = [
  ['Asymmetric-key', 'Asymmetric-key ใช้กุญแจคู่: public key เข้ารหัส และ private key ถอดรหัส'],
  ['Public-key', 'Public-key เป็นชื่อเรียกอีกชื่อของ asymmetric-key ใช้กุญแจคู่'],
  ['Symmetric-key', 'Symmetric-key ใช้กุญแจลับเดียวกันทั้งการเข้ารหัสและถอดรหัส'],
  ['Private-key', 'Private-key คือกุญแจส่วนตัวในระบบกุญแจคู่ ไม่ใช่ประเภทการเข้ารหัสที่ใช้กุญแจเดียวกัน'],
  ['Raw-key', 'Raw-key ไม่ใช่ประเภทของ cryptography ในสไลด์'],
];
const SET84: ChoiceSet = [
  ['Private Key ของ Alice', 'Private key ของ Alice ใช้กับข้อมูลที่ส่งถึง Alice หรือการลงนามของ Alice ไม่ใช่การเข้ารหัสถึง Bob'],
  ['Public Key ของ Alice', 'Public key ของ Alice ใช้เข้ารหัสข้อมูลที่จะส่งถึง Alice ไม่ใช่ถึง Bob'],
  ['Private Key ของ Bob', 'Private key ของ Bob เป็นความลับของ Bob ใช้ถอดรหัส Alice ไม่มีกุญแจนี้'],
  ['Public Key ของ Bob', 'Public key ของ Bob เผยแพร่ต่อสาธารณะ ใช้เข้ารหัสข้อมูลที่ส่งถึง Bob'],
  ['Shared Secret Key', 'Shared secret key ใช้ใน symmetric-key ไม่ใช่ asymmetric-key'],
];
const SET85: ChoiceSet = [
  ['RSA', 'RSA เป็นอัลกอริทึม asymmetric-key'],
  ['ECC', 'ECC (Elliptic Curve Cryptography) เป็นอัลกอริทึม asymmetric-key'],
  ['ElGamal', 'ElGamal เป็นอัลกอริทึม asymmetric-key'],
  ['Public-key', 'Public-key เป็นประเภทของการเข้ารหัส (asymmetric) ไม่ใช่ชื่ออัลกอริทึม'],
  ['AES', 'AES เป็นอัลกอริทึม symmetric-key เช่นเดียวกับ DES และ 3DES'],
];
const SET86: ChoiceSet = [
  ['Substitution Cipher', 'Substitution cipher แทนที่สัญลักษณ์หนึ่งด้วยอีกสัญลักษณ์หนึ่ง'],
  ['Transposition Cipher', 'Transposition cipher สลับตำแหน่งสัญลักษณ์ ไม่ได้แทนที่ตัวอักษร'],
  T.decryption,
  ['Asymmetric-key', 'Asymmetric-key เป็นประเภทการเข้ารหัสตามจำนวนกุญแจ ไม่ใช่หลักการแทนที่'],
  ['Public-key', 'Public-key เป็นประเภทการเข้ารหัสตามจำนวนกุญแจ ไม่ใช่หลักการแทนที่'],
];
const SET87: ChoiceSet = [
  ['Polyalphabetic Cipher', 'Polyalphabetic cipher ใช้หลายชุดการแทนที่ ตัวอักษรเดียวกันอาจถูกแทนด้วยตัวต่างกัน'],
  ['Monoalphabetic Cipher', 'Monoalphabetic cipher ตัวอักษรเดียวกันถูกแทนด้วยตัวอักษรเดียวกันเสมอ'],
  ['Transposition Cipher', 'Transposition cipher สลับตำแหน่ง ไม่ได้แทนที่ตัวอักษร'],
  ['Asymmetric-key', 'Asymmetric-key เป็นประเภทการเข้ารหัสตามจำนวนกุญแจ ไม่ใช่ traditional cipher'],
  ['Public-key', 'Public-key เป็นประเภทการเข้ารหัสตามจำนวนกุญแจ ไม่ใช่ traditional cipher'],
];
const SET88: ChoiceSet = [
  ['Monoalphabetic Cipher', 'Monoalphabetic cipher ใช้ชุดการแทนที่ชุดเดียว ตัวอักษรเดียวกันได้ผลเหมือนกันเสมอ'],
  ['Transposition Cipher', 'Transposition cipher สลับตำแหน่ง ไม่ได้แทนที่ตัวอักษร'],
  ['Polyalphabetic Cipher', 'Polyalphabetic cipher (เช่น Vigenère) ใช้หลายชุดการแทนที่ ตัวอักษรเดียวกันได้ผลต่างกันตามตำแหน่ง'],
  ['Shift Cipher แบบกุญแจคงที่', 'Shift cipher กุญแจคงที่เลื่อนทุกตัวเท่ากัน จึงเป็น monoalphabetic'],
  ['Caesar Cipher แบบกุญแจคงที่', 'Caesar cipher คือ shift cipher กุญแจคงที่ จึงเป็น monoalphabetic'],
];
const SET89: ChoiceSet = [
  ['HELLO', 'HELLO คือ plaintext เดิม ยังไม่ได้เข้ารหัส'],
  ['WTAAD', 'WTAAD คือผลของ shift cipher ด้วย key = 15 (Example 30.3) ไม่ใช่ key = 3'],
  ['EBIIL', 'EBIIL คือการเลื่อนถอยหลัง 3 ตัว (key = −3)'],
  ['KHOOR', 'KHOOR คือการเลื่อนไปข้างหน้า 3 ตัว: H→K, E→H, L→O, L→O, O→R'],
  ['IFMMP', 'IFMMP คือการเลื่อนไปข้างหน้า 1 ตัว (key = 1)'],
];
const SET90: ChoiceSet = [
  ['Caesar Cipher', 'Caesar cipher (shift cipher) เลื่อนตัวอักษร เป็น substitution'],
  ['Monoalphabetic Cipher', 'Monoalphabetic cipher เป็น substitution แทนที่ตัวอักษร'],
  ['Polyalphabetic Cipher', 'Polyalphabetic cipher เป็น substitution แทนที่ตัวอักษร'],
  ['Substitution Cipher', 'Substitution cipher แทนที่ตัวอักษร ไม่ใช่สลับตำแหน่ง'],
  ['Transposition Cipher', 'Transposition cipher สลับ (permute) ตำแหน่งตัวอักษรใน block โดยตัวอักษรไม่เปลี่ยน'],
];

const SET91: ChoiceSet = [
  ['Confidentiality', 'Confidentiality การรักษาความลับ ป้องกันการเข้าถึงโดยไม่ได้รับอนุญาต'],
  ['Integrity', 'Integrity ความถูกต้องครบถ้วนของข้อมูล ป้องกันการแก้ไขโดยไม่ได้รับอนุญาต'],
  ['Availability', 'Availability ความพร้อมใช้งาน ระบบและข้อมูลใช้งานได้เมื่อต้องการ'],
  ['Authentication', 'Authentication การยืนยันตัวตน ไม่ใช่องค์ประกอบของ CIA Triad'],
  ['Authorization', 'Authorization การกำหนดสิทธิ์การเข้าถึง ไม่ใช่องค์ประกอบของ CIA Triad'],
];
const SET92: ChoiceSet = [
  ['DNS', 'DNS แปลงชื่อโดเมนเป็น IP address ไม่ได้กรองทราฟฟิก'],
  ['Firewall', 'Firewall ตรวจสอบและควบคุมการรับส่งข้อมูลระหว่างเครือข่ายตามกฎ (Rules) ที่กำหนด'],
  ['Spyware', 'Spyware มัลแวร์ที่แอบเก็บข้อมูลผู้ใช้'],
  ['Payload', 'Payload โค้ด/คำสั่งที่ทำงานเพื่อให้เกิดผลตามเป้าหมายของการโจมตี'],
  ['Exploit', 'Exploit การใช้ประโยชน์จากช่องโหว่เพื่อเข้าถึงระบบ'],
];
const SET9394: ChoiceSet = [
  ['IPS', 'IPS (Intrusion Prevention System) ตรวจจับและป้องกันทันที เช่น block/drop packet'],
  ['IDS', 'IDS (Intrusion Detection System) ตรวจจับและแจ้งเตือน (alert/log) แต่ไม่ได้ปิดกั้นเอง'],
  ['DNS', 'DNS ระบบแปลงชื่อโดเมน ไม่ใช่ระบบตรวจจับการบุกรุก'],
  ['DHCP', 'DHCP แจก IP address อัตโนมัติ ไม่ใช่ระบบตรวจจับการบุกรุก'],
  ['ARP', 'ARP หา MAC address จาก IP address ไม่ใช่ระบบตรวจจับการบุกรุก'],
];
const SET93: ChoiceSet = [
  SET9394[0]!,
  ['NAT', 'NAT แปลง private IP เป็น public IP ไม่ใช่ระบบตรวจจับการบุกรุก'],
  ['VPN', 'VPN สร้างช่องทางเข้ารหัสผ่านเครือข่ายสาธารณะ ไม่ใช่ระบบตรวจจับการบุกรุก'],
  SET9394[1]!,
  SET9394[2]!,
];
const STAGE = {
  recon: ['Reconnaissance', 'Reconnaissance ขั้นสำรวจและรวบรวมข้อมูลเป้าหมาย'],
  exploit: ['Exploit', 'Exploit ใช้ประโยชน์จากช่องโหว่เพื่อเข้าถึงระบบโดยไม่ได้รับอนุญาต'],
  payload: ['Payload', 'Payload โค้ด/คำสั่งที่ถูกส่งเข้าไปทำงานตามเป้าหมายของการโจมตี'],
  exfil: ['Exfiltration', 'Exfiltration การนำข้อมูลออกจากองค์กรโดยไม่ได้รับอนุญาต'],
  c2: ['Command & Control', 'Command & Control (C2) ช่องทางที่ผู้โจมตีใช้สั่งการเครื่องที่ติดมัลแวร์'],
} as const;
const SET95: ChoiceSet = [STAGE.exploit, STAGE.payload, STAGE.exfil, STAGE.c2, STAGE.recon];
const SET96: ChoiceSet = [
  STAGE.recon,
  STAGE.exploit,
  T.encryption,
  STAGE.exfil,
  ['Detection', 'Detection การตรวจจับการโจมตี เป็นฝั่งป้องกัน'],
];
const SET97: ChoiceSet = [
  ['Firewall', 'Firewall ระบบควบคุมทราฟฟิกตามกฎ เป็นฝั่งป้องกัน'],
  ['Vulnerability', 'Vulnerability ช่องโหว่หรือจุดอ่อนของระบบ ไม่ใช่โค้ดที่ส่งเข้าไป'],
  ['Payload', 'Payload ส่วนของโค้ด/คำสั่งที่ทำงานเพื่อให้เกิดผลตามที่ผู้โจมตีต้องการ'],
  ['Reconnaissance', 'Reconnaissance ขั้นสำรวจรวบรวมข้อมูล'],
  ['Attack Surface', 'Attack surface จุดที่ผู้โจมตีเข้าถึงได้ เช่น เว็บไซต์ บริการเครือข่าย API'],
];
const SET98: ChoiceSet = [
  ['Ransomware', 'Ransomware เข้ารหัสไฟล์แล้วเรียกค่าไถ่'],
  ['Firewall', 'Firewall ระบบป้องกัน ไม่ใช่มัลแวร์'],
  ['Antivirus', 'Antivirus ซอฟต์แวร์ป้องกันมัลแวร์ ไม่ใช่มัลแวร์'],
  ['Spyware', 'Spyware มัลแวร์ที่แอบเก็บข้อมูลผู้ใช้แล้วส่งออกไปให้ผู้โจมตีโดยผู้ใช้ไม่รู้ตัว'],
  ['IDS', 'IDS ระบบตรวจจับการบุกรุก ไม่ใช่มัลแวร์'],
];
const SET99: ChoiceSet = [
  ['Command & Control (C2)', 'C2 ช่องทางที่ผู้โจมตีใช้ติดต่อ สั่งการ และควบคุมเครื่องที่ถูกบุกรุก'],
  ['Network Address Translation (NAT)', 'NAT แปลงที่อยู่ IP ระหว่างเครือข่ายภายในกับภายนอก'],
  ['Intrusion Detection System (IDS)', 'IDS ตรวจจับและแจ้งเตือนการบุกรุก เป็นฝั่งป้องกัน'],
  [
    'Domain Name System (DNS)',
    'DNS แปลงชื่อโดเมนเป็น IP address (แม้ C2 อาจแฝงผ่าน DNS ได้ แต่ DNS ไม่ใช่ช่องทางควบคุมโดยตัวเอง)',
  ],
  ['Access Control List (ACL)', 'ACL รายการกฎอนุญาต/ปฏิเสธการเข้าถึง เป็นฝั่งป้องกัน'],
];
const SET100: ChoiceSet = [
  ['Exploit → Reconnaissance → Payload → C2', 'เริ่มที่ Exploit ผิด เพราะต้องสำรวจข้อมูล (Recon) ก่อน'],
  ['Payload → Exploit → Reconnaissance → C2', 'Payload ต้องมาหลัง Exploit และ Recon ต้องมาก่อน'],
  ['C2 → Payload → Exploit → Reconnaissance', 'ลำดับย้อนกลับทั้งหมด'],
  ['Reconnaissance → Payload → Exploit → C2', 'ต้อง Exploit ช่องโหว่ให้เข้าระบบได้ก่อน จึงส่ง Payload'],
  ['Reconnaissance → Exploit → Payload → C2/Exfiltration', 'ลำดับ 4 ระยะในสไลด์: Recon → Exploit → Payload → C2/Exfil'],
];

export const part5 = [
  q({
    ...extra,
    n: 81,
    ch: 'ch30',
    topic: '30-1 Cryptography components',
    set: SET81,
    ver: 'b',
    text: 'ข้อมูลที่ผ่านกระบวนการเข้ารหัสและไม่สามารถอ่านความหมายเดิมได้โดยตรง เรียกว่าอะไร?',
    why: 'ผู้ส่งนำ plaintext เข้ากระบวนการ encryption ได้ผลเป็น ciphertext ที่ส่งผ่านเครือข่าย ผู้รับต้อง decryption จึงจะได้ plaintext กลับมา',
    concept: 'Plaintext → Encryption → Ciphertext → Decryption → Plaintext',
    refs: [r(C30, 4, 'Figure 30.1 Cryptography components: Plaintext → Encryption → Ciphertext → Decryption')],
  }),
  q({
    ...extra,
    n: 82,
    ch: 'ch30',
    topic: '30-1 Cryptography components',
    set: SET82,
    ver: 'c',
    text: 'กระบวนการใดใช้สำหรับแปลงข้อมูลที่ถูกเข้ารหัสกลับเป็นข้อมูลต้นฉบับ?',
    why: 'Decryption เป็นกระบวนการฝั่งผู้รับที่แปลง ciphertext กลับเป็น plaintext ส่วน encryption ทำตรงข้าม',
    concept: 'Decryption = ciphertext → plaintext',
    refs: [r(C30, 4, 'Figure 30.1: Ciphertext → Decryption → Plaintext ที่ฝั่ง Receiver')],
  }),
  q({
    ...extra,
    n: 83,
    ch: 'ch30',
    topic: '30-1 Symmetric-key cryptography',
    set: SET83,
    ver: 'c',
    text: 'การเข้ารหัสประเภทใดที่ผู้ส่งและผู้รับใช้กุญแจเดียวกันในการเข้ารหัสและถอดรหัส?',
    why: 'ใน symmetric-key cryptography ผู้ส่งใช้กุญแจในการเข้ารหัส และผู้รับใช้กุญแจเดียวกันในการถอดรหัส กุญแจนี้เป็นความลับที่ใช้ร่วมกัน (shared secret key)',
    concept: 'Symmetric = 1 shared secret key',
    refs: [
      r(
        C30,
        10,
        '"In symmetric-key cryptography, the same key is used by the sender (for encryption) and the receiver (for decryption). The key is shared."',
      ),
      r(C30, 13, 'Figure 30.5: Symmetric-key ใช้ Secret key, Asymmetric-key ใช้ Public key + Private key'),
    ],
  }),
  q({
    ...extra,
    n: 84,
    ch: 'ch30',
    topic: '30-1 Asymmetric-key cryptography',
    set: SET84,
    ver: 'd',
    text: 'หาก Alice ต้องการส่งข้อมูลลับให้ Bob ด้วย Asymmetric-key Cryptography โดย Bob เป็นเจ้าของคู่กุญแจ Alice ต้องใช้กุญแจใดในการเข้ารหัส?',
    why: 'Bob เผยแพร่ public key ของตนต่อสาธารณะ Alice ใช้ public key ของ Bob เข้ารหัส แล้ว Bob ใช้ private key ของตนถอดรหัส คนอื่นที่ไม่มี private key ของ Bob จึงอ่านข้อความไม่ได้',
    concept: 'เข้ารหัสด้วย public key ของผู้รับ, ถอดรหัสด้วย private key ของผู้รับ',
    refs: [
      r(C30, 11, "Figure 30.4: Bob's public key → To the public → Encryption (Alice); Bob's private key → Decryption (Bob)"),
      r(C30, 15, 'Figure 30.6 (ฉบับภาษาไทย): Public key ของ Bob ใช้เข้ารหัส, Private key ของ Bob ใช้ถอดรหัส'),
    ],
  }),
  q({
    ...extra,
    n: 85,
    ch: 'ch30',
    topic: '30-1 Categories of cryptography',
    set: SET85,
    ver: 'e',
    text: 'ข้อใดเป็นอัลกอริทึมการเข้ารหัสแบบ Symmetric-key Cryptography?',
    why: 'ตารางเปรียบเทียบในสไลด์ระบุตัวอย่างอัลกอริทึม symmetric-key คือ DES, AES, 3DES ส่วน asymmetric-key คือ RSA, ECC, ElGamal',
    concept: 'Symmetric: DES, AES, 3DES · Asymmetric: RSA, ECC, ElGamal',
    refs: [
      r(
        C30,
        7,
        'Figure 30.2 (ฉบับภาษาไทย) ตารางสรุป: ตัวอย่างอัลกอริทึม Symmetric = DES, AES, 3DES; Asymmetric = RSA, ECC, ElGamal',
      ),
      r(C30, 15, 'Figure 30.6 (ฉบับภาษาไทย) ตารางสรุปเปรียบเทียบ ตัวอย่างอัลกอริทึม'),
    ],
  }),
  q({
    ...extra,
    n: 86,
    ch: 'ch30',
    topic: '30-2 Substitution cipher',
    set: SET86,
    ver: 'a',
    text: 'การเข้ารหัสที่ใช้หลักการแทนที่สัญลักษณ์หนึ่งด้วยอีกสัญลักษณ์หนึ่ง เรียกว่าอะไร?',
    why: 'Substitution cipher แทนที่สัญลักษณ์หนึ่งด้วยอีกสัญลักษณ์หนึ่ง (เช่น A → D) แบ่งเป็น monoalphabetic และ polyalphabetic',
    concept: 'Substitution = แทนที่ตัวอักษร',
    refs: [
      r(C30, 20, '"A substitution cipher replaces one symbol with another."'),
      r(C30, 17, 'Figure 30.7 Traditional ciphers: Substitution (Monoalphabetic, Polyalphabetic) และ Transposition'),
    ],
  }),
  q({
    ...extra,
    n: 87,
    ch: 'ch30',
    topic: '30-2 Monoalphabetic cipher',
    set: SET87,
    ver: 'b',
    text: 'การเข้ารหัสที่ตัวอักษรเดียวกันใน Plaintext จะถูกแทนด้วยตัวอักษรเดียวกันใน Ciphertext เสมอ ภายใต้การแทนที่ชุดเดิม เรียกว่าอะไร?',
    why: 'Monoalphabetic cipher ใช้การแทนที่ชุดเดียว ตัวอักษรเดียวกันจึงได้ผลเหมือนกันทุกครั้ง ใน Example 30.1 ตัว L ทั้งสองตัวถูกเข้ารหัสเป็น O',
    concept: 'Monoalphabetic = 1 ตัวต้นฉบับ → 1 ตัวเข้ารหัสเสมอ',
    refs: [
      r(C30, 21, 'Example 30.1: "The cipher is probably monoalphabetic because both occurrences of L\'s are encrypted as O\'s."'),
      r(C30, 18, 'Figure 30.7 (ฉบับภาษาไทย): Monoalphabetic (แบบอักษรเดี่ยว) เช่น Caesar cipher'),
    ],
  }),
  q({
    ...extra,
    n: 88,
    ch: 'ch30',
    topic: '30-2 Polyalphabetic cipher',
    set: SET88,
    ver: 'c',
    text: 'การเข้ารหัสแบบใดที่สามารถแทนตัวอักษรเดียวกันด้วยตัวอักษรที่แตกต่างกันตามตำแหน่งได้ โดยใช้ชุดการแทนที่หลายชุด?',
    why: 'Polyalphabetic cipher (เช่น Vigenère) ใช้หลายชุดตัวอักษรในการแทนที่ ตัวอักษรเดียวกันจึงอาจถูกเข้ารหัสต่างกัน ใน Example 30.2 ตัว L ตัวแรกเป็น N และตัวที่สองเป็น Z',
    concept: 'Polyalphabetic = หลายชุดการแทนที่',
    refs: [
      r(
        C30,
        22,
        'Example 30.2: "each occurrence of L is encrypted by a different character. The first L is encrypted as N; the second as Z."',
      ),
      r(C30, 19, 'Figure 30.7 (ฉบับภาษาไทย): Polyalphabetic (แทนที่ด้วยหลายชุดตัวอักษร) เช่น Vigenère cipher'),
    ],
  }),
  q({
    ...extra,
    n: 89,
    ch: 'ch30',
    topic: '30-2 Shift (Caesar) cipher',
    set: SET89,
    ver: 'd',
    text: 'หากใช้ Shift Cipher โดยกำหนด Key = 3 เข้ารหัสข้อความ HELLO จะได้ Ciphertext เป็นอะไร?',
    why: 'เลื่อนแต่ละตัวอักษรไปข้างหน้า 3 ตำแหน่ง: H→K, E→H, L→O, L→O, O→R จึงได้ KHOOR (ระวัง: WTAAD เป็นผลของ key = 15 ใน Example 30.3)',
    concept: 'Shift cipher (Caesar): C = (P + key) mod 26',
    refs: [
      r(C30, 19, 'ตัวอย่าง Monoalphabetic (เช่น Caesar cipher): Plaintext HELLO → Ciphertext KHOOR (เลื่อน 3 ตัวอักษร)'),
      r(C30, 23, '"The shift cipher is sometimes referred to as the Caesar cipher."'),
      r(C30, 24, 'Example 30.3: shift cipher key = 15, HELLO → WTAAD'),
    ],
  }),
  q({
    ...extra,
    n: 90,
    ch: 'ch30',
    topic: '30-2 Transposition cipher',
    set: SET90,
    ver: 'e',
    text: 'การเข้ารหัสประเภทใดใช้หลักการสลับตำแหน่งตัวอักษร โดยไม่เปลี่ยนตัวอักษรเดิม?',
    why: 'Transposition cipher สลับ (permute) ตำแหน่งของสัญลักษณ์ภายใน block โดยตัวอักษรไม่เปลี่ยน เช่น HELL OMYD EARZ → ELHLMDOYAZER ส่วน Caesar, monoalphabetic และ polyalphabetic ล้วนเป็น substitution',
    concept: 'Transposition = สลับตำแหน่ง (ไม่แทนที่)',
    refs: [
      r(C30, 26, '"A transposition cipher reorders (permutes) symbols in a block of symbols."'),
      r(C30, 29, 'Example 30.5: HELL OMYD EARZ → ELHLMDOYAZER'),
    ],
  }),
  q({
    ...extra,
    n: 91,
    ch: 'ch29',
    topic: 'Cyber Security — C.I.A. Triad',
    set: SET91,
    ver: 'c',
    text: 'องค์ประกอบใดของ CIA Triad มีหน้าที่ทำให้ข้อมูลและระบบพร้อมใช้งานเมื่อผู้ใช้ต้องการ?',
    why: 'CIA Triad ประกอบด้วย Confidentiality (ความลับ), Integrity (ความถูกต้อง) และ Availability (ความพร้อมใช้งาน — ใช้งานได้เมื่อต้องการ)',
    concept: 'C = ความลับ, I = ความถูกต้อง, A = ความพร้อมใช้',
    refs: [
      r(C29, 3, 'เป้าหมายหลัก (C.I.A. Triad): Confidentiality, Integrity, Availability ความพร้อมใช้งาน (ใช้งานได้เมื่อต้องการ)'),
    ],
  }),
  q({
    ...extra,
    n: 92,
    ch: 'ch29',
    topic: 'Firewall',
    set: SET92,
    ver: 'b',
    text: 'ระบบใดมีหน้าที่ตรวจสอบและควบคุมการรับส่งข้อมูลระหว่างเครือข่ายตามกฎที่กำหนด?',
    why: 'Firewall ตั้งอยู่ระหว่างอินเทอร์เน็ตกับเครือข่ายภายใน ตรวจสอบทราฟฟิกตามกฎ (Rules) แล้วอนุญาต (Allow) หรือปฏิเสธ (Deny)',
    concept: 'Firewall = ควบคุมทราฟฟิกตามกฎ',
    refs: [r(C29, 4, 'การทำงานของ Firewall และรูปแบบการพิจารณากฎ: Internet → Firewall (Rules) → Internal Network, Allow/Deny')],
  }),
  q({
    ...extra,
    n: 93,
    ch: 'ch29',
    topic: 'IDS vs IPS',
    set: SET93,
    ver: 'd',
    text: 'ระบบใดมีหน้าที่ตรวจจับกิจกรรมที่น่าสงสัยและแจ้งเตือนผู้ดูแลระบบ โดยไม่ได้ปิดกั้นการโจมตีโดยตรงเป็นหน้าที่หลัก?',
    why: 'IDS ทำหน้าที่ "เฝ้าระวังและแจ้งเตือน" (Detect & Alert) บันทึก log และส่ง alert ให้ผู้ดูแล ส่วนการ block เป็นหน้าที่ของ IPS',
    concept: 'IDS = ตรวจจับ + แจ้งเตือน',
    refs: [
      r(
        C29,
        5,
        'การทำงานของ IDS และ IPS: IDS = ตรวจจับและแจ้งเตือน (Alert / Log); IPS = ตรวจจับและป้องกันทันที (Block / Drop / Reset)',
      ),
    ],
  }),
  q({
    ...extra,
    n: 94,
    ch: 'ch29',
    topic: 'IDS vs IPS',
    set: SET9394,
    ver: 'a',
    text: 'ระบบใดสามารถตรวจจับและป้องกันการบุกรุกโดยการ Block หรือ Drop Packet ได้โดยอัตโนมัติ?',
    why: 'IPS ติดตั้งแบบ in-line บนเส้นทางทราฟฟิก จึง "ตรวจจับและป้องกันได้ทันที" ด้วยการ block, drop หรือ reset การเชื่อมต่อ',
    concept: 'IPS = ตรวจจับ + ป้องกัน (block/drop)',
    refs: [r(C29, 5, 'IPS (Intrusion Prevention System): ตรวจจับและป้องกันทันที เช่น บล็อกการเชื่อมต่อ ดรอปแพ็กเก็ต')],
  }),
  q({
    ...extra,
    n: 95,
    ch: 'ch29',
    topic: 'Attack Lifecycle — Reconnaissance',
    set: SET95,
    ver: 'e',
    text: 'ขั้นตอนใดของ Cyber Attack Lifecycle มีวัตถุประสงค์เพื่อสำรวจและรวบรวมข้อมูลเกี่ยวกับเป้าหมาย?',
    why: 'Reconnaissance เป็นขั้นแรกของการโจมตี คือการสำรวจและรวบรวมข้อมูลเป้าหมาย ทั้งแบบ passive (OSINT, WHOIS, DNS) และ active (port scan, service scan)',
    concept: 'Recon = สำรวจข้อมูล (ขั้นที่ 1)',
    refs: [
      r(C29, 9, 'Reconnaissance คืออะไร? ขั้นตอนการ "สำรวจและรวบรวมข้อมูล" เกี่ยวกับเป้าหมาย'),
      r(C29, 7, 'ภาพรวม 4 ระยะ: 1 Recon (การรวบรวมข้อมูล)'),
    ],
  }),
  q({
    ...extra,
    n: 96,
    ch: 'ch29',
    topic: 'Attack Lifecycle — Exploit',
    set: SET96,
    ver: 'b',
    text: 'การใช้ประโยชน์จากช่องโหว่ (Vulnerability) ของระบบเพื่อให้เกิดการเข้าถึงโดยไม่ได้รับอนุญาต เรียกว่าอะไร?',
    why: 'Exploit คือวิธีหรือเทคนิคที่ใช้ประโยชน์จากช่องโหว่ของระบบ ซอฟต์แวร์ หรือการตั้งค่า เพื่อเข้าถึงระบบหรือสั่งการโดยไม่ได้รับอนุญาต (เช่น SQL Injection, RCE)',
    concept: 'Exploit = ใช้ช่องโหว่ → unauthorized access',
    refs: [
      r(
        C29,
        13,
        'Exploit คืออะไร? วิธีหรือเทคนิคที่ใช้ประโยชน์จาก "ช่องโหว่ (Vulnerability)" ... เข้าถึงระบบได้ (Unauthorized Access)',
      ),
      r(C29, 14, 'Exploit: จากจุดอ่อนสู่ผลกระทบ — Attack Surface → Vulnerability → Exploit Attempt → Impact'),
    ],
  }),
  q({
    ...extra,
    n: 97,
    ch: 'ch29',
    topic: 'Attack Lifecycle — Payload',
    set: SET97,
    ver: 'c',
    text: 'ส่วนของโค้ดหรือคำสั่งที่ถูกส่งเข้าไปทำงานเพื่อให้เกิดผลลัพธ์ตามวัตถุประสงค์ของการโจมตี เรียกว่าอะไร?',
    why: 'Payload คือส่วนของโค้ด/คำสั่งที่ทำงานเพื่อให้เกิดผลตามที่ผู้โจมตีต้องการ เช่น execution, collection และ persistence มักถูกส่งเข้าไปหลัง exploit สำเร็จ',
    concept: 'Payload = โค้ด/คำสั่งที่ทำงานหลัง exploit',
    refs: [
      r(
        C29,
        16,
        'Payload, Malware และ Spyware แตกต่างกันอย่างไร: Payload = ส่วนของโค้ด/คำสั่งที่ทำงานเพื่อให้เกิดผลลัพธ์ที่ผู้โจมตีต้องการ',
      ),
      r(C29, 17, 'ตัวอย่างผลของ Payload: Execution, Collection, Persistence'),
    ],
  }),
  q({
    ...extra,
    n: 98,
    ch: 'ch29',
    topic: 'Malware — Spyware',
    set: SET98,
    ver: 'd',
    text: 'Malware ประเภทใดมีหน้าที่แอบเก็บข้อมูลของผู้ใช้โดยไม่ได้รับอนุญาต?',
    why: 'Spyware คือมัลแวร์ที่แอบเก็บข้อมูลจากอุปกรณ์ของผู้ใช้ (ข้อมูลระบบ ข้อมูลผู้ใช้ รหัสผ่าน การสื่อสาร) แล้วส่งออกไปยังผู้โจมตีโดยผู้ใช้ไม่รู้ตัว',
    concept: 'Spyware = แอบเก็บข้อมูล',
    refs: [
      r(C29, 18, 'Spyware: คือมัลแวร์ที่แอบเก็บข้อมูลจากอุปกรณ์ของผู้ใช้ ส่งออกไปยังผู้โจมตีโดยที่ผู้ใช้ไม่รู้ตัว'),
      r(C29, 16, 'ตัวอย่างประเภท Malware: Trojan, Ransomware, Spyware (แอบเก็บข้อมูล)'),
    ],
  }),
  q({
    ...extra,
    n: 99,
    ch: 'ch29',
    topic: 'Attack Lifecycle — Command & Control',
    set: SET99,
    ver: 'a',
    text: 'ระบบหรือช่องทางที่ผู้โจมตีใช้ติดต่อและควบคุมเครื่องที่ถูกบุกรุก เรียกว่าอะไร?',
    why: 'C2 (Command & Control) คือช่องทางที่ผู้โจมตีใช้ติดต่อและควบคุมเครื่องที่ติดมัลแวร์ เช่น ส่งคำสั่ง รับข้อมูล อัปเดตมัลแวร์ มักแฝงมากับโปรโตคอลปกติอย่าง HTTPS หรือ DNS',
    concept: 'C2 = ช่องทางสั่งการเครื่องที่ถูกบุกรุก',
    refs: [
      r(C29, 20, 'Command & Control (C2) คืออะไร? ช่องทางที่ผู้โจมตีใช้ติดต่อและควบคุมเครื่องที่ติดมัลแวร์'),
      r(C29, 22, 'C2 กับ Exfiltration: C2 = Control Plane, Exfil = Data Movement'),
    ],
  }),
  q({
    ...extra,
    n: 100,
    ch: 'ch29',
    topic: 'Cyber Attack Lifecycle — 4 ระยะ',
    set: SET100,
    ver: 'e',
    text: 'ข้อใดเรียงลำดับ Cyber Attack Lifecycle ตามแบบจำลองพื้นฐาน 4 ระยะในสไลด์ได้ถูกต้อง?',
    why: 'แบบจำลองพื้นฐาน 4 ระยะ: (1) Recon รวบรวมข้อมูล → (2) Exploit ใช้ช่องโหว่ → (3) Payload โค้ดหรือมัลแวร์ → (4) C2/Exfil ควบคุมและส่งข้อมูลออก',
    concept: 'Recon → Exploit → Payload → C2/Exfil',
    refs: [
      r(C29, 7, 'ภาพรวม 4 ระยะตามโมเดลตั้งต้น: 1 Recon → 2 Exploit → 3 Payload → 4 C2 / Exfil'),
      r(C29, 6, 'ลำดับการโจมตีทางไซเบอร์: Reconnaissance → Exploit → Payload / Spyware → Exfiltration / C2'),
    ],
    extra:
      'สไลด์หน้า 8 ระบุว่าในความเป็นจริงการโจมตีไม่จำเป็นต้องเป็นเส้นตรงเสมอไป (อาจมี Internal Discovery, Persistence, Privilege Escalation, Lateral Movement แทรก) แต่โจทย์ถามตามแบบจำลองพื้นฐาน 4 ระยะ',
  }),
];
