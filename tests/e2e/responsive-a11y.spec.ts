import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/practice/setup', '/questions', '/materials', '/history', '/settings', '/chapters'];

test.describe('responsive & accessibility', () => {
  for (const path of PAGES) {
    test(`no horizontal overflow and no serious axe violations: ${path}`, async ({ page }, info) => {
      await page.goto(path);
      await expect(page.getByRole('main')).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'horizontal overflow px').toBeLessThanOrEqual(0);
      const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const serious = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(
        serious.map((v) => `${v.id}: ${v.nodes.length}`),
        info.project.name,
      ).toEqual([]);
    });
  }

  test('practice session with answer revealed: no overflow, touch targets >= 44px', async ({ page }) => {
    await page.goto('/practice/setup');
    await page.getByRole('button', { name: 'เริ่มฝึกทำข้อสอบ' }).click();
    await page.locator('[data-choice-id="a"]').click();
    await page.getByRole('button', { name: 'ตรวจคำตอบ' }).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const small = await page
      .locator('main button:visible, main a:visible')
      .evaluateAll(
        (els) => els.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0 && r.height < 44).length,
      );
    expect(small).toBe(0);
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  });

  test('dark mode keeps contrast', async ({ page }) => {
    await page.goto('/settings');
    await page.getByRole('radio', { name: 'มืด' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    const res = await new AxeBuilder({ page }).withTags(['wcag2aa']).analyze();
    expect(res.violations.filter((v) => v.id === 'color-contrast').map((v) => v.nodes.length)).toEqual([]);
  });
});
