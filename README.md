# أكاديمية كود عريش — CodeArish LMS

منصة تعليمية تفاعلية متكاملة لتعلّم برمجة الويب — **كلية الحاسبات والمعلومات، جامعة العريش**.

## المميزات الأساسية
- **مسارات ودروس وفيديوهات واختبارات غير محدودة** بالكامل من لوحة المشرف (`/admin`) مع إضافة وتعديل وحذف فوري.
- **صفحة هبوط ديناميكية 100%** تعرض المسارات والأعداد الحية مباشرة من قاعدة البيانات.
- **معمل كود حي متكامل** بالإكمال التلقائي ومعاينة سطح المكتب/الموبايل وConsole وحفظ ومشاركة الأكواد سحابياً.
- **تحديات عملية ذاتية التصحيح** + نقاط خبرة (`XP`) + لوحة متصدرين.
- **اختبارات هجينة** (أسئلة اختيار من متعدد بتصحيح تلقائي + أسئلة مقالية يراجعها المشرف ويمنحها درجة رقمية `0–100%`).
- **شهادة جامعية رسمية برمز QR** للتحقق والطباعة PDF.
- **صندوق وارد فوري (Realtime)** لوصول تعقيبات المشرف والدرجات لحظياً.
- **حماية مصادقة وصلاحيات (RBAC) على السيرفر** + وضع ليلي ونهاري + بحث سريع (`Ctrl+K`).

---

## ربط وتشغيل المشروع على أي مشروع Supabase جديد (في 60 ثانية)

هذا المستودع يحتوي على **كامل الواجهة الأمامية والخلفية ومخطط قاعدة البيانات بالكامل** داخل مجلد `supabase/`.

### الخطوة 1: تثبيت الحزم وإعداد متغيرات البيئة
```bash
npm install
cp .env.example .env.local
```
افتح `.env.local` وضع بيانات مشروع Supabase الجديد:
- `NEXT_PUBLIC_SUPABASE_URL` — من `Supabase Dashboard -> Settings -> API`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — المفتاح العام (`anon` / `publishable`) من `Settings -> API`
- `DATABASE_URL` — رابط الاتصال بقاعدة البيانات من `Supabase Dashboard -> Connect -> Session pooler (URI)`

### الخطوة 2: إنشاء قاعدة البيانات تلقائياً بأمر واحد
- **لإنشاء قاعدة البيانات كاملة مع المحتوى التجريبي (3 مسارات + 12 درساً + 12 تحدياً + 18 فيديو + 18 سؤالاً):**
```bash
npm run db:setup
```
- **أو لإنشاء قاعدة البيانات فارغة تماماً بدون أي محتوى تجريبي (لتبدأ من الصفر من لوحة المشرف):**
```bash
npm run db:setup:empty
```

> **بدائل أخرى لإنشاء قاعدة البيانات بدون استخدام `DATABASE_URL`:**
> 1. عبر **Supabase CLI**: `npx supabase link --project-ref <REF> && npx supabase db push`
> 2. أو بالنسخ واللصق المباشر في **Supabase SQL Editor**: الصق محتوى [`supabase/full_setup.sql`](./supabase/full_setup.sql) واضغط **Run** (ثم اختيارياً [`supabase/seed.sql`](./supabase/seed.sql)).

### الخطوة 3: إعداد روابط المصادقة والتشغيل
1. في `Supabase Dashboard -> Authentication -> URL Configuration`:
   - أضف نطاق موقعك في `Site URL` و`Redirect URLs` (مثال: `http://localhost:3000/**` و`https://your-domain.workers.dev/**`).
2. *(اختياري)* الصق قالب البريد العربي [`supabase/email-templates/confirm-signup.html`](./supabase/email-templates/confirm-signup.html) في `Authentication -> Emails -> Confirm signup`.
3. شغّل المشروع محلياً:
```bash
npm run dev
```

---

## النشر الإنتاجي (Cloudflare Workers)
حدّث متغيرات `vars` في `wrangler.jsonc` لتطابق مشروع Supabase الخاص بك، ثم نفّذ:
```bash
npx wrangler login
npm run cf:deploy
```

## كود تسجيل المشرف الافتراضي
عند إنشاء أول حساب مشرف من `/signup`، اختر **حساب مشرف (Admin)** وأدخل الكود الافتراضي: `ARISH2026`.
