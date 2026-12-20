import { expect, test } from '@playwright/test';

test.describe('لوحة التحكم /admin (الهيكل)', () => {
  test('الدخول إلى /admin بلا تسجيل يحوّل إلى صفحة الدخول مع تذكّر الوجهة', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login\?returnUrl=%2Fadmin$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('تسجيل الدخول');
  });

  test('مسار فرعي غير معروف في اللوحة يصل أيضاً إلى صفحة الدخول', async ({ page }) => {
    await page.goto('/admin/anything/else');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('صفحة الدخول موسومة noindex وبلا ترويسة الموقع وتذييله', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page).toHaveTitle('تسجيل الدخول | لوحة التحكم');
    await expect(page.locator('app-site-header')).toHaveCount(0);
    await expect(page.locator('app-site-footer')).toHaveCount(0);
    await expect(page.locator('main#main')).toHaveCount(1);
  });

  test('الحقول بتسمياتها، وإرسال نموذج فارغ يعرض الأخطاء بالعربية ولا يرسل شيئاً', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByLabel('البريد الإلكتروني')).toBeVisible();
    await expect(page.getByLabel('كلمة المرور')).toBeVisible();
    await page.getByRole('button', { name: 'دخول' }).click();
    await expect(page.locator('#email-error')).toContainText('مطلوب');
    await expect(page.locator('#password-error')).toContainText('مطلوب');
    await expect(page.getByLabel('البريد الإلكتروني')).toBeFocused();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('في الإنتاج قبل ربط Firebase: أي محاولة دخول تُرفض برسالة واضحة (لا دخول تجريبي)', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('البريد الإلكتروني').fill('demo@example.com');
    await page.getByLabel('كلمة المرور').fill('demo-1234');
    await page.getByRole('button', { name: 'دخول' }).click();
    await expect(page.getByRole('alert')).toContainText('غير مفعّل بعد');
    await expect(page).toHaveURL(/\/admin\/login/);
    // ولا يزال /admin محمياً
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('الجوال: لا تمرير أفقي في صفحة الدخول حتى عند 320px، وأهداف اللمس 44px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/admin/login');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    for (const box of [await page.getByLabel('البريد الإلكتروني').boundingBox(), await page.getByRole('button', { name: 'دخول' }).boundingBox(), await page.getByRole('link', { name: 'العودة إلى الموقع' }).boundingBox()]) {
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  test('رابط «العودة إلى الموقع» يعيد الترويسة والتذييل ووسم noindex يزول', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByRole('link', { name: 'العودة إلى الموقع' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('app-site-header')).toHaveCount(1);
    await expect(page.locator('app-site-footer')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('robots.txt يمنع /admin، والصفحات العامة لا تتأثر', async ({ request, page }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Allow: /');
    await page.goto('/about');
    await expect(page.locator('app-site-header')).toHaveCount(1);
  });
});
