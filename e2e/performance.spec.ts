import { expect, test } from '@playwright/test';

const KB = 1024;

test.describe('ميزانية الأداء', () => {
  for (const path of ['/', '/admission', '/departments/petroleum']) {
    test(`حجم ما يُحمَّل في ${path}`, async ({ page }) => {
      const sizes = { js: 0, css: 0, font: 0, image: 0, all: 0 };
      page.on('response', async (res) => {
        try {
          const n = (await res.body()).length;
          const type = res.headers()['content-type'] ?? '';
          sizes.all += n;
          if (type.includes('javascript')) sizes.js += n;
          else if (type.includes('css')) sizes.css += n;
          else if (res.url().includes('.woff')) sizes.font += n;
          else if (type.startsWith('image')) sizes.image += n;
        } catch {
          /* طلب أُلغي */
        }
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      // قبل الضغط (الخادم هنا لا يضغط)؛ الاستضافة تضغط فيصغر الجافاسكربت إلى ثلثه تقريباً
      expect(sizes.js, 'js').toBeLessThanOrEqual(330 * KB);
      expect(sizes.css, 'css').toBeLessThanOrEqual(20 * KB);
      expect(sizes.font, 'fonts').toBeLessThanOrEqual(350 * KB);
      expect(sizes.image, 'images').toBeLessThanOrEqual(40 * KB);
      expect(sizes.all, 'total').toBeLessThanOrEqual(800 * KB);
    });
  }

  test('كود لوحة التحكم لا يصل إلى زوار الموقع', async ({ page }) => {
    const bodies: string[] = [];
    page.on('response', async (res) => {
      if ((res.headers()['content-type'] ?? '').includes('javascript')) {
        try {
          bodies.push(await res.text());
        } catch {
          /* طلب أُلغي */
        }
      }
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    const all = bodies.join('\n');
    // عنوانا صفحتين في إعداد المسارات مقبولان في الحزمة الرئيسية، أما ما يلي فلا يجوز أن يصل إلى الزوار
    const leaked = ['كلمة المرور', 'البريد أو كلمة المرور', 'invalid-credentials', 'demo-1234', 'AUTH_PORT', 'ReactiveFormsModule', 'zog-institute', 'AIzaSy', 'identitytoolkit', 'firebaseapp.com'].filter((s) => all.includes(s));
    expect(leaked).toEqual([]);
  });

  test('لا تحميل لصورة الشعار الكاملة بلا حاجة (الشعار المختار صغير)', async ({ page }) => {
    await page.goto('/');
    const logo = page.locator('header img.brand__logo');
    const src = await logo.evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(src).toMatch(/logo-(200|300)\.png$/);
  });
});

test.describe('الأيقونات وملفات الموقع', () => {
  test('أيقونة التبويب ليست أيقونة Angular الافتراضية وأيقونة الجوال موجودة', async ({ request }) => {
    const fav = await request.get('/favicon.ico');
    expect(fav.ok()).toBe(true);
    expect((await fav.body()).length).not.toBe(15086);
    expect((await fav.body()).length).toBeLessThan(10 * KB);
    const touch = await request.get('/apple-touch-icon.png');
    expect(touch.ok()).toBe(true);
    expect(touch.headers()['content-type']).toContain('image/png');
  });

  test('robots.txt يسمح بالأرشفة، ووسم لون المتصفح موجود', async ({ page, request }) => {
    const robots = await request.get('/robots.txt');
    expect(await robots.text()).toContain('Allow: /');
    await page.goto('/');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0f2e3d');
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  });
});
