import { createClient } from '@/lib/supabase/server';
import { MonacoWorkbench } from '@/components/ide/MonacoWorkbench';

export const dynamic = 'force-dynamic';

export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<{ snippet?: string; lesson?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: snippets } = await supabase
    .from('saved_snippets')
    .select('id, title, html_code, css_code, js_code, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  let initialTitle = 'مشروع تفاعلي جديد';
  let initialHtml = `<div class="card">\n  <span class="badge">CodeArish Monaco IDE</span>\n  <h1>مرحباً بمبرمجي جامعة العريش</h1>\n  <p id="msg">جرّب تعديل الكود واضغط Ctrl+Enter للتشغيل الفوري!</p>\n  <button id="btn">تفاعل الآن (+1)</button>\n</div>`;
  let initialCss = `body { font-family: sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }\n.card { max-width: 420px; margin: 0 auto; background: #14171F; border: 1.5px solid #F5A623; border-radius: 14px; padding: 22px; }\n.badge { background: rgba(245,166,35,0.16); color: #F5A623; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; }\nbutton { background: #F5A623; color: #0C0E12; border: 0; padding: 10px 18px; border-radius: 8px; font-weight: 800; cursor: pointer; margin-top: 10px; }`;
  let initialJs = `let count = 0;\nconst btn = document.getElementById('btn');\nconst msg = document.getElementById('msg');\nbtn.addEventListener('click', () => {\n  count += 1;\n  msg.textContent = \`ممتاز! عدد النقرات: \${count}\`;\n  console.log('Clicked:', count);\n});\nconsole.log('Monaco IDE Ready!');`;

  if (sp.snippet) {
    const found = (snippets || []).find((s) => String(s.id) === sp.snippet);
    if (found) {
      initialTitle = found.title;
      initialHtml = found.html_code;
      initialCss = found.css_code;
      initialJs = found.js_code;
    }
  } else if (sp.lesson) {
    const { data: les } = await supabase
      .from('lessons')
      .select('title, playground_html, playground_css, playground_js')
      .eq('id', sp.lesson)
      .maybeSingle();
    if (les) {
      initialTitle = `تطبيق: ${les.title}`;
      initialHtml = les.playground_html || initialHtml;
      initialCss = les.playground_css || '';
      initialJs = les.playground_js || '';
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">معمل الكود الحي — Monaco IDE (VS Code)</h1>
        <p className="text-xs text-[var(--ink-secondary)]">
          محرر كود احترافي بالإكمال التلقائي ومعاينة فورية ووحدة Console وحفظ سحابي في Supabase.
        </p>
      </div>

      <MonacoWorkbench
        userId={user.id}
        initialTitle={initialTitle}
        initialHtml={initialHtml}
        initialCss={initialCss}
        initialJs={initialJs}
        initialSnippets={snippets || []}
      />
    </div>
  );
}
