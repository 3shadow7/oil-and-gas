# إعداد لوحة التحكم (Firebase)

لوحة `/admin` تحفظ الأخبار في **Firebase** (الخطة المجانية Spark، بلا بطاقة بنكية). الدخول ببريد وكلمة مرور. المشروع: `zog-institute`.

## أين وصلنا

| الخطوة | الحالة |
|---|---|
| إنشاء مشروع Firebase وتسجيل تطبيق الويب | تمّت (الإعدادات في `src/app/admin/firebase/firebase.config.ts`) |
| ربط الدخول بـ Firebase Authentication في الكود | تمّ |
| تفعيل Email/Password وإضافة المسؤول في Authentication | بانتظار تأكيد مسؤول المشروع (الخطوات 1 و2 أدناه) |
| إنشاء قاعدة Firestore ونشر قواعد الأمان | بانتظار مسؤول المشروع (الخطوة 4) |
| نماذج الأخبار وقراءة الموقع منها | الخطوة التالية في الكود |
| اختبار الدخول الحقيقي على نطاق منشور | بعد النشر على Cloudflare Pages |

## ما يجريه مسؤول المشروع في Firebase Console
افتح `console.firebase.google.com` ثم مشروع `zog-institute`.

1. **Authentication ← Sign-in method:** تأكد أن **Email/Password** مفعّل (Enabled).
2. **Authentication ← Users:** تأكد أن بريد المسؤول موجود بكلمة مرور قوية (12 حرفاً فأكثر). إن لم يوجد: **Add user**. لا ترسل كلمة المرور لأحد.
3. **Authentication ← Settings ← User actions:** أبقِ **Email enumeration protection** مفعّلاً. وإن ظهر خيار **Enable create (sign-up)** فأوقفه، فلا حاجة لتسجيل حسابات جديدة. (اختياري: الحماية الفعلية في القواعد.)
4. **Firestore Database:** إن لم تنشئ القاعدة بعد: **Create database** ← **Production** ← أقرب منطقة أوروبية (المنطقة لا تتغير لاحقاً). ثم **Rules** ← امسح المحتوى والصق القواعد ← **Publish**.
   - القواعد الجاهزة في `firebase/firestore.rules`. **استبدل `REPLACE_WITH_ADMIN_EMAIL` ببريد المسؤول** (يمكن عدة بريدات: `['a@x.com', 'b@x.com']`). لا تضع البريد الحقيقي في الملف داخل المستودع، فالمستودع عام.
   - هذه القواعد تغلق كل شيء، وتسمح لأي زائر بقراءة الأخبار **المنشورة** فقط، وللمسؤول وحده بالكتابة وبحقول محددة.
5. **Authentication ← Settings ← Authorized domains:** تأكد من وجود `localhost` و`zog-institute.firebaseapp.com`. **وعند نشر الموقع أضف نطاقه** (مثل `<اسم>.pages.dev` ثم النطاق النهائي). بدونه يفشل الدخول من النطاق المنشور.

## فحص القواعد بعد نشرها (Rules Playground)
في تبويب **Rules** اضغط **Rules Playground**:
- `get` على `/news/x` بلا تسجيل دخول، مع مستند فيه `published: false`: يجب أن يُرفض (Denied).
- الطلب نفسه مع `published: true`: يجب أن يُسمح (Allowed).
- `create` على `/news/x` بلا دخول: مرفوض. وبدخول (Authenticated) ببريد المسؤول وببيانات صحيحة: مسموح. وببريد آخر: مرفوض.

## أمان إضافي مستحسن قبل الإطلاق
- **قيّد مفتاح الـ API** (ليس سراً لكنه يُقيَّد): Google Cloud Console ← APIs & Services ← Credentials ← المفتاح المسمى «Browser key» ← **Application restrictions: HTTP referrers** وأضف `localhost` ونطاقات الموقع.
- أبقِ حساب Google المالك للمشروع بتحقق بخطوتين.
- Google Analytics مفعّل في مشروعك لكن الموقع **لا يستعمله ولا يحمّل مكتبته**. يمكنك تعطيله من Project settings إن أردت.

## حدود الخطة المجانية (Spark)
- Firestore: تخزين 1GB، و20 ألف كتابة و50 ألف قراءة يومياً.
- المصادقة بالبريد: مجانية.
- عند بلوغ الحد يتوقف الاستعمال حتى اليوم التالي ولا يُحاسَب أحد.
- رفع الصور (Cloud Storage) غير متاح في هذه الخطة، فالأخبار الأولى بلا صور.
- لا نسخ احتياطية تلقائية: ستضاف في اللوحة أداة «تصدير الأخبار» إلى ملف JSON تحفظه عندك.

## ما تجربه الآن
- **محلياً** (`npm start` ثم `http://localhost:4200/admin`): دخول تجريبي بالبريد `demo@example.com` وكلمة المرور `demo-1234`، لرؤية شكل اللوحة. **غير موجود في الموقع المنشور** (يفحصه اختبار آلي).
- **الموقع المنشور:** يستعمل Firebase الحقيقي. تحتاج أن يكون نطاقه ضمن Authorized domains (الخطوة 5).
