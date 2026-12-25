'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Monitor,
  Play,
  RotateCcw,
  Save,
  Share2,
  Smartphone,
  Terminal,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { useTheme } from '@/components/providers/ThemeProvider';

export interface SavedSnippetRow {
  id: number;
  title: string;
  html_code: string;
  css_code: string;
  js_code: string;
  updated_at: string;
}

interface MonacoWorkbenchProps {
  userId: string;
  initialTitle: string;
  initialHtml: string;
  initialCss: string;
  initialJs: string;
  initialSnippets: SavedSnippetRow[];
}

const PRESETS = [
  {
    name: 'بطاقة تفاعلية HTML/CSS/JS',
    html: `<div class="card">\n  <span class="badge">CodeArish Monaco IDE</span>\n  <h1>مرحباً بمبرمجي جامعة العريش</h1>\n  <p id="msg">اضغط على الزر لتشغيل كود JavaScript الحي!</p>\n  <button id="btn">اضغط هنا (+1)</button>\n</div>`,
    css: `body { font-family: sans-serif; direction: rtl; background: #0C0E12; color: #F3F4F0; padding: 24px; }\n.card { max-width: 420px; margin: 0 auto; background: #14171F; border: 1.5px solid #F5A623; border-radius: 14px; padding: 22px; }\n.badge { background: rgba(245,166,35,0.16); color: #F5A623; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; }\nbutton { background: #F5A623; color: #0C0E12; border: 0; padding: 10px 18px; border-radius: 8px; font-weight: 800; cursor: pointer; margin-top: 10px; }`,
    js: `let clicks = 0;\nconst btn = document.getElementById('btn');\nconst msg = document.getElementById('msg');\nbtn.addEventListener('click', () => {\n  clicks += 1;\n  msg.textContent = \`رائع! عدد الضغطات الآن: \${clicks}\`;\n  console.log('Button clicked:', clicks);\n});\nconsole.log('Monaco Playground ready!');`,
  },
  {
    name: 'تخطيط Flexbox Navbar',
    html: `<header class="nav">\n  <strong>&lt;/&gt; كود عريش</strong>\n  <div class="links"><a href="#">الدروس</a><a href="#">المعمل</a><a href="#">الاختبارات</a></div>\n  <button>دخول</button>\n</header>`,
    css: `body { margin: 0; padding: 20px; background: #0C0E12; color: #F3F4F0; font-family: sans-serif; direction: rtl; }\n.nav { display: flex; justify-content: space-between; align-items: center; background: #14171F; border: 1px solid #334155; padding: 14px 20px; border-radius: 12px; }\n.links { display: flex; gap: 16px; }\n.links a { color: #CBD5E1; text-decoration: none; font-size: 14px; }\nbutton { background: #F5A623; color: #0C0E12; border: 0; padding: 7px 14px; border-radius: 7px; font-weight: 800; }`,
    js: `console.log('Flexbox Navbar rendered cleanly!');`,
  },
];

