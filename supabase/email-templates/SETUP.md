# تفعيل قوالب إيميلات أكاديمية كود عريش المخصّصة في Supabase

تم رفع شعار الموقع الرسمي على Supabase Storage العام بالفعل على الرابط:
`https://nqvnocxyctntevfxycuv.supabase.co/storage/v1/object/public/brand-assets/logo.png`

## الخطوة 1: قالب تفعيل الحساب الجديد (Confirm signup)
1. افتح لوحة قوالب الإيميل في مشروعك:
   https://supabase.com/dashboard/project/nqvnocxyctntevfxycuv/auth/templates
2. اختر **Confirm signup**.
3. اجعل **Subject heading**:
   ```text
   تأكيد وتفعيل حسابك — أكاديمية كود عريش (CodeArish)
   ```
4. انسخ محتوى الملف `supabase/email-templates/confirm-signup.html` بالكامل والصقه داخل **Message (Body)** ثم اضغط **Save**.

## الخطوة 2: قالب إعادة تعيين كلمة المرور (Reset password)
1. في نفس صفحة قوالب الإيميل (`Email Templates`)، اختر **Reset password**.
2. اجعل **Subject heading**:
   ```text
   إعادة تعيين كلمة المرور — أكاديمية كود عريش (CodeArish)
   ```
3. انسخ محتوى الملف `supabase/email-templates/reset-password.html` بالكامل والصقه داخل **Message (Body)** ثم اضغط **Save**.

## الخطوة 3: ضبط روابط العودة (Redirect URLs)
1. افتح إعدادات الروابط:
   https://supabase.com/dashboard/project/nqvnocxyctntevfxycuv/auth/url-configuration
2. اضبط **Site URL** على عنوان موقعك (مثلاً محلياً: `http://127.0.0.1:8080`).
3. تأكد من وجود السطرين التاليين في **Redirect URLs**:
   - `http://127.0.0.1:8080/**`
   - `http://localhost:8080/**`
4. اضغط **Save** — بهذا يعمل كل من:
   - رابط التفعيل (`?confirmed=true`) ← يفتح شاشة «تم تفعيل حسابك بنجاح».
   - رابط إعادة تعيين كلمة المرور (`?reset=true`) ← يفتح تلقائياً نافذة «تعيين كلمة مرور جديدة».
