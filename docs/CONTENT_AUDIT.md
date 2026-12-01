# Content Audit Report — CPE330 Final Exam

> สร้างอัตโนมัติจาก `src/data/questions` ด้วย `npx tsx scripts/generate-audit.ts` (ห้ามแก้ไขด้วยมือ)

## 1. Method

- ข้อสอบ `Final-Net ตรวจแล้ว.pdf` (9 หน้า) เป็นภาพสแกน ข้อความที่ PDF text layer ให้มาเป็นเพียงลายมือ/คำอธิบายบางส่วน จึงถอดโจทย์และตัวเลือกจาก **ภาพหน้าเอกสารที่เรนเดอร์ที่ 2x** ทีละหน้า (ไม่ได้ใช้ OCR อัตโนมัติ)
- เฉลยต้นฉบับอ่านจากเครื่องหมายกากบาท/วงกลมและไฮไลต์สีชมพูบนตัวเลือก
- เลขหน้าที่เขียนกำกับ (เช่น "Page 384") คือ **หน้าหนังสือเรียน** เก็บแยกในฟิลด์ `textbookPage` ไม่นำไปใช้เป็นหน้า PDF
- ตรวจคำตอบกับสไลด์: ดึงข้อความทุกหน้าด้วย pdf.js และเรนเดอร์สไลด์ที่เป็นภาพเพื่ออ่านแผนภาพ (เช่น Figure 20.13, 20.14, 20.15, 22.2, 22.5, 26.15) เลขหน้าอ้างอิงเป็น **หน้า PDF แบบ 1-based** ของไฟล์สไลด์
- ความรู้ที่ไม่ได้มาจากสไลด์ถูกแยกไว้ในฟิลด์ `supplementary` และแสดงในแอปเป็น "ความรู้เพิ่มเติม (นอกสไลด์)"
- ข้อ 81–100 เป็นข้อสอบเพิ่มเติม (Cryptography, Cyber Attack Lifecycle) ไม่อยู่ในไฟล์ข้อสอบ ไม่มีเฉลยต้นฉบับ เฉลยตรวจกับสไลด์ที่เรนเดอร์เป็นภาพ
- Schema (Zod) และ unit test ตรวจ: 80 ข้อต้นฉบับ + 20 ข้อเพิ่มเติม, ID ไม่ซ้ำ, 5 ตัวเลือก, เฉลยอ้างถึง choice ที่มีอยู่, หน้าอ้างอิงอยู่ในขอบเขต PDF

## 2. Summary

| รายการ | จำนวน |
|---|---|
| ข้อสอบที่ถอดได้ | 80 / 80 |
| ข้อสอบเพิ่มเติม (ข้อ 81+, ไม่อยู่ในไฟล์ข้อสอบ) | 20 |
| verified | 83 |
| verified_with_note | 17 |
| needs_review | 0 |
| อ้างอิงสไลด์ครบ (found) | 90 |
| อ้างอิงได้บางส่วน (partial) | 5 |
| reference_not_found | 5 |
| เฉลยต้นฉบับ ≠ เฉลยที่ตรวจ | 1 |

## 3. Items requiring attention

### ข้อ 3 — `verified_with_note` / `found`

- โจทย์: โปรโตคอลใดใช้สำหรับทำการ Broadcasting ในระดับชั้น Network?
- เฉลยต้นฉบับ: ก · เฉลยที่ตรวจ: ก
- หมายเหตุ: ต้นฉบับมีลายมืออธิบายว่า IP รองรับ broadcast แต่ไม่ได้ออกแบบมาเพื่อ broadcast โดยตรง คำตอบ ARP สอดคล้องกับสไลด์

### ข้อ 4 — `verified_with_note` / `found`

- โจทย์: โปรโตคอลใดที่ทำการ Unicasting เมื่อพบโฮสต์ปลายทางที่ต้องการแล้ว?
- เฉลยต้นฉบับ: ข · เฉลยที่ตรวจ: ก
- หมายเหตุ: เฉลยต้นฉบับ = ข (IP) แต่สไลด์ (Ch20 หน้า 11, 13) ระบุว่า ARP reply เป็น unicast ผู้สอนยืนยันว่าคำตอบที่ถูกคือ ก (ARP) ระบบให้คะแนนตาม ก