export function MonacoWorkbench({
  userId,
  initialTitle,
  initialHtml,
  initialCss,
  initialJs,
  initialSnippets,
}: MonacoWorkbenchProps) {
  const { theme } = useTheme();
  const [title, setTitle] = useState(initialTitle);
  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [js, setJs] = useState(initialJs);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [srcDoc, setSrcDoc] = useState('');
  const [logs, setLogs] = useState<Array<{ level: string; text: string }>>([]);
  const [snippets, setSnippets] = useState<SavedSnippetRow[]>(initialSnippets);
  const [saving, setSaving] = useState(false);

  const buildPreviewDoc = useCallback((h: string, c: string, j: string) => {
    const consoleBridge = `<script>
      (function(){
        const send = (level, args) => {
          try {
            parent.postMessage({ __codearishConsole: true, level, text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
          } catch {}
        };
        ['log','warn','error'].forEach(fn => {
          const orig = console[fn];
          console[fn] = (...a) => { send(fn, a); orig && orig.apply(console, a); };
        });
        window.onerror = (msg) => send('error', [msg]);
      })();
    </script>`;
    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><style>${c}</style></head><body>${h}${consoleBridge}<script>try{${j}}catch(e){console.error(e.message);}</script></body></html>`;
  }, []);

  const runCode = useCallback(() => {
    setLogs([]);
    setSrcDoc(buildPreviewDoc(html, css, js));
  }, [html, css, js, buildPreviewDoc]);

  useEffect(() => {
    runCode();
  }, []); // initial render

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && e.data.__codearishConsole) {
        setLogs((prev) => [...prev.slice(-40), { level: e.data.level, text: e.data.text }]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const saveSnippet = useCallback(async () => {
    const cleanTitle = title.trim() || `مشروع كود ${new Date().toLocaleTimeString('ar-EG')}`;
    setSaving(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('saved_snippets')
        .insert({
          user_id: userId,
          title: cleanTitle,
          html_code: html,
          css_code: css,
          js_code: js,
        })
        .select('id, title, html_code, css_code, js_code, updated_at')
        .single();
      if (error) {
        toast.error('تعذّر حفظ الكود في السحابة');
        return;
      }
      if (data) setSnippets((prev) => [data, ...prev]);
      toast.success('تم حفظ الكود في حسابك السحابي بنجاح ✓');
    } finally {
      setSaving(false);
    }
  }, [title, userId, html, css, js]);

  // Keyboard shortcuts: Ctrl+Enter to run, Ctrl+S to save
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCode();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveSnippet();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runCode, saveSnippet]);

  async function deleteSnippet(id: number) {
    const supabase = createClient();
    const { error } = await supabase.from('saved_snippets').delete().eq('id', id).eq('user_id', userId);
    if (!error) {
      setSnippets((prev) => prev.filter((s) => s.id !== id));
      toast.success('تم حذف الكود');
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="اسم مشروع الكود..."
            aria-label="اسم الكود"
            className="min-w-44 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold focus:border-[var(--accent)] focus:outline-none sm:max-w-xs"
          />
          <select
            aria-label="قالب جاهز"
            defaultValue=""
            onChange={(e) => {
              const p = PRESETS[Number(e.target.value)];
              if (!p) return;
              setTitle(p.name);
              setHtml(p.html);
              setCss(p.css);
              setJs(p.js);
              setSrcDoc(buildPreviewDoc(p.html, p.css, p.js));
            }}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)]"
          >
            <option value="" disabled>
              قوالب جاهزة...
            </option>
            {PRESETS.map((p, i) => (
              <option key={p.name} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={runCode}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
          >
            <Play className="h-3.5 w-3.5" />
            تشغيل (Ctrl+Enter)
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={saveSnippet}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-bold hover:border-[var(--accent)]"
          >
            <Save className="h-3.5 w-3.5 text-[var(--accent)]" />
            {saving ? 'جاري الحفظ...' : 'حفظ سحابي'}
          </button>
          <button
            type="button"
            onClick={() => {
              setHtml(PRESETS[0].html);
              setCss(PRESETS[0].css);
              setJs(PRESETS[0].js);
              setLogs([]);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 py-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            title="إعادة ضبط"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split IDE: Monaco Editor + Live Preview & Console */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Monaco Editor Panel */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
            <div className="flex gap-1">
              {(
                [
                  { id: 'html', label: 'index.html' },
                  { id: 'css', label: 'style.css' },
                  { id: 'js', label: 'app.js' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`font-mono-code rounded-md px-3 py-1 text-xs font-bold transition ${
                    activeTab === t.id
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">Monaco VS Code</span>
          </div>

          <div className="ltr h-[430px] w-full">
            <Editor
              height="430px"
              language={activeTab === 'js' ? 'javascript' : activeTab}
              theme={theme === 'dark' ? 'vs-dark' : 'light'}
              value={activeTab === 'html' ? html : activeTab === 'css' ? css : js}
              onChange={(val) => {
                const v = val ?? '';
                if (activeTab === 'html') setHtml(v);
                else if (activeTab === 'css') setCss(v);
                else setJs(v);
              }}
              options={{
                minimap: { enabled: false },
                fontSize: 13.5,
                lineNumbers: 'on',
                wordWrap: 'on',
                automaticLayout: true,
                scrollBeyondLastLine: false,
                padding: { top: 12 },
              }}
            />
          </div>
        </div>

        {/* Live Preview + Console Panel */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
            <span className="text-xs font-bold text-[var(--success)]">● معاينة مباشرة (Live Output)</span>
            <div className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-bold ${
                  viewport === 'desktop' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <Monitor className="h-3 w-3" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-bold ${
                  viewport === 'mobile' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <Smartphone className="h-3 w-3" /> 375px
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center bg-[#090B10] p-2">
            <iframe
              title="معاينة معمل Monaco"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className="h-[295px] rounded-lg border border-[var(--border-hairline)] bg-[#0C0E12] transition-all"
              style={{ width: viewport === 'mobile' ? '375px' : '100%', maxWidth: '100%' }}
            />
          </div>

          {/* Live Console Drawer */}
          <div className="h-32 overflow-y-auto border-t border-[var(--border-hairline)] bg-[#07090D] p-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
                Console Output
              </span>
              <button
                type="button"
                onClick={() => setLogs([])}
                className="text-[10px] hover:text-[var(--ink-primary)]"
              >
                مسح
              </button>
            </div>
            <div className="font-mono-code ltr space-y-1 text-xs">
              {logs.length === 0 ? (
                <div className="text-[var(--ink-muted)]">&gt; Ready...</div>
              ) : (
                logs.map((l, i) => (
                  <div
                    key={i}
                    className={
                      l.level === 'error'
                        ? 'text-red-400'
                        : l.level === 'warn'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }
                  >
                    &gt; {l.text}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cloud Saved Snippets Library */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <h2 className="mb-3 text-sm font-extrabold">أكوادك المحفوظة في السحابة ({snippets.length})</h2>
        {snippets.length === 0 ? (
          <p className="py-4 text-center text-xs text-[var(--ink-muted)]">
            اضغط «حفظ سحابي» أو Ctrl+S لحفظ مشروعك هنا والعودة إليه من أي جهاز.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {snippets.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTitle(s.title);
                    setHtml(s.html_code);
                    setCss(s.css_code);
                    setJs(s.js_code);
                    setSrcDoc(buildPreviewDoc(s.html_code, s.css_code, s.js_code));
                    toast.info(`تم فتح "${s.title}"`);
                  }}
                  className="min-w-0 flex-1 truncate text-right text-xs font-bold hover:text-[var(--accent)]"
                >
                  {s.title}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="نسخ رابط المشروع"
                    onClick={() => {
                      const url = `${window.location.origin}/playground?snippet=${s.id}`;
                      navigator.clipboard?.writeText(url);
                      toast.success('تم نسخ رابط الكود!');
                    }}
                    className="rounded p-1 text-[var(--ink-muted)] hover:text-[var(--accent)]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="حذف"
                    onClick={() => deleteSnippet(s.id)}
                    className="rounded p-1 text-[var(--ink-muted)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
