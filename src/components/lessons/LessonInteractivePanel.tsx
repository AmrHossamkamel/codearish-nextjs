'use client';

import React, { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  HelpCircle,
  MessageSquare,
  Play,
  Save,
  Send,
  Sparkles,
  StickyNote,
  Terminal,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { StudioVideoPlayer, type TrackVideoItem } from '@/components/video/StudioVideoPlayer';

export interface ChallengeTestSpec {
  label: string;
  type: 'selector' | 'selectorCount' | 'textIncludes' | 'cssIncludes' | 'jsEval' | 'htmlIncludes';
  selector?: string;
  min?: number;
  value?: string;
  expr?: string;
}

export interface CodingChallengeRow {
  id: string;
  lesson_id: string;
  track_id: string;
  prompt: string;
  hint: string;
  starter_html: string;
  starter_css: string;
  starter_js: string;
  solution_html: string;
  solution_css: string;
  solution_js: string;
  xp_reward: number;
  tests: ChallengeTestSpec[];
}

export interface CommentRow {
  id: number;
  user_id: string;
  author_name: string;
  author_role: string;
  body: string;
  created_at: string;
}

interface LessonInteractivePanelProps {
  userId: string;
  isAdmin: boolean;
  trackId: string;
  trackShortTitle: string;
  lesson: {
    id: string;
    title: string;
    duration: string;
    summary: string;
    points: string[];
    code_title: string;
    code: string;
  };
  videos: TrackVideoItem[];
  initialCompleted: boolean;
  challenge: CodingChallengeRow | null;
  initialChallengePassed: boolean;
  initialNote: string;
  initialComments: CommentRow[];
}

export function LessonInteractivePanel({
  userId,
  isAdmin,
  trackId,
  trackShortTitle,
  lesson,
  videos,
  initialCompleted,
  challenge,
  initialChallengePassed,
  initialNote,
  initialComments,
}: LessonInteractivePanelProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [togglingDone, setTogglingDone] = useState(false);

  // Challenge State
  const [chHtml, setChHtml] = useState(challenge?.starter_html || '');
  const [chCss, setChCss] = useState(challenge?.starter_css || '');
  const [chJs, setChJs] = useState(challenge?.starter_js || '');
  const [chTab, setChTab] = useState<'html' | 'css' | 'js'>(
    trackId === 'css' ? 'css' : trackId === 'js' ? 'js' : 'html'
  );
  const [showHint, setShowHint] = useState(false);
  const [chPassed, setChPassed] = useState(initialChallengePassed);
  const [testResults, setTestResults] = useState<Array<{ label: string; ok: boolean }>>([]);
  const [chRunning, setChRunning] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Notes & Comments State
  const [note, setNote] = useState(initialNote);
  const [savingNote, setSavingNote] = useState(false);
  const [comments, setComments] = useState<CommentRow[]>(initialComments);
  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const toggleComplete = useCallback(
    async (forceComplete?: boolean) => {
      const next = typeof forceComplete === 'boolean' ? forceComplete : !completed;
      if (next === completed) return;
      setTogglingDone(true);
      setCompleted(next);
      try {
        const supabase = createClient();
        if (next) {
          await supabase
            .from('lesson_progress')
            .upsert(
              { user_id: userId, track_id: trackId, lesson_id: lesson.id },
              { onConflict: 'user_id,lesson_id' }
            );
          toast.success('أحسنت! تم تسجيل الدرس كمكتمل (+25 XP)');
        } else {
          await supabase
            .from('lesson_progress')
            .delete()
            .eq('user_id', userId)
            .eq('lesson_id', lesson.id);
        }
        router.refresh();
      } finally {
        setTogglingDone(false);
      }
    },
    [completed, userId, trackId, lesson.id, router]
  );

  function copyCode() {
    navigator.clipboard?.writeText(lesson.code || '');
    toast.success('تم نسخ الكود بنجاح');
  }

  async function runChallengeCheck() {
    if (!challenge) return;
    setChRunning(true);
    try {
      const tests = Array.isArray(challenge.tests) ? challenge.tests : [];
      const docSrc = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><style>body{margin:0;padding:12px;font-family:sans-serif;background:#0C0E12;color:#F3F4F0;}${chCss}</style></head><body>${chHtml}<script>try{${chJs}}catch(e){window.__chErr=e.message;}</script></body></html>`;

      const frame = iframeRef.current;
      if (frame) {
        await new Promise<void>((resolve) => {
          frame.onload = () => resolve();
          frame.srcdoc = docSrc;
        });
      }

      const fDoc = frame?.contentDocument;
      const fWin = frame?.contentWindow as (Window & { eval?: (s: string) => unknown }) | null;

      const results = tests.map((t) => {
        let ok = false;
        try {
          if (t.type === 'selector' && t.selector && fDoc) {
            ok = Boolean(fDoc.querySelector(t.selector));
          } else if (t.type === 'selectorCount' && t.selector && fDoc) {
            ok = fDoc.querySelectorAll(t.selector).length >= (t.min || 1);
          } else if (t.type === 'textIncludes' && t.value && fDoc) {
            ok = (fDoc.body?.textContent || '').includes(t.value);
          } else if (t.type === 'htmlIncludes' && t.value) {
            ok = chHtml.toLowerCase().includes(t.value.toLowerCase());
          } else if (t.type === 'cssIncludes' && t.value) {
            ok = chCss.toLowerCase().includes(t.value.toLowerCase());
          } else if (t.type === 'jsEval' && t.expr && fWin?.eval) {
            ok = Boolean(fWin.eval(t.expr));
          }
        } catch {
          ok = false;
        }
        return { label: t.label, ok };
      });

      setTestResults(results);
      const passedCount = results.filter((r) => r.ok).length;
      const allPassed = results.length > 0 && passedCount === results.length;

      const supabase = createClient();
      await supabase.from('challenge_submissions').upsert(
        {
          user_id: userId,
          challenge_id: challenge.id,
          track_id: trackId,
          submitted_html: chHtml,
          submitted_css: chCss,
          submitted_js: chJs,
          passed: allPassed,
          passed_tests: passedCount,
          total_tests: results.length,
          xp_earned: allPassed ? challenge.xp_reward : 0,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,challenge_id' }
      );

      if (allPassed) {
        setChPassed(true);
        toast.success(`ممتاز! اجتزت التحدي بنجاح وكسبت +${challenge.xp_reward} XP`);
        router.refresh();
      } else {
        toast.info(`اجتزت ${passedCount} من ${results.length} اختبارات — راجع الملاحظات وجرّب مجدداً`);
      }
    } finally {
      setChRunning(false);
    }
  }

  async function saveNote() {
    setSavingNote(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('lesson_notes').upsert(
        {
          user_id: userId,
          lesson_id: lesson.id,
          content: note,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      );
      if (error) toast.error('تعذّر حفظ الملاحظة');
      else toast.success('تم حفظ ملاحظاتك في السحابة ✓');
    } finally {
      setSavingNote(false);
    }
  }

  async function postComment(e: React.FormEvent) {
    e.preventDefault();
    const clean = commentBody.trim();
    if (!clean) return;
    setPostingComment(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('lesson_comments')
        .insert({
          user_id: userId,
          lesson_id: lesson.id,
          body: clean,
        })
        .select('id, user_id, author_name, author_role, body, created_at')
        .single();
      if (error) {
        toast.error('تعذّر نشر التعليق');
        return;
      }
      if (data) setComments((prev) => [data, ...prev]);
      setCommentBody('');
      toast.success('تم نشر سؤالك في مناقشة الدرس');
    } finally {
      setPostingComment(false);
    }
  }

  async function deleteComment(id: number) {
    const supabase = createClient();
    const { error } = await supabase.from('lesson_comments').delete().eq('id', id);
    if (!error) {
      setComments((prev) => prev.filter((c) => c.id !== id));
      toast.success('تم حذف التعليق');
    }
  }

  return (
    <div className="space-y-6">
      {/* Lesson Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <span className="font-mono-code mb-2 inline-block rounded-md bg-[var(--accent-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
            {trackShortTitle} · {lesson.duration}
          </span>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{lesson.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{lesson.summary}</p>
        </div>

        <button
          type="button"
          disabled={togglingDone}
          onClick={() => toggleComplete()}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-extrabold transition ${
            completed
              ? 'border-emerald-500/40 bg-[var(--success-subtle)] text-[var(--success)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent)]'
          }`}
        >
          {completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
          {completed ? 'تم إكمال الدرس ✓' : 'تحديد كمكتمل'}
        </button>
      </div>

      {/* Studio Video Theater (18 HD Videos + Speed + Resume + Unlimited Playlist) */}
      <StudioVideoPlayer
        trackTitle={trackShortTitle}
        currentLessonId={lesson.id}
        videos={videos}
        onNinetyPercentWatched={() => toggleComplete(true)}
      />

      {/* Key Points */}
      {lesson.points.length > 0 && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-3 text-base font-bold">النقاط الأساسية في هذا الدرس</h2>
          <ul className="space-y-2.5">
            {lesson.points.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Lesson Code Snippet */}
      {lesson.code && (
        <div className="overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-code)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5">
            <span className="font-mono-code text-xs font-bold text-[var(--ink-primary)]">
              {lesson.code_title || 'مثال الكود'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <Copy className="h-3.5 w-3.5" />
                نسخ
              </button>
              <Link
                href={`/playground?lesson=${lesson.id}`}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1 text-xs font-extrabold text-[var(--accent-ink)]"
              >
                <Code2 className="h-3.5 w-3.5" />
                جرّب في معمل الكود الحي
              </Link>
            </div>
          </div>
          <pre className="font-mono-code ltr overflow-x-auto p-4 text-xs leading-relaxed text-[#E2E8F0]">
            <code>{lesson.code}</code>
          </pre>
        </div>
      )}

      {/* Auto-Graded Practical Coding Challenge */}
      {challenge && (
        <div className="overflow-hidden rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-surface)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--accent-subtle)] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-sm font-extrabold">التحدي العملي ذاتي التصحيح</h2>
              <span className="font-mono-code rounded bg-[var(--bg-canvas)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                +{challenge.xp_reward} XP
              </span>
            </div>
            {chPassed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-subtle)] px-3 py-0.5 text-xs font-extrabold text-[var(--success)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                مكتمل بنجاح
              </span>
            )}
          </div>

          <div className="space-y-4 p-5">
            <p className="text-sm leading-relaxed text-[var(--ink-primary)]">{challenge.prompt}</p>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="min-w-0 overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-code)]">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5">
                  <div className="flex gap-1">
                    {(['html', 'css', 'js'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setChTab(t)}
                        className={`font-mono-code rounded px-2.5 py-1 text-xs font-bold uppercase ${
                          chTab === t
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHint((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--info)] hover:underline"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      تلميح
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setChHtml(challenge.solution_html || '');
                        setChCss(challenge.solution_css || '');
                        setChJs(challenge.solution_js || '');
                        toast.info('تم تحميل الحل النموذجي — اضغط تحقق من الحل للتجربة');
                      }}
                      className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    >
                      الحل النموذجي
                    </button>
                  </div>
                </div>
                <textarea
                  value={chTab === 'html' ? chHtml : chTab === 'css' ? chCss : chJs}
                  onChange={(e) => {
                    if (chTab === 'html') setChHtml(e.target.value);
                    else if (chTab === 'css') setChCss(e.target.value);
                    else setChJs(e.target.value);
                  }}
                  spellCheck={false}
                  rows={8}
                  className="font-mono-code ltr w-full resize-y bg-[var(--bg-code)] p-3 text-xs leading-relaxed text-[#E2E8F0] focus:outline-none"
                />
              </div>

              <div className="flex min-w-0 flex-col gap-3">
                <iframe
                  ref={iframeRef}
                  title="معاينة التحدي العملي"
                  sandbox="allow-scripts allow-same-origin"
                  className="h-44 w-full rounded-lg border border-[var(--border-strong)] bg-[#0C0E12]"
                />
                <button
                  type="button"
                  disabled={chRunning}
                  onClick={runChallengeCheck}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] py-2.5 text-xs font-extrabold text-[var(--accent-ink)]"
                >
                  <Play className="h-4 w-4" />
                  {chRunning ? 'جاري فحص الكود...' : 'تشغيل والتحقق من الحل'}
                </button>
              </div>
            </div>

            {showHint && challenge.hint && (
              <div className="rounded-lg border border-sky-500/30 bg-[var(--info-subtle)] px-3.5 py-2.5 text-xs text-[var(--info)]">
                <strong>تلميح:</strong> {challenge.hint}
              </div>
            )}

            {testResults.length > 0 && (
              <div className="space-y-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)]">
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
                  نتائج الاختبارات التلقائية:
                </div>
                {testResults.map((r, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-2 text-xs font-semibold ${
                      r.ok ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                    }`}
                  >
                    <span>{r.ok ? '✓' : '✕'}</span>
                    <span>{r.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notes + Community Q&A */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <StickyNote className="h-4 w-4 text-[var(--accent)]" />
              ملاحظاتي الخاصة على هذا الدرس
            </h2>
            <button
              type="button"
              disabled={savingNote}
              onClick={saveNote}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
            >
              <Save className="h-3.5 w-3.5" />
              {savingNote ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={5}
            placeholder="دوّن ملخصاتك أو ملاحظاتك المهمة هنا — تُحفظ في حسابك السحابي تلقائياً..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
            <MessageSquare className="h-4 w-4 text-[var(--accent)]" />
            أسئلة ومناقشات الطلاب ({comments.length})
          </h2>

          <form onSubmit={postComment} className="mb-4 flex gap-2">
            <input
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="اطرح سؤالاً أو شارك فائدة حول الدرس..."
              className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={postingComment}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
            >
              <Send className="h-3.5 w-3.5" />
              إرسال
            </button>
          </form>

          <div className="max-h-56 space-y-2.5 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="py-4 text-center text-xs text-[var(--ink-muted)]">
                كن أول من يبدأ المناقشة حول هذا الدرس!
              </p>
            ) : (
              comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span>{c.author_name}</span>
                      {c.author_role === 'admin' && (
                        <span className="rounded bg-[var(--accent-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--accent)]">
                          مشرف
                        </span>
                      )}
                    </div>
                    {(c.user_id === userId || isAdmin) && (
                      <button
                        type="button"
                        onClick={() => deleteComment(c.id)}
                        aria-label="حذف التعليق"
                        className="text-[var(--ink-muted)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{c.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