### ข้อ 5 — `verified_with_note` / `partial`

- โจทย์: โปรโตคอลใดที่ใช้การสื่อสารแบบ Connectionless?
- เฉลยต้นฉบับ: ข · เฉลยที่ตรวจ: ข
- หมายเหตุ: อ้างอิงสไลด์ได้เพียงบางส่วน (แนวคิด datagram)
- นอกสไลด์: คำว่า "connectionless" สำหรับ IP ไม่ได้เขียนตรง ๆ ในสไลด์ Ch20 เป็นคำนิยามจากหนังสือ Forouzan

### ข้อ 10 — `verified_with_note` / `found`

- โจทย์: Message ของโปรโตคอลใดถูก Encapsulation ใน Datagram?
- เฉลยต้นฉบับ: ง · เฉลยที่ตรวจ: ง
- หมายเหตุ: ต้นฉบับมีจุดสีจาง ๆ ที่ตัวเลือก ข (IP) ด้วย แต่เครื่องหมายกากบาทและไฮไลต์อยู่ที่ ง (ICMP)

### ข้อ 17 — `verified_with_note` / `partial`

- โจทย์: IPV4 มีขนาดของ Address กี่บิท?
- เฉลยต้นฉบับ: ข · เฉลยที่ตรวจ: ข
- นอกสไลด์: ตัวเลข "32 บิต" ไม่ได้เขียนเป็นข้อความในสไลด์ แต่อนุมานได้จากความกว้างแถวของ header และเป็นนิยามมาตรฐานของ IPv4

### ข้อ 29 — `verified_with_note` / `found`

- โจทย์: โปรโตคอลใดใช้เทคนิคการหาเส้นทางแบบ Path Vector?
- เฉลยต้นฉบับ: จ · เฉลยที่ตรวจ: จ
- หมายเหตุ: ต้นฉบับมีจุดสีเหลืองจาง ๆ ที่ตัวเลือก ง (OSPF) แต่เครื่องหมายกากบาทและไฮไลต์อยู่ที่ จ (BGP)

### ข้อ 40 — `verified_with_note` / `found`

- โจทย์: โปรโตคอลใดมีการใช้การสื่อสารที่มีขั้นตอนน้อยที่สุด?
- เฉลยต้นฉบับ: ก · เฉลยที่ตรวจ: ก
- หมายเหตุ: ต้นฉบับมีลายมือเขียนว่า "ICMP ก็น้อย" ข้างโจทย์ แต่ ICMP ไม่อยู่ในตัวเลือก คำตอบ UDP ถูกต้อง

### ข้อ 44 — `verified_with_note` / `found`

- โจทย์: โปรโตคอลใดมีลักษณะการสื่อสารข้อมูลโดยใช้โปรโตคอล IP ที่เป็น ดาต้าแกรม?
- เฉลยต้นฉบับ: ก · เฉลยที่ตรวจ: ก
- หมายเหตุ: เครื่องหมายในต้นฉบับไม่ชัดเจน: ไฮไลต์สีชมพูอยู่ที่ ก (UDP) แต่มีกากบาทและวงกลมสีเหลืองที่ ข (TCP) ระบบใช้ ก (UDP) ตามไฮไลต์และเนื้อหาในสไลด์

### ข้อ 51 — `verified_with_note` / `partial`

- โจทย์: DNS มีรูปแบบการสื่อสารโดยอาศัยหลักการอะไร?
- เฉลยต้นฉบับ: ก · เฉลยที่ตรวจ: ก
- หมายเหตุ: สไลด์ Ch25 ไม่ได้มีข้อความระบุว่า "DNS เป็น client-server" โดยตรง หลักฐานมาจาก resolver และข้อความ query/response

### ข้อ 54 — `verified_with_note` / `found`

