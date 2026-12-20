import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = [
  '/',
  '/about',
  '/admission',
  '/contact',
  '/departments/chemical',
  '/departments/petroleum',
  '/departments/environmental',
  '/departments/it',
  '/components',
  '/admin/login',
];

for (const path of PAGES) {
  test(`إمكانية الوصول (WCAG 2.1 AA): ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const summary = violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(summary, summary.join('\n')).toEqual([]);
  });
}

test('إمكانية الوصول: صفحة 404 وقائمة الجوال المفتوحة', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.evaluate(() => {
    history.pushState({}, '', '/no-such-page');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('الصفحة غير موجودة');
  let { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  if (isMobile) {
    await page.goto('/');
    await page.getByRole('button', { name: 'القائمة', exact: true }).click();
    ({ violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze());
    expect(violations.map((v) => v.id)).toEqual([]);
  }
});

test.describe('لوحة المفاتيح والتركيز', () => {
  test('رابط «تخطَّ إلى المحتوى» يبقى في الصفحة نفسها وينقل التركيز إلى المحتوى', async ({ page, isMobile }) => {
    test.skip(isMobile, 'لوحة المفاتيح على سطح المكتب');
    for (const path of ['/', '/about', '/departments/petroleum']) {
      await page.goto(path);
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'تخطَّ إلى المحتوى' });
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press('Enter');
      expect(new URL(page.url()).pathname, path).toBe(path);
      await expect(page.locator('main#main')).toBeFocused();
    }
  });

  test('كل عنصر تفاعلي يصله التركيز له حلقة ظاهرة بتباين 3:1 على الأقل مع خلفيته', async ({ page, isMobile }) => {
    test.skip(isMobile, 'لوحة المفاتيح على سطح المكتب');
    for (const path of ['/', '/about', '/admission', '/contact', '/departments/it', '/components']) {
      await page.goto(path);
      const interactive = await page.locator('a[href], button').count();
      const bad: string[] = [];
      for (let i = 0; i < interactive + 2; i++) {
        await page.keyboard.press('Tab');
        const r = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body || el.id === 'main') return null;
          const lum = (c: number[]) => {
            const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
            return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
          };
          const parse = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
          const cs = getComputedStyle(el);
          const oc = parse(cs.outlineColor);
          let bg: number[] = [255, 255, 255];
          for (let n: HTMLElement | null = el.parentElement; n; n = n.parentElement) {
            const b = parse(getComputedStyle(n).backgroundColor);
            if (b.length >= 3 && (b.length === 3 || b[3] > 0.9)) { bg = b; break; }
          }
          const l1 = lum(oc), l2 = lum(bg);
          const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          return { name: (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30), width: parseFloat(cs.outlineWidth), style: cs.outlineStyle, ratio: Math.round(ratio * 100) / 100 };
        });
        if (r && (r.style === 'none' || r.width < 2 || r.ratio < 3)) bad.push(`${path} «${r.name}» ${r.style} ${r.width}px ${r.ratio}:1`);
      }
      expect(bad, bad.join('\n')).toEqual([]);
    }
  });
});

test('إعادة التدفق: لا تمرير أفقي عند 320px في أي صفحة', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['/', '/about', '/admission', '/contact', '/departments/chemical', '/departments/petroleum', '/departments/environmental', '/departments/it', '/admin/login']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('روابط «تفاصيل القسم» تختلف أسماؤها خارج سياقها', async ({ page }) => {
  await page.goto('/');
  const names = await page.locator('app-department-card a.link-more').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(names).toHaveLength(4);
  expect(new Set(names).size).toBe(4);
  for (const n of names) expect(n).toMatch(/^تفاصيل القسم: /);
});
