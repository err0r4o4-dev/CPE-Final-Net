import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
});

test('practice: answer, check, see explanation and reference, progress recorded', async ({ page }) => {
  await page.goto('/practice/setup');
  await expect(page.getByRole('radiogroup', { name: 'จำนวนข้อ' })).toHaveCount(0);
  await expect(page.getByText('พร้อมเริ่ม 100 ข้อ')).toBeVisible();
  await page.getByRole('button', { name: 'เริ่มฝึกทำข้อสอบ' }).click();
  await expect(page).toHaveURL(/\/practice\/session/);
  await expect(page.getByRole('heading', { name: 'ข้อที่ 1 จาก 100', exact: true })).toBeVisible();

  // No answer shown before checking
  await expect(page.getByText('ตอบถูกต้อง')).toHaveCount(0);
  const check = page.getByRole('button', { name: 'ตรวจคำตอบ' });
  await expect(check).toBeDisabled();

  await page.locator('[data-choice-id="a"]').click();
  await check.click();
  await expect(page.getByText('ตอบถูกต้อง').first()).toBeVisible();
  await expect(page.getByText('ARP: IP → MAC ภายในเครือข่ายท้องถิ่น').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /เปิดเอกสาร/ }).first()).toHaveAttribute(
    'href',
    /\/materials\/chapter-20\?page=\d+/,
  );

  // Wrong answer on Q2 (answer is ข)
  await page.getByRole('button', { name: /ข้อถัดไป/ }).click();
  await page.locator('[data-choice-id="a"]').click();
  await page.getByRole('button', { name: 'ตรวจคำตอบ' }).click();
  await expect(page.getByText('ตอบไม่ถูกต้อง').first()).toBeVisible();

  // Resume after refresh: still on Q2 with answer locked
  await page.reload();
  await expect(page.getByRole('heading', { name: 'ข้อที่ 2 จาก 100', exact: true })).toBeVisible();
  await expect(page.getByText('ตอบไม่ถูกต้อง').first()).toBeVisible();

  // Dashboard uses real stored data
  await page.goto('/');
  await expect(page.getByRole('link', { name: /ฝึกต่อจากเดิม/ })).toBeVisible();
  await page.goto('/review');
  await expect(page.getByText('โปรโตคอลใดใช้สำหรับกำหนดตำแหน่งของ Network และ Host?')).toBeVisible();
});

test('practice desktop and mobile: unchecked choices survive question navigation and reload', async ({ page }) => {
  await page.goto('/practice/setup');
  await page.getByRole('button', { name: 'เริ่มฝึกทำข้อสอบ' }).click();
  const firstChoice = page.locator('[data-choice-id="a"]');
  const secondChoice = page.locator('[data-choice-id="b"]');
  const check = page.getByRole('button', { name: 'ตรวจคำตอบ' });

  await firstChoice.click();
  await page.getByRole('button', { name: /ข้อถัดไป/ }).click();
  await expect(check).toBeDisabled();
  await secondChoice.click();
  await page.getByRole('button', { name: /ข้อก่อนหน้า/ }).click();
  await expect(firstChoice).toHaveAttribute('aria-checked', 'true');

  await page.reload();
  await expect(firstChoice).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('ตอบถูกต้อง')).toHaveCount(0);
  await expect(check).toBeEnabled();
  await expect(page.locator('[aria-label="ความคืบหน้าชุดฝึก"]')).toHaveAttribute('aria-valuenow', '0');
  const resumedChoice = page.locator('[data-choice-id="c"]');
  await resumedChoice.click();
  await check.click();
  await expect(resumedChoice).toHaveAttribute('aria-checked', 'true');
  await expect(resumedChoice).toBeDisabled();
  await expect(page.locator('[aria-label="ความคืบหน้าชุดฝึก"]')).toHaveAttribute('aria-valuenow', '1');

  await page.getByRole('button', { name: /ข้อถัดไป/ }).click();
  await expect(secondChoice).toHaveAttribute('aria-checked', 'true');
  await expect(check).toBeEnabled();
});