- โจทย์: โดเมนสเปซในอินเทอร์เน็ตสามารถแบ่งออกได้เป็นกี่กลุ่ม?
- เฉลยต้นฉบับ: ค · เฉลยที่ตรวจ: ค
- หมายเหตุ: ต้นฉบับไฮไลต์ที่ ค (3) แต่มีกากบาทที่ จ (5) และลายมือแจกแจงระดับโดเมน 5 แบบ (TLD, ccTLD, SLD, subdomain, root) ซึ่งเป็นคนละแนวคิด สไลด์สนับสนุนคำตอบ 3

### ข้อ 64 — `verified_with_note` / `partial`

- โจทย์: POP3 และ IMAP4 ทำงานร่วมกันกับโปรโตคอลอะไรในการรับส่ง e-mail?
- เฉลยต้นฉบับ: ก · เฉลยที่ตรวจ: ก
- หมายเหตุ: สไลด์ "POP3 AND IMAP" หน้า 11 ไม่มีข้อความอ่านได้ หลักฐานจึงเป็นบางส่วน
- นอกสไลด์: บทบาท push/pull ของ SMTP กับ POP3/IMAP4 เป็นคำอธิบายจากหนังสือ สไลด์หน้า 11 เป็นพื้นที่สื่อที่ไม่มีข้อความ

### ข้อ 66 — `verified_with_note` / `partial`

- โจทย์: หัวข้อใดที่สามารถพัฒนาด้วยภาษาโปรแกรม c, c++ Shell Script และ Perl?
- เฉลยต้นฉบับ: จ · เฉลยที่ตรวจ: จ
- นอกสไลด์: รายชื่อภาษา C, C++, shell script, Perl มาจากหนังสือ Forouzan ไม่ได้ปรากฏเป็นข้อความในสไลด์

### ข้อ 72 — `verified_with_note` / `reference_not_found`

- โจทย์: Subnet mask ของ / 17 คือ
- เฉลยต้นฉบับ: ก · เฉลยที่ตรวจ: ก
- หมายเหตุ: ไม่พบหัวข้อ subnet mask ของ IPv4 ในสไลด์ (Ch20 มีเพียง CIDR ของ IPv6) ตรวจคำตอบด้วยการคำนวณแทน
- นอกสไลด์: การคำนวณ subnet mask จาก prefix length และ default mask ของ classful addressing เป็นความรู้ทั่วไปของ IPv4 ไม่ปรากฏในสไลด์ที่ได้รับ คำตอบตรวจสอบด้วยการคำนวณ (รายละเอียดในคำอธิบาย)

### ข้อ 73 — `verified_with_note` / `reference_not_found`

- โจทย์: Subnet mask ของ / 25 คือ
- เฉลยต้นฉบับ: ข · เฉลยที่ตรวจ: ข
- หมายเหตุ: ไม่พบหัวข้อ subnet mask ของ IPv4 ในสไลด์ (Ch20 มีเพียง CIDR ของ IPv6) ตรวจคำตอบด้วยการคำนวณแทน
- นอกสไลด์: การคำนวณ subnet mask จาก prefix length และ default mask ของ classful addressing เป็นความรู้ทั่วไปของ IPv4 ไม่ปรากฏในสไลด์ที่ได้รับ คำตอบตรวจสอบด้วยการคำนวณ (รายละเอียดในคำอธิบาย)

### ข้อ 74 — `verified_with_note` / `reference_not_found`

- โจทย์: Subnet mask ของ / 20 คือ
- เฉลยต้นฉบับ: ก · เฉลยที่ตรวจ: ก
- หมายเหตุ: ไม่พบหัวข้อ subnet mask ของ IPv4 ในสไลด์ (Ch20 มีเพียง CIDR ของ IPv6) ตรวจคำตอบด้วยการคำนวณแทน
- นอกสไลด์: การคำนวณ subnet mask จาก prefix length และ default mask ของ classful addressing เป็นความรู้ทั่วไปของ IPv4 ไม่ปรากฏในสไลด์ที่ได้รับ คำตอบตรวจสอบด้วยการคำนวณ (รายละเอียดในคำอธิบาย)

