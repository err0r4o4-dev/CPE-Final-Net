import { test } from '@playwright/test';

/** Captures review screenshots (desktop / tablet / mobile) into test-results/screens. Not a pixel-diff test. */
const SIZES = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 },
];

for (const s of SIZES) {
  test(`screenshots ${s.name}`, async ({ page }) => {
    await page.setViewportSize({ width: s.width, height: s.height });
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/');
    await page.screenshot({ path: `test-results/screens/${s.name}-dashboard.png`, fullPage: true });
    await page.goto('/practice/setup');
    await page.getByRole('button', { name: 'เริ่มฝึกทำข้อสอบ' }).click();
    await page.locator('[data-choice-id="a"]').click();
    await page.getByRole('button', { name: 'ตรวจคำตอบ' }).click();
    await page.screenshot({ path: `test-results/screens/${s.name}-practice.png`, fullPage: true });
    await page.goto('/exam/setup');
    await page.getByRole('button', { name: 'เริ่มทำข้อสอบ' }).click();
    await page.screenshot({ path: `test-results/screens/${s.name}-exam.png`, fullPage: true });
    await page.goto('/questions');
    await page.screenshot({ path: `test-results/screens/${s.name}-questions.png` });
  });
}
