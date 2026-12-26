-- CodeArish Starter Curriculum Seed (Idempotent — safe to re-run)
-- Includes 3 starter tracks (HTML5, CSS3, JS), 12 lessons, 12 coding challenges, 18 studio videos, and 18 hybrid quiz questions.

-- 1. Starter Tracks
INSERT INTO public.tracks (id, title, short_title, description, accent_color, icon_text, sort_order, preview_topics, video_src, video_title, has_video) VALUES ('html', 'أساسيات HTML5', 'HTML5', 'بناء هيكل صفحات الويب، العناوين، الروابط، الصور، القوائم، والنماذج التفاعلية بالطريقة الدلالية الصحيحة.', '#EA580C', '</>', 1, '["مقدمة في HTML وهيكل الصفحة", "العناوين والفقرات وتنسيق النصوص", "الروابط والصور والقوائم", "النماذج وحقول الإدخال"]'::jsonb, 'assets/videos/html-lesson.mp4', 'فيديو الشرح بالذكاء الاصطناعي — أساسيات HTML5', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.tracks (id, title, short_title, description, accent_color, icon_text, sort_order, preview_topics, video_src, video_title, has_video) VALUES ('css', 'تصميم وتنسيق CSS3', 'CSS3', 'الألوان والخطوط، نظام الصندوق Box Model، تخطيط Flexbox و Grid، والتصميم المتجاوب لكل الشاشات.', '#0EA5E9', '{ }', 2, '["المحددات والألوان والخطوط", "نموذج الصندوق Box Model", "تخطيط Flexbox الحديث", "التصميم المتجاوب و Media Queries"]'::jsonb, 'assets/videos/css-lesson.mp4', 'فيديو الشرح بالذكاء الاصطناعي — أساسيات CSS3', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.tracks (id, title, short_title, description, accent_color, icon_text, sort_order, preview_topics, video_src, video_title, has_video) VALUES ('js', 'برمجة وتفاعل JavaScript', 'JavaScript', 'المتغيرات والدوال، التحكم في عناصر الصفحة DOM، الأحداث Events، وحفظ البيانات محلياً وسحابياً.', '#EAB308', 'JS', 3, '["المتغيرات وأنواع البيانات", "الشروط والدوال Functions", "التحكم في DOM والأحداث", "حفظ البيانات وربط السحابة"]'::jsonb, 'assets/videos/js-lesson.mp4', 'فيديو الشرح بالذكاء الاصطناعي — أساسيات JavaScript', TRUE) ON CONFLICT (id) DO NOTHING;

-- 2. Starter Lessons
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('css-1', 'css', 'المحددات (Selectors) والألوان والخطوط', '6 دقائق', 'تتحكم CSS (Cascading Style Sheets) في الشكل البصري للموقع: الألوان، الخلفيات، الخطوط، والأحجام عبر قواعد تعتمد على المحددات.', '["يمكن استهداف العناصر باسم الوسم (h1) أو بالكلاس (.card) أو بالمعرّف (#header).", "استخدم متغيرات CSS داخل :root لتسهيل تبديل الألوان بين الوضع الداكن والفاتح.", "تتحكم color في لون النص، و background-color في لون الخلفية، و font-weight في سُمك الخط."]'::jsonb, 'style.css', ':root {
  --primary: #F5A623;
}

.hero-title {
  color: var(--primary);
  font-size: 2rem;
  font-weight: 800;
}', '<div class="banner">
  <h1 class="hero-title">دقة التصميم مع CSS3</h1>
  <p>جرّب تغيير قيمة المتغير --primary في تبويب style.css!</p>
</div>', ':root {
  --primary: #F5A623;
}
body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.banner { background: #14171F; padding: 26px; border-radius: 10px; border-right: 4px solid var(--primary); }
.hero-title { color: var(--primary); margin-bottom: 10px; }', '', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('css-2', 'css', 'نموذج الصندوق (Box Model)', '7 دقائق', 'كل عنصر في HTML هو عبارة عن صندوق يتكوّن من 4 طبقات: المحتوى (Content)، الحشوة الداخلية (Padding)، الإطار (Border)، والهامش الخارجي (Margin).', '["استخدم box-sizing: border-box حتى لا يزداد عرض العنصر عند إضافة padding أو border.", "الـ padding يضيف مسافة داخل الصندوق، بينما margin يضيف مسافة خارجه عن العناصر المجاورة.", "تُستخدم border-radius لتنعيم زوايا البطاقات والأزرار."]'::jsonb, 'box-model.css', '* {
  box-sizing: border-box;
}

.card {
  padding: 20px;
  border: 2px solid #0EA5E9;
  margin: 16px auto;
  border-radius: 10px;
}', '<div class="box">
  <h3>نموذج الصندوق (Box Model)</h3>
  <p>المسافة حول هذا النص هي Padding، والإطار الأزرق هو Border!</p>
</div>', '* { box-sizing: border-box; }
body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 20px; }
.box { background: #14171F; padding: 24px; border: 2px solid #0EA5E9; margin: 16px auto; border-radius: 10px; max-width: 420px; }', '', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('css-3', 'css', 'تخطيط Flexbox الحديث', '8 دقائق', 'يُعد Flexbox أسرع وأقوى طريقة لترتيب العناصر أفقياً أو عمودياً ومحاذاتها بدقة في المنتصف أو بتوزيع متساوٍ.', '["أضف display: flex إلى العنصر الأب لتحويل أبنائه إلى عناصر مرنة.", "تتحكم justify-content في التوزيع على المحور الرئيسي، و align-items على المحور العمودي.", "استخدم gap لترك مسافات متناسقة بين العناصر بدون الحاجة لـ margin يدوي."]'::jsonb, 'flexbox.css', '.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}', '<div class="flex-row">
  <div class="item">بطاقة 1</div>
  <div class="item">بطاقة 2</div>
  <div class="item">بطاقة 3</div>
</div>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.flex-row { display: flex; justify-content: center; align-items: center; gap: 14px; flex-wrap: wrap; }
.item { background: #14171F; border: 1px solid #0EA5E9; padding: 22px 28px; border-radius: 8px; font-weight: bold; }', '', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('css-4', 'css', 'التصميم المتجاوب (Responsive & Media Queries)', '7 دقائق', 'التصميم المتجاوب يضمن أن يظهر موقعك بشكل رائع على الكمبيوتر والتابلت والموبايل باستخدام CSS Grid و @media.', '["تسمح قاعدة @media (max-width: 768px) بتطبيق تنسيقات خاصة بشاشات الهواتف.", "استخدم وحدات مرنة مثل % و rem و fr بدلاً من الأبعاد الثابتة بالبكسل.", "جرّب دوماً تصغير نافذة المتصفح أو زر الموبايل في المعمل للتأكد من التجاوب."]'::jsonb, 'responsive.css', '.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

@media (max-width: 600px) {
  .grid {
    grid-template-columns: 1fr;
  }
}', '<div class="grid">
  <div class="tile">HTML5</div>
  <div class="tile">CSS3</div>
  <div class="tile">JavaScript</div>
</div>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 12px; }
.tile { background: #14171F; border: 1px solid rgba(243,244,240,0.16); padding: 20px; border-radius: 8px; text-align: center; font-weight: bold; }', '', 4) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('html-1', 'html', 'مقدمة في HTML وهيكل الصفحة', '5 دقائق', 'تُعد لغة HTML (HyperText Markup Language) الهيكل الأساسي لأي موقع إلكتروني. فهي تحدد العناوين والفقرات والصور والروابط داخل الصفحة.', '["يبدأ كل ملف HTML بوسم <!DOCTYPE html> لتعريف المتصفح بأننا نستخدم HTML5.", "يحتوي وسم <head> على معلومات الصفحة مثل العنوان <title> والترميز UTF-8.", "يحتوي وسم <body> على كل المحتوى الظاهر للمستخدم على الشاشة."]'::jsonb, 'index.html', '<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>أول صفحة ويب</title>
</head>
<body>
  <h1>أهلاً بك في عالم البرمجة!</h1>
  <p>هذه أول صفحة ويب أقوم ببنائها بلغة HTML5.</p>
</body>
</html>', '<div class="box">
  <h1>أهلاً بك في عالم البرمجة!</h1>
  <p>هذه أول صفحة ويب أقوم ببنائها بلغة HTML5.</p>
</div>', 'body {
  font-family: Tahoma, sans-serif;
  direction: rtl;
  background: #0C0E12;
  color: #F3F4F0;
  display: grid;
  place-items: center;
  min-height: 90vh;
}
.box {
  background: #14171F;
  padding: 28px;
  border-radius: 10px;
  border: 1px solid #F5A623;
  text-align: center;
}', '', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('html-2', 'html', 'العناوين والفقرات وتنسيق النصوص', '6 دقائق', 'توفر HTML ستة مستويات للعناوين من <h1> (الأكبر والأهم) إلى <h6>، بالإضافة إلى وسوم الفقرات والتأكيد النصي.', '["استخدم <h1> مرة واحدة فقط للعنوان الرئيسي في الصفحة لتحسين التنظيم و SEO.", "استخدم <p> للفقرات النصية، و <strong> للنص العريض المهم، و <em> للنص المائل.", "يمكنك إضافة خط فاصل باستخدام <hr> أو سطر جديد باستخدام <br>."]'::jsonb, 'headings.html', '<h1>كلية الحاسبات والمعلومات</h1>
<h2>قسم علوم الحاسب</h2>
<p>نحن نتعلم <strong>تطوير الويب</strong> خطوة بخطوة.</p>
<hr>
<p><em>نصيحة:</em> نظّم عناوينك بشكل هرمي واضح.</p>', '<article class="card">
  <h1>كلية الحاسبات والمعلومات</h1>
  <h2>قسم علوم الحاسب — جامعة العريش</h2>
  <p>نحن نتعلم <strong>تطوير الويب</strong> خطوة بخطوة.</p>
  <hr>
  <p><em>نصيحة:</em> نظّم عناوينك بشكل هرمي واضح.</p>
</article>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.card { background: #14171F; padding: 24px; border-radius: 10px; border: 1px solid rgba(243,244,240,0.12); }
h1 { color: #F5A623; margin-bottom: 8px; }
h2 { color: #9CA3AF; font-size: 1rem; margin-bottom: 14px; }
hr { border: none; border-top: 1px solid rgba(243,244,240,0.12); margin: 14px 0; }', '', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('html-3', 'html', 'الروابط والصور والقوائم', '7 دقائق', 'لجعل صفحتك غنية بالمحتوى، نستخدم الوسم <a> للروابط، والوسم <img> للصور، والوسمين <ul> و <ol> للقوائم.', '["تحدد الصفة href عنوان الرابط في <a href=\"...\">، و target=\"_blank\" لفتحه في تبويب جديد.", "أضف دائماً الصفة alt في <img> لوصف الصورة لقارئات الشاشة وعند تعذر تحميلها.", "<ul> لإنشاء قائمة نقطية غير مرتبة، و <ol> لقائمة مرقّمة مرتبة."]'::jsonb, 'links-lists.html', '<h2>مسارات التعلم</h2>
<ul>
  <li>لغة HTML لبناء الهيكل</li>
  <li>لغة CSS للتصميم والتنسيق</li>
  <li>لغة JavaScript لإضافة التفاعل</li>
</ul>
<a href="https://developer.mozilla.org" target="_blank">توثيق MDN الرسمي</a>', '<div class="panel">
  <h2>مسارات التعلم في الأكاديمية</h2>
  <ul>
    <li>لغة HTML لبناء الهيكل</li>
    <li>لغة CSS للتصميم والتنسيق</li>
    <li>لغة JavaScript لإضافة التفاعل</li>
  </ul>
  <a class="link" href="https://developer.mozilla.org" target="_blank">زيارة توثيق MDN</a>
</div>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.panel { background: #14171F; padding: 22px; border-radius: 10px; border: 1px solid rgba(243,244,240,0.12); }
ul { margin: 14px 20px; line-height: 2; }
.link { display: inline-block; margin-top: 10px; color: #F5A623; font-weight: bold; }', '', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('html-4', 'html', 'النماذج (Forms) وحقول الإدخال', '8 دقائق', 'النماذج هي الوسيلة الأساسية لجمع بيانات المستخدم مثل تسجيل الدخول أو إرسال رسالة عبر وسم <form> و <input>.', '["اربط كل حقل إدخال بوسم <label for=\"id\"> لزيادة سهولة الاستخدام وإمكانية الوصول.", "تتيح HTML5 أنواعاً ذكية مثل type=\"email\" و type=\"password\" مع صفة required للتحقق التلقائي.", "استخدم <button type=\"submit\"> لإرسال النموذج."]'::jsonb, 'form.html', '<form>
  <label for="name">الاسم:</label>
  <input id="name" type="text" placeholder="اكتب اسمك" required>

  <label for="email">البريد الإلكتروني:</label>
  <input id="email" type="email" placeholder="student@arish.edu.eg" required>

  <button type="submit">تسجيل</button>
</form>', '<form class="demo-form" onsubmit="event.preventDefault(); document.getElementById(''msg'').textContent = ''أهلاً بك يا '' + document.getElementById(''name'').value + ''!'';">
  <h3>نموذج تسجيل سريع</h3>
  <label for="name">الاسم الكامل</label>
  <input id="name" type="text" placeholder="اكتب اسمك هنا" required>
  <button type="submit">إرسال النموذج</button>
  <p id="msg"></p>
</form>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.demo-form { background: #14171F; padding: 22px; border-radius: 10px; border: 1px solid rgba(243,244,240,0.12); max-width: 340px; margin: auto; display: flex; flex-direction: column; gap: 10px; }
input { padding: 10px; border-radius: 6px; border: 1px solid rgba(243,244,240,0.16); background: #0C0E12; color: #F3F4F0; }
button { padding: 10px; border: none; border-radius: 6px; background: #F5A623; color: #0C0E12; font-weight: bold; cursor: pointer; }
#msg { color: #10B981; font-weight: bold; }', '', 4) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('js-1', 'js', 'المتغيرات وأنواع البيانات', '6 دقائق', 'تُستخدم JavaScript لإضافة المنطق والتفاعل لصفحات الويب. نبدأ بتخزين البيانات في متغيرات باستخدام let و const.', '["استخدم const للقيم الثابتة التي لن تُعاد تعيينها، و let للقيم المتغيرة.", "أشهر أنواع البيانات: النصوص (String)، الأرقام (Number)، القيم المنطقية (Boolean)، والمصفوفات (Array).", "تُستخدم Template Literals لدمج المتغيرات داخل النصوص بسهولة."]'::jsonb, 'variables.js', 'const university = ''جامعة العريش'';
let score = 95;
const isPassed = score >= 50;

console.log(`الجامعة: ${university} | الدرجة: ${score} | ناجح: ${isPassed}`);', '<div class="card">
  <h3>مخرجات المتغيرات (شاهد الـ Console أيضاً)</h3>
  <p id="output"></p>
</div>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.card { background: #14171F; padding: 22px; border-radius: 10px; border: 1px solid #EAB308; }
#output { color: #F5A623; font-size: 1.05rem; font-weight: bold; margin-top: 10px; }', 'const university = ''كلية الحاسبات والمعلومات — جامعة العريش'';
let score = 98;
console.log(''الجامعة:'', university, ''| الدرجة:'', score);
document.getElementById(''output'').textContent = `الجهة: ${university} | الدرجة: ${score}%`;', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('js-2', 'js', 'الشروط (if / else) والدوال (Functions)', '7 دقائق', 'تسمح الشروط للبرنامج باتخاذ قرارات، بينما تساعد الدوال في تنظيم الكود وإعادة استخدامه في أكثر من مكان.', '["استخدم === للمقارنة الصارمة (القيمة والنوع معاً) بدلاً من ==.", "الدوال تستقبل مدخلات (Parameters) وتُرجع نتيجة باستخدام return.", "يمكن كتابة الدوال بالصيغة التقليدية function أو الدوال السهمية Arrow Functions (=>)."]'::jsonb, 'functions.js', 'function evaluateGrade(score) {
  if (score >= 85) return ''ممتاز'';
  if (score >= 75) return ''جيد جداً'';
  if (score >= 50) return ''ناجح'';
  return ''حاول مرة أخرى'';
}

console.log(evaluateGrade(90));', '<div class="card">
  <h3>حاسبة التقدير الجامعي</h3>
  <input id="scoreInput" type="number" value="90" min="0" max="100">
  <button id="checkBtn">احسب التقدير</button>
  <p id="gradeResult"></p>
</div>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.card { background: #14171F; padding: 22px; border-radius: 10px; border: 1px solid rgba(243,244,240,0.12); display: flex; flex-direction: column; gap: 12px; max-width: 340px; margin: auto; }
input, button { padding: 10px; border-radius: 6px; border: none; }
input { background: #0C0E12; color: #F3F4F0; border: 1px solid rgba(243,244,240,0.16); }
button { background: #F5A623; color: #0C0E12; font-weight: bold; cursor: pointer; }
#gradeResult { color: #10B981; font-weight: bold; font-size: 1.05rem; }', 'function evaluateGrade(score) {
  if (score >= 85) return ''التقدير: ممتاز'';
  if (score >= 75) return ''التقدير: جيد جداً'';
  if (score >= 50) return ''التقدير: ناجح'';
  return ''تحتاج لمراجعة بسيطة'';
}
document.getElementById(''checkBtn'').addEventListener(''click'', () => {
  const val = Number(document.getElementById(''scoreInput'').value);
  const res = evaluateGrade(val);
  console.log(''تم حساب التقدير:'', val, ''=>'', res);
  document.getElementById(''gradeResult'').textContent = res;
});', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('js-3', 'js', 'التحكم في الصفحة (DOM) والأحداث (Events)', '8 دقائق', 'من خلال DOM (Document Object Model) تستطيع JavaScript قراءة وتغيير أي عنصر أو لون أو نص في الصفحة عند تفاعل المستخدم.', '["استخدم document.querySelector() أو document.getElementById() للوصول لعناصر الصفحة.", "استخدم addEventListener(\"click\", ...) للاستجابة لنقرات الأزرار بشكل منظم.", "استخدم textContent بدلاً من innerHTML عند عرض نصوص عادية لتجنب ثغرات XSS."]'::jsonb, 'dom-events.js', 'const btn = document.getElementById(''counterBtn'');
let count = 0;

btn.addEventListener(''click'', () => {
  count++;
  btn.textContent = `عدد النقرات: ${count}`;
  console.log(''النقرة رقم:'', count);
});', '<div class="center">
  <h2>عدّاد تفاعلي بـ DOM Events</h2>
  <button id="counterBtn">عدد النقرات: 0</button>
</div>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; display: grid; place-items: center; min-height: 85vh; }
.center { text-align: center; }
button { margin-top: 14px; padding: 12px 26px; font-size: 1rem; font-weight: bold; border: none; border-radius: 8px; background: #F5A623; color: #0C0E12; cursor: pointer; }', 'const btn = document.getElementById(''counterBtn'');
let count = 0;
btn.addEventListener(''click'', () => {
  count++;
  btn.textContent = `عدد النقرات: ${count}`;
  console.log(''العداد الآن:'', count);
});', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.lessons (id, track_id, title, duration, summary, points, code_title, code, playground_html, playground_css, playground_js, sort_order) VALUES ('js-4', 'js', 'حفظ البيانات (localStorage) وربط القواعد السحابية', '7 دقائق', 'يمكنك حفظ تفضيلات المستخدم محلياً عبر localStorage، أو مزامنة حسابه وبياناته سحابياً عبر Supabase تماماً كما تفعل هذه المنصة!', '["تُستخدم localStorage.setItem(key, value) لحفظ بيانات نصية تبقى حتى بعد إغلاق المتصفح.", "عند تخزين المصفوفات أو الكائنات نستخدم JSON.stringify() للحفظ و JSON.parse() للاسترجاع.", "للبيانات المشتركة بين الأجهزة وحسابات المستخدمين نستخدم قاعدة بيانات حقيقية مثل Supabase + RLS."]'::jsonb, 'storage.js', 'const user = { name: ''زياد'', track: ''JavaScript'' };
localStorage.setItem(''student'', JSON.stringify(user));

const saved = JSON.parse(localStorage.getItem(''student''));
console.log(''مرحباً'', saved.name);', '<div class="card">
  <h3>جرّب حفظ ملاحظة</h3>
  <input id="noteInput" placeholder="اكتب ملاحظة قصيرة…">
  <button id="saveNoteBtn">حفظ الملاحظة</button>
  <p id="savedNote"></p>
</div>', 'body { font-family: Tahoma, sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }
.card { background: #14171F; padding: 22px; border-radius: 10px; border: 1px solid rgba(243,244,240,0.12); display: flex; flex-direction: column; gap: 10px; max-width: 360px; margin: auto; }
input { padding: 10px; border-radius: 6px; border: 1px solid rgba(243,244,240,0.16); background: #0C0E12; color: #F3F4F0; }
button { padding: 10px; border: none; border-radius: 6px; background: #10B981; color: #0C0E12; font-weight: bold; cursor: pointer; }
#savedNote { color: #F5A623; }', 'const input = document.getElementById(''noteInput'');
const out = document.getElementById(''savedNote'');
document.getElementById(''saveNoteBtn'').addEventListener(''click'', () => {
  const txt = input.value.trim();
  console.log(''ملاحظة محفوظة:'', txt);
  out.textContent = txt ? `تم حفظ ملاحظتك: "${txt}"` : ''اكتب ملاحظة أولاً!'';
});', 4) ON CONFLICT (id) DO NOTHING;

-- 3. Starter Auto-Graded Coding Challenges
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('css-1', 'css-1', 'css', 'نسّق العنصر .title في تبويب CSS ليكون حجم خطه 28px أو أكبر ووزن الخط 700 (bold).', 'استهدف .title { font-size: 32px; font-weight: 700; color: #F5A623; }', '<h1 class="title">أكاديمية كود عريش</h1>', '.title {
  /* أضف font-size و font-weight هنا */
}', '', '<h1 class="title">أكاديمية كود عريش</h1>', '.title {
  font-size: 32px;
  font-weight: 700;
  color: #F5A623;
}', '', '[{"min": 28, "prop": "fontSize", "type": "css_prop_min_px", "label": "حجم الخط في .title لا يقل عن 28px", "selector": ".title"}, {"min": 700, "prop": "fontWeight", "type": "css_prop_min_num", "label": "وزن الخط في .title عريض (700 فأكثر)", "selector": ".title"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('css-2', 'css-2', 'css', 'طبّق نموذج الصندوق على العنصر .card: أضف box-sizing: border-box وحشوة داخلية padding لا تقل عن 16px وحواف دائرية border-radius.', 'اكتب داخل .card: box-sizing: border-box; padding: 20px; border-radius: 10px;', '<div class="card">بطاقة نموذج الصندوق</div>', '.card {
  background: #14171F;
  color: #F3F4F0;
  /* أضف خصائص Box Model هنا */
}', '', '<div class="card">بطاقة نموذج الصندوق</div>', '.card {
  background: #14171F;
  color: #F3F4F0;
  box-sizing: border-box;
  padding: 20px;
  border: 2px solid #F5A623;
  border-radius: 10px;
}', '', '[{"prop": "boxSizing", "type": "css_prop", "label": "تفعيل box-sizing: border-box", "expected": "border-box", "selector": ".card"}, {"min": 16, "prop": "paddingTop", "type": "css_prop_min_px", "label": "إضافة padding لا يقل عن 16px", "selector": ".card"}, {"min": 4, "prop": "borderTopLeftRadius", "type": "css_prop_min_px", "label": "تطبيق حواف ناعمة border-radius", "selector": ".card"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('css-3', 'css-3', 'css', 'اجعل الحاوية .row تستخدم تخطيط Flexbox مع محاذاة مركزية justify-content: center ومسافة gap لا تقل عن 12px.', 'أضف display: flex; justify-content: center; gap: 16px; داخل .row.', '<div class="row">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
</div>', '.row {
  /* أضف خصائص Flexbox هنا */
}
.item { background: #14171F; color: #F5A623; padding: 14px 20px; border-radius: 6px; }', '', '<div class="row">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
</div>', '.row {
  display: flex;
  justify-content: center;
  gap: 16px;
}
.item { background: #14171F; color: #F5A623; padding: 14px 20px; border-radius: 6px; }', '', '[{"prop": "display", "type": "css_prop", "label": "تفعيل display: flex على .row", "expected": "flex", "selector": ".row"}, {"prop": "justifyContent", "type": "css_prop", "label": "توسيط العناصر عبر justify-content: center", "expected": "center", "selector": ".row"}, {"min": 12, "prop": "columnGap", "type": "css_prop_min_px", "label": "إضافة مسافة gap لا تقل عن 12px", "selector": ".row"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('css-4', 'css-4', 'css', 'اجعل العنصر .grid شبكة CSS Grid بمسافة gap لا تقل عن 10px.', 'استخدم display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px;', '<div class="grid">
  <div>HTML</div>
  <div>CSS</div>
  <div>JS</div>
</div>', '.grid {
  /* حوّل العنصر إلى CSS Grid هنا */
}
.grid > div { background: #14171F; color: #F3F4F0; padding: 14px; text-align: center; }', '', '<div class="grid">
  <div>HTML</div>
  <div>CSS</div>
  <div>JS</div>
</div>', '.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.grid > div { background: #14171F; color: #F3F4F0; padding: 14px; text-align: center; }', '', '[{"prop": "display", "type": "css_prop", "label": "تفعيل display: grid على .grid", "expected": "grid", "selector": ".grid"}, {"min": 10, "prop": "columnGap", "type": "css_prop_min_px", "label": "إضافة مسافة gap لا تقل عن 10px", "selector": ".grid"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('html-1', 'html-1', 'html', 'أنشئ عنواناً رئيسياً <h1> يضم اسمك أو ترحيباً، وأضف تحته فقرة <p> تصف هدفك في تعلّم البرمجة.', 'استخدم الوسم <h1>نص العنوان</h1> ثم تحته <p>نص الفقرة</p>.', '<!-- اكتب العنوان والفقرة هنا -->
', '', '', '<h1>أهلاً بك في كود عريش</h1>
<p>أتعلم بناء مواقع الويب الحديثة خطوة بخطوة.</p>', '', '', '[{"type": "selector_exists", "label": "وجود وسم عنوان رئيسي <h1>", "selector": "h1"}, {"type": "selector_text_nonempty", "label": "احتواء <h1> على نص غير فارغ", "selector": "h1"}, {"type": "selector_exists", "label": "وجود فقرة نصية <p>", "selector": "p"}, {"type": "selector_text_nonempty", "label": "احتواء الفقرة <p> على نص", "selector": "p"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('html-2', 'html-2', 'html', 'أنشئ عنواناً <h1> وعنواناً فرعياً <h2> وفقرة <p> تحتوي بداخلها على كلمة بارزة باستخدام وسم <strong>.', 'ضع وسم <strong>كلمة مهمة</strong> داخل وسم <p>…</p>.', '<h1>كلية الحاسبات والمعلومات</h1>
<!-- أضف h2 وفقرة بداخلها strong -->
', '', '', '<h1>كلية الحاسبات والمعلومات</h1>
<h2>قسم علوم الحاسب</h2>
<p>نتعلّم <strong>تطوير الويب</strong> عملياً.</p>', '', '', '[{"type": "selector_exists", "label": "وجود العنوان <h1>", "selector": "h1"}, {"type": "selector_exists", "label": "وجود العنوان الفرعي <h2>", "selector": "h2"}, {"type": "selector_exists", "label": "وجود وسم <strong> داخل الفقرة <p>", "selector": "p strong"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('html-3', 'html-3', 'html', 'أنشئ قائمة نقطية <ul> تحتوي على 3 عناصر <li> على الأقل، ثم أضف رابطاً <a> يحمل الصفة href.', 'القائمة تبدأ بـ <ul> وبداخلها 3 وسوم <li>، والرابط يُكتب <a href="https://example.com">نص</a>.', '<ul>
  <li>HTML</li>
</ul>
<!-- أضف عنصرين آخرين ورابط <a> -->
', '', '', '<ul>
  <li>HTML5</li>
  <li>CSS3</li>
  <li>JavaScript</li>
</ul>
<a href="https://developer.mozilla.org">توثيق MDN</a>', '', '', '[{"type": "selector_exists", "label": "وجود قائمة غير مرتبة <ul>", "selector": "ul"}, {"min": 3, "type": "selector_count_min", "label": "وجود 3 عناصر <li> على الأقل داخل القائمة", "selector": "ul li"}, {"attr": "href", "type": "attr_exists", "label": "وجود رابط <a> يحمل الصفة href", "selector": "a"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('html-4', 'html-4', 'html', 'ابنِ نموذج <form> يحتوي على حقل بريد إلكتروني <input type="email"> وزر إرسال <button type="submit">.', 'تأكد من كتابة type="email" على وسم input و type="submit" على وسم button داخل <form>.', '<form>
  <!-- أضف input للإيميل وزر submit -->
</form>', '', '', '<form>
  <label for="em">البريد:</label>
  <input id="em" type="email" required>
  <button type="submit">إرسال</button>
</form>', '', '', '[{"type": "selector_exists", "label": "وجود وسم <form>", "selector": "form"}, {"type": "selector_exists", "label": "وجود حقل <input type=\"email\"> داخل النموذج", "selector": "form input[type=\"email\"]"}, {"type": "selector_exists", "label": "وجود زر <button type=\"submit\"> داخل النموذج", "selector": "form button[type=\"submit\"]"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('js-1', 'js-1', 'js', 'عرّف متغيراً عاماً باسم university يحمل نصاً (String)، ومتغيراً باسم score يحمل رقماً أكبر من 50 (Number).', 'اكتب: var university = "جامعة العريش"; و var score = 95; (أو window.university / window.score).', '<p id="res">اكتب الكود في تبويب JavaScript</p>', '', '// عرّف university و score هنا
var university = "";
var score = 0;', '<p id="res">تم تعريف المتغيرات</p>', '', 'var university = "جامعة العريش";
var score = 95;', '[{"name": "university", "type": "js_var_type", "label": "المتغير university من نوع String", "expected": "string"}, {"name": "university", "type": "js_var_nonempty", "label": "المتغير university ليس فارغاً"}, {"min": 51, "name": "score", "type": "js_var_min", "label": "المتغير score رقم أكبر من 50"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('js-2', 'js-2', 'js', 'اكتب دالة باسم sum(a, b) تستقبل رقمين وتُرجع مجموعهما، ودالة isPassed(score) تُرجع true إذا كانت الدرجة 50 فأكثر.', 'function sum(a, b) { return a + b; } و function isPassed(score) { return score >= 50; }', '<p>اختبر دوالك بالضغط على تحقق من الحل</p>', '', 'function sum(a, b) {
  // أرجع مجموع a و b
}

function isPassed(score) {
  // أرجع true إذا score >= 50
}', '<p>الدوال جاهزة!</p>', '', 'function sum(a, b) {
  return a + b;
}

function isPassed(score) {
  return score >= 50;
}', '[{"fn": "sum", "args": [10, 5], "type": "js_fn_call", "label": "الدالة sum(10, 5) تُرجع 15", "expected": 15}, {"fn": "sum", "args": [7, 3], "type": "js_fn_call", "label": "الدالة sum(7, 3) تُرجع 10", "expected": 10}, {"fn": "isPassed", "args": [75], "type": "js_fn_call", "label": "الدالة isPassed(75) تُرجع true", "expected": true}, {"fn": "isPassed", "args": [30], "type": "js_fn_call", "label": "الدالة isPassed(30) تُرجع false", "expected": false}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('js-3', 'js-3', 'js', 'اربط الزر #actionBtn بحدث click بحيث يتغيّر نص العنصر #status عند النقر عليه.', 'استخدم document.getElementById("actionBtn").addEventListener("click", () => { document.getElementById("status").textContent = "تم التفعيل!"; });', '<button id="actionBtn">اضغط هنا</button>
<p id="status">في الانتظار</p>', '', '// أضف addEventListener للزر #actionBtn لتغيير #status
', '<button id="actionBtn">اضغط هنا</button>
<p id="status">في الانتظار</p>', '', 'document.getElementById("actionBtn").addEventListener("click", () => {
  document.getElementById("status").textContent = "تم التفاعل بنجاح!";
});', '[{"type": "selector_exists", "label": "وجود الزر #actionBtn", "selector": "#actionBtn"}, {"type": "js_click_changes_text", "label": "النقر على #actionBtn يغيّر نص #status ديناميكياً", "buttonSelector": "#actionBtn", "targetSelector": "#status"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.coding_challenges (id, lesson_id, track_id, prompt, hint, starter_html, starter_css, starter_js, solution_html, solution_css, solution_js, tests, xp_reward) VALUES ('js-4', 'js-4', 'js', 'اكتب دالة باسم serializeUser(name) تُرجع نص JSON صالحاً لكائن يحتوي على الخاصية name (باستخدام JSON.stringify).', 'function serializeUser(name) { return JSON.stringify({ name: name }); }', '<p>اختبر دالة JSON.stringify</p>', '', 'function serializeUser(name) {
  // أرجع JSON.stringify({ name })
}', '<p>تم التحويل بنجاح</p>', '', 'function serializeUser(name) {
  return JSON.stringify({ name });
}', '[{"fn": "serializeUser", "args": ["زياد"], "type": "js_fn_call", "label": "الدالة serializeUser(\"زياد\") تُرجع JSON صحيحاً", "expected": "{\"name\":\"زياد\"}"}]'::jsonb, 50) ON CONFLICT (id) DO NOTHING;

-- 4. Starter Studio Videos (18 HD Videos)
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'css', 'css-1', '1. محددات CSS3 والأولوية (Specificity) والمتغيرات (Variables)', 'التحكم في الألوان والخطوط ومتغيرات :root في التصميم الحديث.', 'assets/videos/css-lesson.mp4', '2:53', 1 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'css' AND video_src = 'assets/videos/css-lesson.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'css', 'css-2', '2. أسرار نموذج الصندوق (Box Model) و border-box عملياً', 'الفرق العملي بين padding و margin و border-box في المقاسات.', 'assets/videos/css-2.mp4', '3:05', 2 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'css' AND video_src = 'assets/videos/css-2.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'css', 'css-3', '3. احتراف Flexbox: المحاور وبناء Navbar وبطاقات حقيقية', 'محاذاة البطاقات وتوزيع المسافات باستخدام justify-content و gap.', 'assets/videos/css-3.mp4', '2:44', 3 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'css' AND video_src = 'assets/videos/css-3.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'css', 'css-4', '4. احتراف CSS Grid وبناء لوحة تحكم Dashboard احترافية', 'جعل موقعك مثالياً على شاشات الكمبيوتر والتابلت والهواتف.', 'assets/videos/css-4.mp4', '2:43', 4 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'css' AND video_src = 'assets/videos/css-4.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'css', 'css-4', '5. التصميم المتجاوب (Responsive Design) و Media Queries', '', 'assets/videos/css-5.mp4', '2:38', 5 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'css' AND video_src = 'assets/videos/css-5.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'css', 'css-4', '6. الحركات والانتقالات (Transitions & Keyframes) وتصميم بطاقة تفاعلية', '', 'assets/videos/css-6.mp4', '2:24', 6 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'css' AND video_src = 'assets/videos/css-6.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'html', 'html-1', '1. كيف يعمل الويب وبناء أول صفحة HTML5 حقيقية', 'شرح DOCTYPE ووسوم الرأس والجسم خطوة بخطوة.', 'assets/videos/html-lesson.mp4', '4:39', 1 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'html' AND video_src = 'assets/videos/html-lesson.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'html', 'html-2', '2. العناوين الهرمية والنصوص الدلالية وتحسين SEO', 'متى نستخدم h1–h6 ووسوم strong و em بشكل دلالي صحيح.', 'assets/videos/html-2.mp4', '3:19', 2 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'html' AND video_src = 'assets/videos/html-2.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'html', 'html-3', '3. الروابط والصور المتجاوبة والقوائم المتداخلة', 'بناء القوائم ul/ol وربط الصفحات وإضافة الصفة alt للصور.', 'assets/videos/html-3.mp4', '3:16', 3 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'html' AND video_src = 'assets/videos/html-3.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'html', 'html-4', '4. بناء النماذج التفاعلية Forms والتحقق الذكي Validation', 'تصميم نموذج تسجيل متكامل بأنواع HTML5 والتحقق required.', 'assets/videos/html-4.mp4', '3:20', 4 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'html' AND video_src = 'assets/videos/html-4.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'html', 'html-4', '5. الجداول الاحترافية (Tables) والوسائط (<video> و <audio>)', '', 'assets/videos/html-5.mp4', '2:48', 5 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'html' AND video_src = 'assets/videos/html-5.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'html', 'html-4', '6. مشروع تطبيقي: HTML الدلالي وبناء صفحة هبوط كاملة', '', 'assets/videos/html-6.mp4', '2:56', 6 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'html' AND video_src = 'assets/videos/html-6.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'js', 'js-1', '1. المتغيرات (let / const) وأنواع البيانات والذاكرة في JavaScript', 'الفرق بين const و let وأنواع البيانات الأساسية و console.log.', 'assets/videos/js-lesson.mp4', '2:22', 1 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'js' AND video_src = 'assets/videos/js-lesson.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'js', 'js-2', '2. الشروط (if / else) والدوال (Functions & Arrow Functions)', 'كتابة دوال منظمة واتخاذ القرارات بالمقارنة الصارمة ===.', 'assets/videos/js-2.mp4', '2:11', 2 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'js' AND video_src = 'assets/videos/js-2.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'js', 'js-2', '3. المصفوفات (Arrays) والكائنات (Objects) و map / filter عملياً', 'الاستماع لنقرات المستخدم وتحديث المحتوى لحظياً بأمان.', 'assets/videos/js-3.mp4', '2:02', 3 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'js' AND video_src = 'assets/videos/js-3.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'js', 'js-3', '4. التحكم في الصفحة (DOM) والأحداث (addEventListener) بتطبيق حي', 'تخزين الكائنات بـ JSON.stringify وفكرة قواعد البيانات السحابية.', 'assets/videos/js-4.mp4', '2:04', 4 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'js' AND video_src = 'assets/videos/js-4.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'js', 'js-4', '5. حفظ البيانات في المتصفح (localStorage + JSON) وتطبيق مهام دائم', '', 'assets/videos/js-5.mp4', '1:57', 5 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'js' AND video_src = 'assets/videos/js-5.mp4');
INSERT INTO public.track_videos (track_id, lesson_id, title, description, video_src, duration_label, sort_order) SELECT 'js', 'js-4', '6. البرمجة غير المتزامنة (async/await + fetch API) وربط السحابة', '', 'assets/videos/js-6.mp4', '2:09', 6 WHERE NOT EXISTS (SELECT 1 FROM public.track_videos WHERE track_id = 'js' AND video_src = 'assets/videos/js-6.mp4');

-- 5. Starter Hybrid Quiz Questions (MCQ + Written)
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'css', 'أي خاصية في CSS تتحكم في المسافة الداخلية بين المحتوى والإطار (Border)؟', '["margin", "padding", "gap", "spacing"]'::jsonb, 1, 'الخاصية padding تتحكم في الحشوة الداخلية للصندوق، بينما margin للهامش الخارجي.', 1, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'css' AND question = 'أي خاصية في CSS تتحكم في المسافة الداخلية بين المحتوى والإطار (Border)؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'css', 'كيف نستهدف عنصراً يحمل الكلاس card في ملف CSS؟', '["#card", ".card", "*card", "card:"]'::jsonb, 1, 'النقطة (.) تستهدف الكلاس (Class)، بينما (#) تستهدف المعرّف (ID).', 2, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'css' AND question = 'كيف نستهدف عنصراً يحمل الكلاس card في ملف CSS؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'css', 'أي خاصية تُفعّل نظام التخطيط المرن Flexbox على العنصر الأب؟', '["position: flex", "layout: flex", "display: flex", "align: flex"]'::jsonb, 2, 'الخاصية display: flex تحوّل الحاوية إلى Flex Container.', 3, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'css' AND question = 'أي خاصية تُفعّل نظام التخطيط المرن Flexbox على العنصر الأب؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'css', 'ما فائدة الخاصية box-sizing: border-box؟', '["إخفاء الإطارات تماماً", "احتساب الـ padding والـ border ضمن العرض والارتفاع المحددين للعنصر", "تحويل العنصر إلى دائرة", "إضافة ظل تلقائي"]'::jsonb, 1, 'تجعل border-box حساب مقاسات العناصر دقيقاً ومتوقعاً دون زيادة غير مرغوبة.', 4, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'css' AND question = 'ما فائدة الخاصية box-sizing: border-box؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'css', 'أي قاعدة نستخدمها لتعديل التصميم على شاشات الموبايل؟', '["@screen", "@mobile", "@media", "@responsive"]'::jsonb, 2, 'تتيح @media (مثل @media (max-width: 768px)) تطبيق تنسيقات مخصصة حسب حجم الشاشة.', 5, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'css' AND question = 'أي قاعدة نستخدمها لتعديل التصميم على شاشات الموبايل؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'css', 'سؤال تطبيقي (مراجعة المشرف): اشرح بأسلوبك متى تفضّل استخدام Flexbox ومتى تستخدم CSS Grid، واكتب مثالاً مختصراً لكل منهما.', '[]'::jsonb, 0, 'يراجع المشرف فهم الفرق بين التخطيط أحادي البعد (Flexbox) وثنائي البعد (Grid).', 6, 'written' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'css' AND question = 'سؤال تطبيقي (مراجعة المشرف): اشرح بأسلوبك متى تفضّل استخدام Flexbox ومتى تستخدم CSS Grid، واكتب مثالاً مختصراً لكل منهما.');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'html', 'ما هو الوسم الصحيح لأكبر وأهم عنوان رئيسي في صفحة HTML؟', '["<h6>", "<heading>", "<h1>", "<title>"]'::jsonb, 2, 'الوسم <h1> يمثل العنوان الرئيسي الأكبر والأكثر أهمية في الصفحة.', 1, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'html' AND question = 'ما هو الوسم الصحيح لأكبر وأهم عنوان رئيسي في صفحة HTML؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'html', 'أي صفة (Attribute) تُستخدم في وسم <a> لتحديد عنوان الرابط؟', '["src", "href", "link", "url"]'::jsonb, 1, 'الصفة href (Hypertext Reference) تحدد وجهة الرابط في وسم <a>.', 2, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'html' AND question = 'أي صفة (Attribute) تُستخدم في وسم <a> لتحديد عنوان الرابط؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'html', 'ما أهمية الصفة alt داخل وسم الصورة <img>؟', '["تغيير لون الصورة", "تقديم وصف نصي بديل عند تعذر التحميل ولقارئات الشاشة", "تكبير حجم الصورة تلقائياً", "تحويل الصورة إلى رابط"]'::jsonb, 1, 'الصفة alt ضرورية لإتاحة الوصول (Accessibility) وتظهر كبديل نصي إذا لم تتحمل الصورة.', 3, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'html' AND question = 'ما أهمية الصفة alt داخل وسم الصورة <img>؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'html', 'أي وسم يُستخدم لإنشاء قائمة نقطية غير مرتبة؟', '["<ol>", "<list>", "<ul>", "<dl>"]'::jsonb, 2, 'الوسم <ul> اختصار لـ Unordered List ويُنشئ قائمة نقطية.', 4, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'html' AND question = 'أي وسم يُستخدم لإنشاء قائمة نقطية غير مرتبة؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'html', 'ما هو السطر الأول الذي يجب كتابته لتعريف مستند HTML5؟', '["<!DOCTYPE html>", "<html version=\"5\">", "<meta html5>", "<head type=\"html5\">"]'::jsonb, 0, 'التصريح <!DOCTYPE html> يُخبر المتصفح بتفسير الصفحة وفق معيار HTML5.', 5, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'html' AND question = 'ما هو السطر الأول الذي يجب كتابته لتعريف مستند HTML5؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'html', 'سؤال تطبيقي (مراجعة المشرف): اكتب كود نموذج تسجيل دخول بسيط بـ HTML5 يحتوي على حقل بريد إلكتروني وكلمة مرور وزر إرسال، واشرح أهمية استخدام <label>.', '[]'::jsonb, 0, 'يراجع المشرف استخدام وسم form وربط label بـ for/id وصفات type و required.', 6, 'written' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'html' AND question = 'سؤال تطبيقي (مراجعة المشرف): اكتب كود نموذج تسجيل دخول بسيط بـ HTML5 يحتوي على حقل بريد إلكتروني وكلمة مرور وزر إرسال، واشرح أهمية استخدام <label>.');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'js', 'أي كلمة مفتاحية نستخدمها لتعريف ثابت لا يتغير مرجعه في JavaScript الحديثة؟', '["var", "const", "static", "fixed"]'::jsonb, 1, 'الكلمة const تُستخدم للقيم الثابتة وهي الخيار الافتراضي المفضّل في JavaScript الحديثة.', 1, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'js' AND question = 'أي كلمة مفتاحية نستخدمها لتعريف ثابت لا يتغير مرجعه في JavaScript الحديثة؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'js', 'ما الفرق بين == و === في JavaScript؟', '["لا يوجد فرق", "=== تقارن القيمة والنوع معاً بدون تحويل ضمني", "== أسرع دائماً", "=== تُستخدم للنصوص فقط"]'::jsonb, 1, 'عامل المقارنة الصارمة === يتحقق من تساوي القيمة ونوع البيانات معاً.', 2, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'js' AND question = 'ما الفرق بين == و === في JavaScript؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'js', 'أي دالة نستخدمها للاستماع لنقرة زر (Click Event) في الـ DOM؟', '["onClickListen()", "addEventListener(\"click\", fn)", "attachClick(fn)", "watchEvent(\"click\")"]'::jsonb, 1, 'تُعد addEventListener الطريقة القياسية والمرنة لربط الأحداث بعناصر الصفحة.', 3, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'js' AND question = 'أي دالة نستخدمها للاستماع لنقرة زر (Click Event) في الـ DOM؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'js', 'ماذا يُرجع التعبير typeof "CodeArish" في JavaScript؟', '["\"text\"", "\"char\"", "\"string\"", "\"word\""]'::jsonb, 2, 'نوع البيانات النصية في JavaScript هو "string".', 4, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'js' AND question = 'ماذا يُرجع التعبير typeof "CodeArish" في JavaScript؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'js', 'كيف نحفظ كائناً (Object) داخل localStorage بشكل صحيح؟', '["نمرره مباشرة دون تحويل", "نحوله لنص باستخدام JSON.stringify() أولاً", "نحوله لرقم باستخدام Number()", "لا يمكن حفظ الكائنات نهائياً"]'::jsonb, 1, 'يخزن localStorage نصوصاً فقط، لذا نستخدم JSON.stringify() عند الحفظ و JSON.parse() عند الاسترجاع.', 5, 'mcq' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'js' AND question = 'كيف نحفظ كائناً (Object) داخل localStorage بشكل صحيح؟');
INSERT INTO public.quiz_questions (track_id, question, options, answer_index, explanation, sort_order, question_type) SELECT 'js', 'سؤال تطبيقي (مراجعة المشرف): اكتب كود JavaScript يستمع لنقرة زر ويغيّر لون الخلفية ويعرض رسالة ترحيب، واشرح لماذا نفضّل textContent على innerHTML.', '[]'::jsonb, 0, 'يراجع المشرف استخدام addEventListener والوعي الأمني ضد ثغرة XSS.', 6, 'written' WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE track_id = 'js' AND question = 'سؤال تطبيقي (مراجعة المشرف): اكتب كود JavaScript يستمع لنقرة زر ويغيّر لون الخلفية ويعرض رسالة ترحيب، واشرح لماذا نفضّل textContent على innerHTML.');