### ข้อ 75 — `verified_with_note` / `reference_not_found`

- โจทย์: Network maskของ Class B คือ
- เฉลยต้นฉบับ: ข · เฉลยที่ตรวจ: ข
- หมายเหตุ: ไม่พบหัวข้อ subnet mask ของ IPv4 ในสไลด์ (Ch20 มีเพียง CIDR ของ IPv6) ตรวจคำตอบด้วยการคำนวณแทน
- นอกสไลด์: การคำนวณ subnet mask จาก prefix length และ default mask ของ classful addressing เป็นความรู้ทั่วไปของ IPv4 ไม่ปรากฏในสไลด์ที่ได้รับ คำตอบตรวจสอบด้วยการคำนวณ (รายละเอียดในคำอธิบาย)

### ข้อ 76 — `verified_with_note` / `reference_not_found`

- โจทย์: Network maskของ Class C คือ
- เฉลยต้นฉบับ: ค · เฉลยที่ตรวจ: ค
- หมายเหตุ: ไม่พบหัวข้อ subnet mask ของ IPv4 ในสไลด์ (Ch20 มีเพียง CIDR ของ IPv6) ตรวจคำตอบด้วยการคำนวณแทน
- นอกสไลด์: การคำนวณ subnet mask จาก prefix length และ default mask ของ classful addressing เป็นความรู้ทั่วไปของ IPv4 ไม่ปรากฏในสไลด์ที่ได้รับ คำตอบตรวจสอบด้วยการคำนวณ (รายละเอียดในคำอธิบาย)

## 4. Full inventory