test('practice: keyboard can select a choice with arrow keys and submit', async ({ page }) => {
  await page.goto('/practice/setup');
  await page.getByRole('button', { name: 'เริ่มฝึกทำข้อสอบ' }).click();
  const first = page.locator('[data-choice-id="a"]');
  await first.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('[data-choice-id="b"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-choice-id="b"]')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(first).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('button', { name: 'ตรวจคำตอบ' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('ตอบถูกต้อง').first()).toBeVisible();
});

test('question bank: search, filter, detail and bookmark', async ({ page }) => {
  await page.goto('/questions');
  await expect(page.getByText('พบ 100 ข้อ')).toBeVisible();
  await page.getByRole('searchbox', { name: 'ค้นหาคำถาม' }).fill('Applet');
  await expect(page.getByText('พบ 1 ข้อ')).toBeVisible();
  await expect(page.getByText('ภาษาโปรแกรมอะไรใช้สำหรับการสร้าง Applet?')).toBeVisible();
  await page.getByRole('searchbox', { name: 'ค้นหาคำถาม' }).fill('');
  await page.getByRole('combobox', { name: 'กรองตามสถานะการตรวจสอบ' }).selectOption('needs_review');
  await expect(page.getByText('พบ 0 ข้อ')).toBeVisible();
  await page.getByRole('combobox', { name: 'กรองตามสถานะการตรวจสอบ' }).selectOption('verified_with_note');
  await expect(page.getByText('โปรโตคอลใดที่ทำการ Unicasting เมื่อพบโฮสต์ปลายทางที่ต้องการแล้ว?')).toBeVisible();
  // Q4: instructor-confirmed answer (ก) differs from the original marked key (ข); both are shown
  await page.goto('/questions/q04');
  await page.getByRole('button', { name: 'ดูเฉลยทันที' }).click();
  await expect(page.getByText('เฉลยต้นฉบับ: ข · เฉลยที่ตรวจสอบแล้ว: ก')).toBeVisible();
  await page.goto('/questions/q18');
  await page.getByRole('button', { name: 'ดูเฉลยทันที' }).click();
  await expect(page.getByText('IPv6 = 128 bits = 16 bytes = 32 hex digits')).toBeVisible();
  await page.getByRole('button', { name: 'บันทึกข้อนี้' }).click();
  await page.goto('/bookmarks');
  await expect(page.getByText('IPV6 มีขนาดของ Address กี่บิท?')).toBeVisible();
});

test('every route renders on direct load (no 404)', async ({ page }) => {
  for (const path of [
    '/',
    '/practice/setup',
    '/practice/session',
    '/exam/setup',
    '/exam/session',
    '/exam/results/none',
    '/questions',
    '/questions/q01',
    '/chapters',
    '/chapters/ch21',
    '/review',
    '/bookmarks',
    '/history',
    '/materials',
    '/materials/chapter-20?page=13',
    '/settings',
  ]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole('main')).toBeVisible();
  }
});

test('PDF deep link opens the requested page and clamps out-of-range pages', async ({ page }) => {
  await page.goto('/materials/chapter-20?page=13');
  await expect(page.getByRole('heading', { name: /Network Layer Protocols/ })).toBeVisible();
  await expect(page.getByLabel('หมายเลขหน้า')).toHaveValue('13');
  await expect(page.getByTestId('page-count')).toHaveText('/ 45');
  await page.getByRole('button', { name: 'หน้าถัดไป' }).click();
  await expect(page).toHaveURL(/page=14/);
  await page.goto('/materials/chapter-20?page=999');
  await expect(page.getByLabel('หมายเลขหน้า')).toHaveValue('1');
});

test('reset progress requires confirmation', async ({ page }) => {
  await page.goto('/questions/q01');
  await page.getByRole('button', { name: 'บันทึกข้อนี้' }).click();
  await page.goto('/settings');
  await page.getByRole('button', { name: 'รีเซ็ตความคืบหน้าทั้งหมด' }).click();
  await page.getByRole('button', { name: 'ยกเลิก' }).click();
  expect(await page.evaluate(() => localStorage.getItem('cpe330.bookmarks.v1'))).toContain('q01');
  await page.getByRole('button', { name: 'รีเซ็ตความคืบหน้าทั้งหมด' }).click();
  await page.getByRole('button', { name: 'ยืนยันรีเซ็ต' }).click();
  await expect(page.getByRole('status')).toHaveText('รีเซ็ตความคืบหน้าเรียบร้อยแล้ว');
  expect(await page.evaluate(() => localStorage.getItem('cpe330.bookmarks.v1'))).toBeNull();
});
