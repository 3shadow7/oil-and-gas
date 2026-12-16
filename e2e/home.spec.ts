import { expect, test } from '@playwright/test';

test.describe('الصفحة الرئيسية', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('اللغة عربية والاتجاه من اليمين لليسار', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('العنوان الرئيسي واسم المعهد ظاهران', async ({ page }) => {
    await expect(page).toHaveTitle(/معهد الزاوية العالي/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('قطاع الطاقة');
  });

  test('الأقسام الأربعة والأخبار الثلاثة ظاهرة', async ({ page }) => {
    await expect(page.locator('app-department-card')).toHaveCount(4);
    await expect(page.locator('app-news-card')).toHaveCount(3);
  });

  test('لا يوجد تمرير أفقي للصفحة', async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('رابط الأقسام ينقل إلى قسم الأقسام', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'القائمة', exact: true });
    if (await toggle.isVisible()) await toggle.click();
    await page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('link', { name: 'الأقسام' }).click();
    await expect(page).toHaveURL(/#departments$/);
    await expect(page.locator('#departments')).toBeInViewport();
  });

  test('زر شروط القبول يفتح صفحة القبول والتسجيل', async ({ page }) => {
    await page.getByRole('link', { name: 'شروط القبول', exact: true }).click();
    await expect(page).toHaveURL(/\/admission$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('القبول والتسجيل');
  });

  test('أهداف الروابط والأزرار لا تقل عن 44 بكسل', async ({ page }) => {
    for (const name of ['شروط القبول', 'تصفّح الأقسام', 'اسأل عن التسجيل']) {
      const box = await page.getByRole('link', { name, exact: true }).boundingBox();
      expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('صفحة غير موجودة', () => {
  test('المسار المجهول يعرض رسالة 404 وزر العودة', async ({ page }) => {
    await page.goto('/');
    // التنقل داخل المتصفح: الاستضافة الثابتة (W1) هي التي تتولى الـ 404 على مستوى الخادم.
    await page.evaluate(() => {
      history.pushState({}, '', '/no-such-page');
      dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('الصفحة غير موجودة');
    await page.getByRole('link', { name: 'العودة إلى الرئيسية' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('قطاع الطاقة');
  });
});

test.describe('الشعار الرسمي', () => {
  test('يظهر في الترويسة بارتفاع 64px وفي التذييل بارتفاع 96px', async ({ page }) => {
    await page.goto('/');
    const logos = page.getByRole('img', { name: 'شعار معهد الزاوية العالي' });
    await expect(logos).toHaveCount(2);
    for (const logo of await logos.all()) {
      await logo.scrollIntoViewIfNeeded(); // شعار التذييل يُحمَّل كسولاً عند الاقتراب منه
      await expect(logo).toBeVisible();
      await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
    // ارتفاع الصورة نفسها (بدون حشوة المربع الأبيض في التذييل)
    const sizes = await logos.evaluateAll((imgs) =>
      imgs.map((img) => {
        const s = getComputedStyle(img);
        return { height: parseFloat(s.height), padding: parseFloat(s.paddingTop) };
      }),
    );
    expect(sizes[0].height).toBeCloseTo(64, 0);
    expect(sizes[1].height).toBeCloseTo(96, 0);
    expect(sizes[1].padding).toBe(8);
  });
});

test.describe('بيانات التواصل والقبول', () => {
  test('التذييل يعرض الهاتفين والبريد كروابط', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer#contact');
    await expect(footer.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(footer.locator('a[href="mailto:zog@edu.ly"]')).toBeVisible();
    await expect(footer).toContainText('الزاوية');
  });

  test('قسم القبول يعرض المستندات المطلوبة', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#admission li')).toHaveCount(9);
  });

  test('لا توجد نصوص مؤقتة بين أقواس إلا التاريخ والأخبار', async ({ page }) => {
    await page.goto('/');
    const text = (await page.locator('app-home, app-site-footer').allInnerTexts()).join(' ');
    const rest = text.replace(/\[التاريخ\]/g, '').replace(/\[عنوان الخبر[^\]]*\]/g, '');
    expect(rest).not.toContain('[');
  });
});

test.describe('الخطوط', () => {
  test('كل الطلبات من نفس النطاق والخطوط المستضافة تُحمَّل', async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? 'http://localhost:4000').origin;
    const external: string[] = [];
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (url.protocol.startsWith('http') && url.origin !== origin) {
        external.push(req.url());
      }
    });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(external).toEqual([]);
    const loaded = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    );
    expect(loaded.join(' ')).toContain('Amiri');
    expect(loaded.join(' ')).toContain('IBM Plex Sans Arabic');
  });
});

test.describe('قائمة الجوال', () => {
  test('على الجوال: القائمة مغلقة، والزر يفتحها ويغلقها، والرابط يغلقها', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'خاص بالجوال');
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'القائمة', exact: true });
    const nav = page.getByRole('navigation', { name: 'القائمة الرئيسية' });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    const box = (await toggle.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);

    // الزر يجاور الشعار في الصف نفسه (لا يقع تحته)
    const brand = (await page.getByRole('link', { name: 'الصفحة الرئيسية' }).boundingBox())!;
    const dy = Math.abs(box.y + box.height / 2 - (brand.y + brand.height / 2));
    expect(dy).toBeLessThan(brand.height / 2);
    expect(box.x + box.width).toBeLessThanOrEqual(brand.x + 1);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link')).toHaveCount(5);

    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();

    await toggle.click();
    await nav.getByRole('link', { name: 'الأخبار' }).click();
    await expect(page).toHaveURL(/#news$/);
    await expect(nav).toBeHidden();
  });

  test('على سطح المكتب: لا يظهر الزر والروابط ظاهرة', async ({ page, isMobile }) => {
    test.skip(isMobile, 'خاص بسطح المكتب');
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'القائمة', exact: true })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('link')).toHaveCount(5);
  });

  test('على أضيق جوال (320px) يبقى الزر ظاهراً بلا تمرير أفقي', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'خاص بالجوال');
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'القائمة', exact: true });
    await expect(toggle).toBeInViewport({ ratio: 1 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('لا تمرير أفقي والقائمة مفتوحة على الجوال', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'خاص بالجوال');
    await page.goto('/');
    await page.getByRole('button', { name: 'القائمة', exact: true }).click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('صفحة مراجعة المكونات', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/components');
  });

  test('تُحمَّل بعنوانها وبوسم عدم الأرشفة', async ({ page }) => {
    await expect(page).toHaveTitle('مراجعة المكونات');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('مراجعة المكونات');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('ألوان العينات تطابق قيم التصميم المكتوبة', async ({ page }) => {
    const chips = await page.locator('.swatch__chip').evaluateAll((els) =>
      els.map((el) => ({
        hex: el.getAttribute('data-hex') ?? '',
        rgb: getComputedStyle(el).backgroundColor,
      })),
    );
    expect(chips).toHaveLength(12);
    for (const { hex, rgb } of chips) {
      const n = parseInt(hex.slice(1), 16);
      expect(rgb, hex).toBe(`rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`);
    }
  });

  test('الأزرار الثلاثة والبطاقات ظاهرة وأهدافها 44px على الأقل', async ({ page }) => {
    await expect(page.locator('app-department-card')).toHaveCount(4);
    await expect(page.locator('app-news-card')).toHaveCount(1);
    for (const name of ['زر رئيسي', 'زر داكن', 'زر بإطار']) {
      const box = await page.getByRole('link', { name, exact: true }).boundingBox();
      expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
    }
  });

  test('لا تمرير أفقي', async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('الصفحة الرئيسية لا تحمل وسم عدم الأرشفة', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe('وسم «قريباً» على الأقسام غير المفعّلة', () => {
  test('يظهر على الكيميائية وتقنية المعلومات فقط', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('app-department-card');
    await expect(cards.locator('.badge')).toHaveCount(2);
    for (const name of ['الهندسة الكيميائية', 'تقنية المعلومات']) {
      await expect(cards.filter({ hasText: name }).locator('.badge')).toHaveText('قريباً');
    }
    for (const name of ['الهندسة النفطية', 'البيئة والسلامة المهنية']) {
      await expect(cards.filter({ hasText: name }).locator('.badge')).toHaveCount(0);
    }
  });

  test('لون نص الوسم هو كهرمان النص (تباين مناسب)', async ({ page }) => {
    await page.goto('/');
    const color = await page.locator('.badge').first().evaluate((el) => getComputedStyle(el).color);
    expect(color).toBe('rgb(154, 91, 16)');
  });
});

const DEPARTMENT_PAGES = [
  { id: 'chemical', name: 'الهندسة الكيميائية', soon: true, pillars: 3 },
  { id: 'petroleum', name: 'الهندسة النفطية', soon: false, pillars: 3 },
  { id: 'environmental', name: 'البيئة والسلامة المهنية', soon: false, pillars: 3 },
  { id: 'it', name: 'تقنية المعلومات', soon: true, pillars: 3 },
];

test.describe('صفحات الأقسام', () => {
  for (const d of DEPARTMENT_PAGES) {
    test(`صفحة ${d.name}: العنوان والرؤية والرسالة والوسم`, async ({ page }) => {
      await page.goto(`/departments/${d.id}`);
      await expect(page).toHaveTitle(`${d.name} | معهد الزاوية العالي`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(d.name);
      await expect(page.locator('.page-hero .badge')).toHaveCount(d.soon ? 1 : 0);
      await expect(page.locator('.pillar')).toHaveCount(d.pillars);
      await expect(page.getByRole('heading', { name: 'الرؤية', level: 2 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'الرسالة', level: 2 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'الدراسة في القسم', level: 2 })).toBeVisible();
      await expect(page.locator('app-department-card')).toHaveCount(3);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    });
  }

  test('لا نصوص مؤقتة بين أقواس ولا تمرير أفقي في أي صفحة قسم', async ({ page }) => {
    for (const d of DEPARTMENT_PAGES) {
      await page.goto(`/departments/${d.id}`);
      const text = await page.locator('main').innerText();
      expect(text, d.id).not.toContain('[');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, d.id).toBeLessThanOrEqual(0);
    }
  });

  test('«تفاصيل القسم» في الرئيسية تفتح صفحة القسم نفسه', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('app-department-card').filter({ hasText: 'الهندسة النفطية' });
    await card.getByRole('link', { name: 'تفاصيل القسم' }).click();
    await expect(page).toHaveURL(/\/departments\/petroleum$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('الهندسة النفطية');
  });

  test('الانتقال من قسم إلى قسم آخر يحدّث الصفحة والوصف والعنوان', async ({ page }) => {
    await page.goto('/');
    const homeDescription = await page.locator('meta[name="description"]').getAttribute('content');

    await page.goto('/departments/petroleum');
    const petroleumDescription = await page.locator('meta[name="description"]').getAttribute('content');
    expect(petroleumDescription).not.toBe(homeDescription);

    await page.locator('app-department-card').filter({ hasText: 'البيئة والسلامة المهنية' })
      .getByRole('link', { name: 'تفاصيل القسم' }).click();
    await expect(page).toHaveURL(/\/departments\/environmental$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('البيئة والسلامة المهنية');
    await expect(page).toHaveTitle(/البيئة والسلامة المهنية/);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).not.toBe(petroleumDescription);

    await page.getByRole('link', { name: 'أقسام المعهد' }).click();
    await expect(page).toHaveURL(/#departments$/);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBe(homeDescription);
  });

  test('معرّف قسم غير معروف يعرض صفحة 404', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      history.pushState({}, '', '/departments/no-such-department');
      dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('الصفحة غير موجودة');
  });

  test('أزرار الدعوة في صفحة القسم 44px على الأقل وتعمل', async ({ page }) => {
    await page.goto('/departments/it');
    for (const name of ['شروط القبول', 'تواصل معنا']) {
      const box = await page.getByRole('link', { name, exact: true }).boundingBox();
      expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
    }
    await page.getByRole('link', { name: 'شروط القبول', exact: true }).click();
    await expect(page).toHaveURL(/\/admission$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('القبول والتسجيل');
  });
});

test.describe('صفحة القبول والتسجيل', () => {
  test('تُحمَّل بعنوانها وأقسامها كاملة', async ({ page }) => {
    await page.goto('/admission');
    await expect(page).toHaveTitle('القبول والتسجيل | معهد الزاوية العالي');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('القبول والتسجيل');
    for (const name of ['شروط القبول', 'المستندات المطلوبة', 'الدراسة والرسوم', 'الانتقال من معهد آخر', 'الأقسام', 'للاستفسار والتسجيل']) {
      await expect(page.getByRole('heading', { name, level: 2, exact: true })).toBeVisible();
    }
    await expect(page.locator('#a-conditions ~ div li')).toHaveCount(9);
    await expect(page.locator('#a-docs ~ div li')).toHaveCount(9);
    await expect(page.locator('#a-transfer ~ div li')).toHaveCount(6);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('تعرض الأقسام الأربعة ووسم «قريباً» على قسمين فقط', async ({ page }) => {
    await page.goto('/admission');
    await expect(page.locator('app-department-card')).toHaveCount(4);
    await expect(page.locator('app-department-card .badge')).toHaveCount(2);
  });

  test('رابط «القبول» في القائمة يفتح الصفحة (وعلى الجوال بعد فتح القائمة)', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'القائمة', exact: true });
    if (await toggle.isVisible()) await toggle.click();
    await page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('link', { name: 'القبول' }).click();
    await expect(page).toHaveURL(/\/admission$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('القبول والتسجيل');
  });

  test('رابط «شروط القبول والتسجيل بالتفصيل» في الرئيسية يفتحها', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'شروط القبول والتسجيل بالتفصيل' }).click();
    await expect(page).toHaveURL(/\/admission$/);
  });

  test('الوصف يتغير في الصفحة ويعود وصف الموقع عند الرجوع للرئيسية', async ({ page }) => {
    await page.goto('/');
    const home = await page.locator('meta[name="description"]').getAttribute('content');
    await page.goto('/admission');
    const adm = await page.locator('meta[name="description"]').getAttribute('content');
    expect(adm).not.toBe(home);
    await page.getByRole('link', { name: 'الصفحة الرئيسية', exact: true }).first().click();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBe(home);
  });

  test('لا أقواس مؤقتة ولا تمرير أفقي، وزر التواصل 44px ويصل إلى التذييل', async ({ page }) => {
    await page.goto('/admission');
    expect(await page.locator('main').innerText()).not.toContain('[');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const button = page.getByRole('link', { name: 'بيانات التواصل' });
    expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    await button.click();
    await expect(page).toHaveURL(/\/admission#contact$/);
    await expect(page.locator('footer#contact')).toBeInViewport();
  });
});

test.describe('صفحة عن المعهد', () => {
  test('تُحمَّل بعنوانها وأقسامها كاملة', async ({ page }) => {
    await page.goto('/about');
    await expect(page).toHaveTitle('عن المعهد | معهد الزاوية العالي');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('عن المعهد');
    for (const name of ['نبذة عن المعهد', 'المعهد في سطور', 'الرؤية والرسالة والقيم', 'المرافق والخدمات', 'التخصصات', 'للتعرف على المعهد أكثر']) {
      await expect(page.getByRole('heading', { name, level: 2, exact: true })).toBeVisible();
    }
    await expect(page.locator('#b-summary ~ div p')).toHaveCount(3);
    await expect(page.locator('.fact')).toHaveCount(6);
    await expect(page.locator('.fact').filter({ hasText: 'سنة التأسيس' })).toContainText('2019');
    await expect(page.locator('.pillar')).toHaveCount(3);
    for (const name of ['الرؤية', 'الرسالة', 'القيم']) {
      await expect(page.getByRole('heading', { name, level: 3, exact: true })).toBeVisible();
    }
    await expect(page.locator('#b-facilities ~ div li')).toHaveCount(7);
    await expect(page.locator('app-department-card')).toHaveCount(4);
    await expect(page.locator('app-department-card .badge')).toHaveCount(2);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('رابط «عن المعهد» في القائمة يفتح الصفحة (وعلى الجوال بعد فتح القائمة)', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'القائمة', exact: true });
    if (await toggle.isVisible()) await toggle.click();
    await page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('link', { name: 'عن المعهد' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('عن المعهد');
  });

  test('رابط «المزيد عن المعهد» في الرئيسية يفتحها', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'المزيد عن المعهد' }).click();
    await expect(page).toHaveURL(/\/about$/);
  });

  test('الوصف يتغير في الصفحة ويعود وصف الموقع عند الرجوع للرئيسية', async ({ page }) => {
    await page.goto('/');
    const home = await page.locator('meta[name="description"]').getAttribute('content');
    await page.goto('/about');
    expect(await page.locator('meta[name="description"]').getAttribute('content')).not.toBe(home);
    await page.getByRole('link', { name: 'الصفحة الرئيسية', exact: true }).first().click();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBe(home);
  });

  test('لا أقواس مؤقتة ولا تمرير أفقي، وزر التواصل 44px ويصل للتذييل', async ({ page }) => {
    await page.goto('/about');
    expect(await page.locator('main').innerText()).not.toContain('[');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const button = page.getByRole('link', { name: 'بيانات التواصل' });
    expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    await button.click();
    await expect(page).toHaveURL(/\/about#contact$/);
    await expect(page.locator('footer#contact')).toBeInViewport();
  });

  test('عناوين الأقسام الفاتحة والبيضاء على نفس الحافة', async ({ page }) => {
    await page.goto('/about');
    const edges = await page.locator('.split__title').evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().right)),
    );
    expect(new Set(edges).size).toBe(1);
  });
});

