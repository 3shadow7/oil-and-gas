import { expect, test } from '@playwright/test';
import { mockFirebase } from './helpers/firebase-mock';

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

  async function signIn(page: import('@playwright/test').Page, email = 'admin@zog.test', password = 'a-long-password') {
    await page.goto('/admin/login');
    await page.getByLabel('البريد الإلكتروني').fill(email);
    await page.getByLabel('كلمة المرور').fill(password);
    await page.getByRole('button', { name: 'دخول' }).click();
  }

  test('بيانات دخول خاطئة: رسالة عامة لا تكشف أيهما الخطأ، وتبقى في صفحة الدخول', async ({ page }) => {
    await mockFirebase(page, 'invalid');
    await signIn(page);
    await expect(page.getByRole('alert')).toContainText('البريد أو كلمة المرور غير صحيحة');
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/); // ولا يزال /admin محمياً
  });

  test('انقطاع الاتصال: رسالة واضحة', async ({ page }) => {
    await mockFirebase(page, 'offline');
    await signIn(page);
    await expect(page.getByRole('alert')).toContainText('تعذّر الاتصال');
  });

  test('محاولات كثيرة: رسالة انتظار', async ({ page }) => {
    await mockFirebase(page, 'too-many');
    await signIn(page);
    await expect(page.getByRole('alert')).toContainText('محاولات كثيرة');
  });

  test('دخول ناجح: اللوحة بلا رأس الموقع، البريد ظاهر، الجلسة تبقى بعد إعادة التحميل، والخروج يغلقها', async ({ page }) => {
    const unexpected = await mockFirebase(page, 'ok');
    await signIn(page);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { level: 1, name: 'الأخبار' })).toBeVisible();
    await expect(page.locator('.bar__email')).toContainText('admin@zog.test');
    await expect(page.locator('app-site-header')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');

    await page.reload(); // الجلسة محفوظة: لا يطلب الدخول من جديد
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator('.bar__email')).toContainText('admin@zog.test');

    await page.getByRole('button', { name: 'خروج' }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
    expect(unexpected, unexpected.join('\n')).toEqual([]);
  });

  test('زائر مسجّل الدخول يُحوَّل من صفحة الدخول إلى اللوحة', async ({ page }) => {
    await mockFirebase(page, 'ok');
    await signIn(page);
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/login');
    await expect(page).toHaveURL(/\/admin$/);
  });

  test('صفحة الدخول لا تحمّل أي سكربت أو إطار من Google عند فتحها', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.hostname !== 'localhost') external.push(r.url());
    });
    await page.goto('/admin/login', { waitUntil: 'networkidle' });
    expect(external, external.join('\n')).toEqual([]);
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
