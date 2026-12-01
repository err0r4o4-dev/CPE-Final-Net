import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
});

async function startExam(page: Page, opts: { timer: boolean }) {
  await page.goto('/exam/setup');
  await page.getByRole('radio', { name: '10 ข้อ' }).click();
  const timer = page.getByRole('switch', { name: /เปิดตัวจับเวลา/ });
  if ((await timer.getAttribute('aria-checked')) !== String(opts.timer)) await timer.click();
  await page.getByRole('button', { name: 'เริ่มทำข้อสอบ' }).click();
  await expect(page).toHaveURL(/\/exam\/session/);
}

test('exam: no answers/explanations revealed during the exam; score computed after submit', async ({ page }) => {
  await startExam(page, { timer: false });
  // Scoring keys for Q1..Q10: a b a a b b c c d d (Q4 = ก, confirmed by instructor; original mark was ข)
  const answers = ['a', 'b', 'a', 'a', 'b', 'b', 'c', 'c', 'd'] as const; // Q10 left unanswered
  for (let i = 0; i < answers.length; i++) {
    await page.locator(`[data-choice-id="${answers[i]}"]`).click();
    await expect(page.getByText('ตอบถูกต้อง')).toHaveCount(0);
    await expect(page.getByText('คำอธิบาย')).toHaveCount(0);
    await expect(page.getByText('แหล่งอ้างอิง')).toHaveCount(0);
    await page.getByRole('button', { name: /ถัดไป/ }).click();
  }
  // Change an answer before submit (Q1 → wrong, then back to right)
  await page.getByRole('button', { name: /^ข้อ 1 / }).click();
  await page.locator('[data-choice-id="e"]').click();
  await page.locator('[data-choice-id="a"]').click();

  // Flag Q3
  await page.getByRole('button', { name: /^ข้อ 3 / }).click();
  await page.getByRole('button', { name: 'ปักธงไว้ทบทวน' }).click();
  await expect(page.getByRole('button', { name: /ข้อ 3 .*ปักธง/ })).toBeVisible();

  // Refresh keeps state
  await page.reload();
  await expect(page.getByText('ตอบแล้ว 9 / 10')).toBeVisible();

  await page.getByRole('complementary').getByRole('button', { name: 'ส่งข้อสอบ' }).click();
  await expect(page.getByText(/ยังมี 1 ข้อที่ยังไม่ได้ตอบ/)).toBeVisible();
  const confirm = page.getByRole('button', { name: 'ยืนยันส่งข้อสอบ' });
  await confirm.dblclick(); // double-submit must be harmless
  await expect(page).toHaveURL(/\/exam\/results\//);
  await expect(page.getByTestId('score')).toHaveText('9/10');

  // Exactly one history entry
  const n = await page.evaluate(() => JSON.parse(localStorage.getItem('cpe330.history.v1') ?? '[]').length);
  expect(n).toBe(1);
  // Results reveal explanation + references
  await page.getByRole('button', { name: /ข้อ 1 / }).click();
  await expect(page.getByText('แหล่งอ้างอิง').first()).toBeVisible();

  // Session cleared; going back does not resubmit
  await page.goto('/exam/session');
  await expect(page.getByText('ยังไม่มีการสอบที่กำลังดำเนินอยู่')).toBeVisible();
});

test('exam: timer shows warning and auto-submits when time runs out', async ({ page }) => {
  await page.clock.install();
  await startExam(page, { timer: true });
  await page.locator('[data-choice-id="a"]').click();
  await expect(page.getByRole('timer')).toContainText('60:00');
  await page.clock.fastForward('56:00');
  await expect(page.getByRole('alert')).toContainText('เหลือเวลาไม่ถึง 5 นาที');
  await page.clock.fastForward('04:05');
  await expect(page).toHaveURL(/\/exam\/results\//);
  await expect(page.getByText('ส่งอัตโนมัติเมื่อหมดเวลา')).toBeVisible();
  await expect(page.getByTestId('score')).toHaveText('1/10');
});

test('exam: shuffled choices keep the correct answer bound to the original choice', async ({ page }) => {
  await page.goto('/exam/setup');
  await page.getByRole('radio', { name: '10 ข้อ' }).click();
  await page.getByRole('switch', { name: /สุ่มลำดับตัวเลือก/ }).click();
  await page.getByRole('switch', { name: /เปิดตัวจับเวลา/ }).click();
  await page.getByRole('button', { name: 'เริ่มทำข้อสอบ' }).click();
  const keys: Record<string, string> = { ARP: 'q01' };
  void keys;
  // Q1 correct choice is the one whose text is "ARP" regardless of position
  await page.getByRole('radio', { name: /ARP$/ }).click();
  await page.getByRole('complementary').getByRole('button', { name: 'ส่งข้อสอบ' }).click();
  await page.getByRole('button', { name: 'ยืนยันส่งข้อสอบ' }).click();
  await expect(page.getByTestId('score')).toHaveText('1/10');
});
