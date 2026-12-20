# خطوات التشغيل

## المتطلبات
- **Node.js 22 LTS أو أحدث** (تحقق: `node -v`)
- **npm 10+** (يأتي مع Node)
- **Git**
- (اختياري) VS Code مع إضافات Angular Language Service و ESLint و Prettier

## أول مرة
```bash
git clone <رابط-المستودع>
cd <اسم-المجلد>
npm ci                              # تثبيت الحزم بالضبط كما في package-lock
npx playwright install --with-deps chromium     # متصفح اختبارات E2E ومكتباته (مرة واحدة)
```

## كل مرة قبل العمل
```bash
git checkout main
git pull --rebase origin main       # إلزامي: مطوّر آخر يعمل على نفس الفرع
npm ci                              # فقط إن تغيّر package-lock.json
```

## التشغيل المحلي
```bash
npm start                           # http://localhost:4200 مع إعادة تحميل تلقائي
```

## الاختبارات
```bash
node scripts/test-all.mjs           # كل شيء: فحص الوثائق، lint، أنواع، وحدات، بناء، E2E
node scripts/test-all.mjs --quick   # بدون البناء و E2E (للتجربة السريعة أثناء العمل)
```
التفاصيل: [TESTING.md](TESTING.md).

## البناء للنشر
```bash
npm run build                       # الناتج في dist/<اسم-المشروع>/browser
npx serve dist/<اسم-المشروع>/browser   # معاينة النسخة النهائية محلياً
```

## إنشاء patch بعد commit
```bash
node scripts/test-all.mjs           # يجب أن ينجح أولاً
git add -A && git commit -m "short message"
node scripts/make-patch.mjs         # ينشئ patches/NNNN-short-message.patch ويحدّث السجل
```

## تطبيق patch مستلم
ضع الملفات في `patches/` ثم:
```bash
node scripts/apply-patches.mjs      # يسحب، يطبّق الجديد فقط بالترتيب، يثبّت الحزم إن تغيّرت، ويختبر
git push
```
يدوياً: `git am -3 patches/NNNN-title.patch` (وإن فشل: `git am --abort`).

## تجهيز ملف السياق للمحادثة
```bash
node scripts/pack-context.mjs [مجلدات أو ملفات إضافية]   # ينتج patches/context.txt
```

## النشر (يُستكمل في المرحلة 6 بعد اعتماد الاستضافة)
المقترح: Cloudflare Pages (مجاني)
- Build command: `npm run build`
- Output directory: `dist/<اسم-المشروع>/browser`
- Production branch: `main`
- متغير بيئة: `NODE_VERSION=22`

## مشاكل شائعة
| المشكلة | الحل |
|---|---|
| `npm ci` يفشل | احذف `node_modules` وتأكد من نسخة Node، ثم أعد |
| المنفذ 4200 مشغول | `npm start -- --port 4300` |
| Playwright لا يجد متصفحاً أو يقول `libnspr4.so` ناقصة | `npx playwright install --with-deps chromium` (بدون `--with-deps` لا تُثبَّت مكتبات النظام) |
| تعارض بعد pull | لا تستخدم `--force`. حل التعارض يدوياً ثم `git rebase --continue` |

## لوحة التحكم محلياً
بعد `npm start` افتح `http://localhost:4200/admin`. دخول تجريبي للتطوير فقط: البريد `demo@example.com` وكلمة المرور `demo-1234`. لا وجود لهذا الدخول في البناء النهائي. إعداد Firebase الحقيقي في [ADMIN-SETUP.md](ADMIN-SETUP.md).