| ข้อ | บท | หัวข้อ | หน้าข้อสอบ | หน้าหนังสือ | ต้นฉบับ | ตรวจแล้ว | สถานะ | อ้างอิง (ไฟล์ · หน้า PDF) |
|---|---|---|---|---|---|---|---|---|
| 1 | 20 | 20.1 ARP | 1 | — | ก | ก | verified | Chapter 20 · 2<br>Chapter 20 · 11 |
| 2 | 20 | 20.2 IP | 1 | — | ข | ข | verified | Chapter 20 · 2<br>Chapter 20 · 18 |
| 3 | 20 | 20.1 ARP | 1 | — | ก | ก | verified_with_note | Chapter 20 · 13<br>Chapter 20 · 11 |
| 4 | 20 | 20.1 ARP / 20.2 IP | 1 | — | ข | ก | verified_with_note | Chapter 20 · 13<br>Chapter 20 · 11 |
| 5 | 20 | 20.2 IP | 1 | — | ข | ข | verified_with_note | Chapter 20 · 16<br>Chapter 20 · 31 |
| 6 | 20 | 20.2 IP | 1 | — | ข | ข | verified | Chapter 20 · 17<br>Chapter 20 · 18 |
| 7 | 20 | 20.2 IP — MTU | 1 | — | ค | ค | verified | Chapter 20 · 24 |
| 8 | 20 | 20.2 IP — Fragmentation | 1 | — | ค | ค | verified | Chapter 20 · 24<br>Chapter 20 · 25 |
| 9 | 20 | 20.3 ICMP | 2 | — | ง | ง | verified | Chapter 20 · 30<br>Chapter 20 · 32 |
| 10 | 20 | 20.3 ICMP | 2 | — | ง | ง | verified_with_note | Chapter 20 · 28<br>Chapter 20 · 10 |
| 11 | 20 | 20.3 ICMP | 2 | — | ง | ง | verified | Chapter 20 · 30 |
| 12 | 20 | 20.3 ICMP — Query | 2 | — | จ | จ | verified | Chapter 20 · 32<br>Chapter 20 · 27 |
| 13 | 20 | 20.3 ICMP — Error reporting | 2 | — | ค | ค | verified | Chapter 20 · 30 |
| 14 | 20 | 20.3 ICMP — Error reporting | 2 | — | ก | ก | verified | Chapter 20 · 30 |
| 15 | 20 | 20.3 ICMP — Error reporting | 2 | — | ง | ง | verified | Chapter 20 · 30 |
| 16 | 20 | 20.3 ICMP — Error reporting | 2 | — | ข | ข | verified | Chapter 20 · 30<br>Chapter 20 · 18 |
| 17 | 20 | 20.2 IPv4 | 2 | 341 | ข | ข | verified_with_note | Chapter 20 · 18 |
| 18 | 20 | 20.4 IPv6 | 3 | 384 | ง | ง | verified | Chapter 20 · 35 |
| 19 | 21 | Unicast / Multicast | 3 | 408 | ข | ข | verified | Chapter 21 · 2<br>Chapter 21 · 47 |
| 20 | 21 | Unicast / Multicast / Broadcast | 3 | 408 | ค | ค | verified | Chapter 21 · 2<br>Chapter 20 · 11 |
| 21 | 21 | 21.1 Unicast Routing | 3 | 393 | ก | ก | verified | Chapter 21 · 2<br>Chapter 21 · 5 |
| 22 | 21 | Autonomous System | 3 | 395 | ข | ข | verified | Chapter 21 · 9<br>Chapter 21 · 8 |
| 23 | 21 | 21.1 Metric | 3 | 394 | ก | ก | verified | Chapter 21 · 3<br>Chapter 21 · 7 |
| 24 | 21 | RIP | 3 | 396 | ค | ค | verified | Chapter 21 · 7<br>Chapter 21 · 10 |
| 25 | 21 | Distance Vector — RIP | 3 | 396 | ค | ค | verified | Chapter 21 · 10<br>Chapter 21 · 11 |
| 26 | 21 | Link State — OSPF | 3 | 399 | ง | ง | verified | Chapter 21 · 16<br>Chapter 21 · 28 |
| 27 | 21 | OSPF Areas | 4 | 399 | ง | ง | verified | Chapter 21 · 15<br>Chapter 21 · 18 |
| 28 | 21 | BGP | 4 | 406 | จ | จ | verified | Chapter 21 · 9<br>Chapter 21 · 33 |
| 29 | 21 | Path Vector — BGP | 4 | 406 | จ | จ | verified_with_note | Chapter 21 · 35<br>Chapter 21 · 36 |
| 30 | 21 | 21.4 MOSPF | 4 | 413 | จ | จ | verified | Chapter 21 · 69<br>Chapter 21 · 78 |
| 31 | 21 | 21.3 IGMP | 4 | 409 | ก | ก | verified | Chapter 21 · 48 |
| 32 | 21 | Multicast Trees | 4 | 412 | ข | ข | verified | Chapter 21 · 69 |
| 33 | 21 | Multicast Trees | 4 | 413 | ค | ค | verified | Chapter 21 · 70 |
| 34 | 21 | RPF | 4 | 415 | ง | ง | verified | Chapter 21 · 87<br>Chapter 21 · 86 |
| 35 | 22 | 22.2 UDP | 4 | 427 | ก | ก | verified | Chapter 22 · 17 |
| 36 | 22 | 22.3 TCP | 5 | 428 | ข | ข | verified | Chapter 22 · 53<br>Chapter 22 · 43 |
| 37 | 22 | Transport Layer | 5 | 423 | ค | ค | verified | Chapter 22 · 3<br>Chapter 22 · 6 |
| 38 | 22 | Port Numbers | 5 | 424 | จ | จ | verified | Chapter 22 · 8<br>Chapter 22 · 10 |
| 39 | 22 | Port Numbers | 5 | 424 | ง | ง | verified | Chapter 22 · 8<br>Chapter 22 · 23 |
| 40 | 22 | 22.2 UDP | 5 | 430 | ก | ก | verified_with_note | Chapter 22 · 17 |
| 41 | 22 | 22.2 UDP | 5 | 430 | ก | ก | verified | Chapter 22 · 17<br>Chapter 22 · 15 |
| 42 | 22 | 22.3 TCP | 5 | 432 | ข | ข | verified | Chapter 22 · 73<br>Chapter 22 · 22 |
| 43 | 22 | 22.2 UDP — Applications | 5 | 430 | ก | ก | verified | Chapter 21 · 44<br>Chapter 22 · 17 |
| 44 | 22 | 22.2 UDP | 5 | 433 | ก | ก | verified_with_note | Chapter 22 · 16<br>Chapter 22 · 19 |
| 45 | 22 | 22.3 TCP — Segments | 6 | 435 | ข | ข | verified | Chapter 22 · 32<br>Chapter 22 · 36 |
| 46 | 22 | Socket Address | 6 | 426 | ก | ก | verified | Chapter 22 · 11 |
| 47 | 22 | 22.2 UDP | 6 | 431 | ข | ข | verified | Chapter 22 · 17<br>Chapter 22 · 20 |
| 48 | 22 | 22.3 TCP — Segment format | 6 | — | ค | ค | verified | Chapter 22 · 36 |
| 49 | 22 | 22.3 TCP — State Transition | 6 | 438 | ข | ข | verified | Chapter 22 · 51<br>Chapter 22 · 52 |
| 50 | 25 | 25.1 Name Space | 6 | 456 | ข | ข | verified | Chapter 25 · 4<br>Chapter 25 · 8 |
| 51 | 25 | DNS — Client/Server | 6 | — | ก | ก | verified_with_note | Chapter 25 · 37<br>Chapter 25 · 43 |
| 52 | 25 | 25.3 Primary/Secondary Server | 6 | 459 | ค | ค | verified | Chapter 25 · 24 |
| 53 | 25 | FQDN / PQDN | 6 | 457 | จ | จ | verified | Chapter 25 · 14 |
| 54 | 25 | 25.4 DNS in the Internet | 7 | 460 | ค | ค | verified_with_note | Chapter 25 · 25<br>Chapter 25 · 27 |
| 55 | 25 | FQDN / PQDN | 7 | 457 | ค | ค | verified | Chapter 25 · 14 |
| 56 | 25 | 25.6 DNS Messages | 7 | 464 | ข | ข | verified | Chapter 25 · 43<br>Chapter 25 · 12 |
| 57 | 25 | 25.5 Resolution | 7 | 463 | จ | จ | verified | Chapter 25 · 39 |
| 58 | 25 | 25.5 Resolution | 7 | 463 | ง | ง | verified | Chapter 25 · 41 |
| 59 | 26 | 26.1 SMTP | 7 | 467 | ก | ก | verified | Chapter 26 · 2<br>Chapter 26 · 12<br>Chapter 26 · 18 |
| 60 | 26 | 26.1 MIME | 7 | 469 | ง | ง | verified | Chapter 26 · 13<br>Chapter 26 · 16 |
| 61 | 26 | 26.1 User Agent | 7 | 469 | ข | ข | verified | Chapter 26 · 7<br>Chapter 26 · 4 |
| 62 | 26 | 26.1 MTA | 7 | 473 | ค | ค | verified | Chapter 26 · 18<br>Chapter 26 · 21 |
| 63 | 26 | 26.2 FTP | 8 | 477 | จ | จ | verified | Chapter 26 · 24<br>Chapter 26 · 26 |
| 64 | 26 | 26.1 Mail Access Protocols | 8 | 475 | ก | ก | verified_with_note | Chapter 26 · 2<br>Chapter 26 · 11<br>Chapter 26 · 23 |
| 65 | 26 | 26.2 FTP — File transfer | 8 | 480 | จ | จ | verified | Chapter 26 · 34 |
| 66 | 27 | 27-2 Dynamic Documents — CGI | 8 | 498 | จ | จ | verified_with_note | Chapter 27 · 37<br>Chapter 27 · 22 |
| 67 | 27 | 27-3 HTTP | 8 | 486 | ก | ก | verified | Chapter 27 · 3<br>Chapter 27 · 4 |
| 68 | 27 | 27-2 Web Documents | 8 | 493 | ง | ง | verified | Chapter 27 · 31 |
| 69 | 27 | 27-1 Browser | 8 | 492 | ค | ค | verified | Chapter 27 · 29<br>Chapter 27 · 27 |
| 70 | 27 | 27-1 WWW Architecture | 8 | 491 | ข | ข | verified | Chapter 27 · 27<br>Chapter 27 · 28 |
| 71 | 27 | 27-2 Active Documents | 8 | 501 | ค | ค | verified | Chapter 27 · 40<br>Chapter 27 · 43 |
| 72 | 20 | IPv4 Subnet Mask | 9 | — | ก | ก | verified_with_note | reference_not_found |
| 73 | 20 | IPv4 Subnet Mask | 9 | — | ข | ข | verified_with_note | reference_not_found |
| 74 | 20 | IPv4 Subnet Mask | 9 | — | ก | ก | verified_with_note | reference_not_found |
| 75 | 20 | Classful Addressing | 9 | — | ข | ข | verified_with_note | reference_not_found |
| 76 | 20 | Classful Addressing | 9 | — | ค | ค | verified_with_note | reference_not_found |
| 77 | 27 | 27-2 Static Documents — HTML | 9 | 494 | จ | จ | verified | Chapter 27 · 34<br>Chapter 27 · 36 |
| 78 | 27 | 27-2 Dynamic Documents | 9 | 497 | ค | ค | verified | Chapter 27 · 37<br>Chapter 27 · 39 |
| 79 | 27 | 27-2 Active Documents | 9 | 500 | ก | ก | verified | Chapter 27 · 40<br>Chapter 27 · 42 |
| 80 | 27 | 27-1 URL | 9 | 487 | ง | ง | verified | Chapter 27 · 30<br>Chapter 27 · 27 |
| 81 | 30 | 30-1 Cryptography components | เพิ่มเติม | — | — | ข | verified | Chapter 30 · 4 |
| 82 | 30 | 30-1 Cryptography components | เพิ่มเติม | — | — | ค | verified | Chapter 30 · 4 |
| 83 | 30 | 30-1 Symmetric-key cryptography | เพิ่มเติม | — | — | ค | verified | Chapter 30 · 10<br>Chapter 30 · 13 |
| 84 | 30 | 30-1 Asymmetric-key cryptography | เพิ่มเติม | — | — | ง | verified | Chapter 30 · 11<br>Chapter 30 · 15 |
| 85 | 30 | 30-1 Categories of cryptography | เพิ่มเติม | — | — | จ | verified | Chapter 30 · 7<br>Chapter 30 · 15 |
| 86 | 30 | 30-2 Substitution cipher | เพิ่มเติม | — | — | ก | verified | Chapter 30 · 20<br>Chapter 30 · 17 |
| 87 | 30 | 30-2 Monoalphabetic cipher | เพิ่มเติม | — | — | ข | verified | Chapter 30 · 21<br>Chapter 30 · 18 |
| 88 | 30 | 30-2 Polyalphabetic cipher | เพิ่มเติม | — | — | ค | verified | Chapter 30 · 22<br>Chapter 30 · 19 |
| 89 | 30 | 30-2 Shift (Caesar) cipher | เพิ่มเติม | — | — | ง | verified | Chapter 30 · 19<br>Chapter 30 · 23<br>Chapter 30 · 24 |
| 90 | 30 | 30-2 Transposition cipher | เพิ่มเติม | — | — | จ | verified | Chapter 30 · 26<br>Chapter 30 · 29 |
| 91 | 29 | Cyber Security — C.I.A. Triad | เพิ่มเติม | — | — | ค | verified | Chapter 29 · 3 |
| 92 | 29 | Firewall | เพิ่มเติม | — | — | ข | verified | Chapter 29 · 4 |
| 93 | 29 | IDS vs IPS | เพิ่มเติม | — | — | ง | verified | Chapter 29 · 5 |
| 94 | 29 | IDS vs IPS | เพิ่มเติม | — | — | ก | verified | Chapter 29 · 5 |
| 95 | 29 | Attack Lifecycle — Reconnaissance | เพิ่มเติม | — | — | จ | verified | Chapter 29 · 9<br>Chapter 29 · 7 |
| 96 | 29 | Attack Lifecycle — Exploit | เพิ่มเติม | — | — | ข | verified | Chapter 29 · 13<br>Chapter 29 · 14 |
| 97 | 29 | Attack Lifecycle — Payload | เพิ่มเติม | — | — | ค | verified | Chapter 29 · 16<br>Chapter 29 · 17 |
| 98 | 29 | Malware — Spyware | เพิ่มเติม | — | — | ง | verified | Chapter 29 · 18<br>Chapter 29 · 16 |
| 99 | 29 | Attack Lifecycle — Command & Control | เพิ่มเติม | — | — | ก | verified | Chapter 29 · 20<br>Chapter 29 · 22 |
| 100 | 29 | Cyber Attack Lifecycle — 4 ระยะ | เพิ่มเติม | — | — | จ | verified | Chapter 29 · 7<br>Chapter 29 · 6 |