test.describe('صفحة التواصل', () => {
  test('تُحمَّل ببيانات التواصل كروابط، دون ساعات دوام لأنها غير مذكورة في الوثائق', async ({ page }) => {
    await page.goto('/contact');
    await expect(page).toHaveTitle('التواصل | معهد الزاوية العالي');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('التواصل');
    const main = page.locator('main');
    await expect(main).toContainText('مدخل الزاوية الشرقي');
    await expect(main.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(main.locator('a[href="tel:+218913607591"]')).toBeVisible();
    await expect(main.locator('a[href="mailto:zog@edu.ly"]')).toBeVisible();
    expect(await main.innerText()).not.toContain('[');
    expect(await main.innerText()).not.toContain('ساعات');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('روابط الاتصال والبريد بارتفاع 44px على الأقل', async ({ page }) => {
    await page.goto('/contact');
    for (const link of await page.locator('main a.contact-link').all()) {
      expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  test('رابط «التواصل» في القائمة يفتح الصفحة (وعلى الجوال بعد فتح القائمة)', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'القائمة', exact: true });
    if (await toggle.isVisible()) await toggle.click();
    await page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('link', { name: 'التواصل' }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('التواصل');
  });

  test('زر «شروط القبول والتسجيل» يفتح صفحة القبول', async ({ page }) => {
    await page.goto('/contact');
    await page.getByRole('link', { name: 'شروط القبول والتسجيل', exact: true }).click();
    await expect(page).toHaveURL(/\/admission$/);
  });

  test('الوصف يتغير ويعود وصف الموقع عند الرجوع للرئيسية، ولا تمرير أفقي', async ({ page }) => {
    await page.goto('/');
    const home = await page.locator('meta[name="description"]').getAttribute('content');
    await page.goto('/contact');
    expect(await page.locator('meta[name="description"]').getAttribute('content')).not.toBe(home);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await page.getByRole('link', { name: 'الصفحة الرئيسية', exact: true }).first().click();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBe(home);
  });

  test('عناوين الأقسام على نفس الحافة', async ({ page }) => {
    await page.goto('/contact');
    const edges = await page.locator('.split__title').evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().right)),
    );
    expect(new Set(edges).size).toBe(1);
  });
});