## 5. Document inventory

| Document ID | ไฟล์ต้นฉบับ | ชื่อบทจากเนื้อหา | หน้า | ขนาด | Text layer | หมายเหตุ |
|---|---|---|---|---|---|---|
| `final-exam` | Final-Net ตรวจแล้ว.pdf | Final Exam: ข้อสอบปลายภาค CPE330 (ฉบับตรวจแล้ว) | 9 | 2.3 MB | partial | ภาพสแกนพร้อมไฮไลต์และลายมือ ข้อความโจทย์ถอดจากภาพหน้าเอกสาร |
| `chapter-20` | Chapter 20_NetworkLayerIP)AfterMidterm.pdf | Chapter 20: Network Layer Protocols: ARP, IPv4, ICMPv4, IPv6, and ICMPv6 | 45 | 27.8 MB | partial |  |
| `chapter-21` | Chapter 21_RoutingProtocol).pdf | Chapter 21: Unicast and Multicast Routing: Routing Protocols | 99 | 10.0 MB | partial |  |
| `chapter-22` | Chapter 22_TransportProtocol).pdf | Chapter 22: Process-to-Process Delivery: UDP and TCP | 74 | 19.8 MB | partial |  |
| `chapter-24` | Chapter 24_ClientServer).pdf | Chapter 24: Client-Server Model: Socket Interface | 15 | 0.5 MB | partial |  |
| `chapter-25` | Chapter 25_DNS).pdf | Chapter 25: Domain Name System | 46 | 36.7 MB | partial |  |
| `chapter-26` | Chapter 26_SMT-FTPFinal).pdf | Chapter 26: SMTP and FTP | 39 | 26.6 MB | partial |  |
| `chapter-27` | newChapter 27_2_HTTP-WWW.pdf | Chapter 27: WWW and HTTP | 44 | 13.6 MB | partial |  |
| `chapter-30` | newChapter 27 OKCrytography.pdf | Chapter 30: Cryptography | 31 | 17.7 MB | partial | ชื่อไฟล์ระบุ "Chapter 27" แต่สไลด์ชื่อเรื่องภายในเอกสารระบุ "Chapter 30 Cryptography" |
| `chapter-29` | Chapter 29_Cyber_Attack_Lifecycle.pdf | Chapter 29: Cyber Attack Lifecycle (Pegasus case study) | 48 | 112.4 MB | image-only | ไฟล์ขนาดใหญ่ (~118 MB) และเป็นภาพเกือบทั้งหมด การเปิดครั้งแรกอาจใช้เวลานาน |

ข้อสังเกต: ไม่มีข้อสอบปลายภาคข้อใดมาจาก Chapter 24 (Client-Server), Chapter 30 (Cryptography) หรือ Chapter 29 (Cyber Attack Lifecycle) เอกสารเหล่านี้แสดงในหน้าเอกสารประกอบเท่านั้น
