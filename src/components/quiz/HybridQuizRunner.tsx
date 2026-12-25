'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, FileEdit, RotateCcw, Send } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

export interface QuizQuestionItem {
  id: number;
  track_id: string;
  question: string;
  question_type: string;
  options: string[];
  answer_index: number;
  explanation: string;
  sort_order: number;
}

interface HybridQuizRunnerProps {
  userId: string;
  trackId: string;
  trackTitle: string;
  questions: QuizQuestionItem[];
  bestPct: number | null;
}

export function HybridQuizRunner({
  userId,
  trackId,
  trackTitle,
  questions,
  bestPct,
}: HybridQuizRunnerProps) {
  const [idx, setIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [mcqCorrect, setMcqCorrect] = useState(0);
  const [writtenText, setWrittenText] = useState('');
  const [writtenSent, setWrittenSent] = useState(false);
  const [submittingWritten, setSubmittingWritten] = useState(false);
  const [writtenSubmittedCount, setWrittenSubmittedCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [finalPct, setFinalPct] = useState<number | null>(null);

  const mcqTotal = questions.filter((q) => q.question_type !== 'written').length;
  const writtenTotal = questions.length - mcqTotal;
  const current = questions[idx];

  const isWritten = current?.question_type === 'written';

  async function finishQuiz(finalCorrect: number) {
    const pct = mcqTotal > 0 ? Math.round((finalCorrect / mcqTotal) * 100) : 100;
    setFinalPct(pct);
    setFinished(true);

    if (mcqTotal > 0 && (!bestPct || pct >= bestPct)) {
      const supabase = createClient();
      await supabase.from('quiz_results').upsert(
        {
          user_id: userId,
          track_id: trackId,
          score: finalCorrect,
          total_questions: mcqTotal,
          percentage: pct,
          completed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,track_id' }
      );
    }
  }

  function handleSelectOption(optIdx: number) {
    if (selectedOpt !== null || !current) return;
    setSelectedOpt(optIdx);
    if (optIdx === current.answer_index) {
      setMcqCorrect((c) => c + 1);
    }
  }

  async function handleSubmitWritten(e: React.FormEvent) {
    e.preventDefault();
    if (!current || writtenText.trim().length < 5) {
      toast.error('اكتب إجابة واضحة (5 أحرف على الأقل) قبل الإرسال للمشرف.');
      return;
    }
    setSubmittingWritten(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('written_submissions').insert({
        user_id: userId,
        track_id: trackId,
        question_id: current.id,
        question_text: current.question,
        student_answer: writtenText.trim(),
      });
      if (error) {
        toast.error('تعذّر إرسال الإجابة للمشرف');
        return;
      }
      setWrittenSent(true);
      setWrittenSubmittedCount((c) => c + 1);
      toast.success('تم إرسال إجابتك لطابور مراجعة المشرف — سيصلك الرد في صندوق الوارد!');
    } finally {
      setSubmittingWritten(false);
    }
  }

  function nextQuestion() {
    if (idx + 1 >= questions.length) {
      finishQuiz(mcqCorrect);
    } else {
      setIdx((i) => i + 1);
      setSelectedOpt(null);
      setWrittenText('');
      setWrittenSent(false);
    }
  }

  // Keyboard shortcuts 1-4 & Enter for MCQ
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || !current || isWritten) return;
      if (selectedOpt === null && ['1', '2', '3', '4'].includes(e.key)) {
        const n = Number(e.key) - 1;
        if (n < (current.options || []).length) handleSelectOption(n);
      } else if (selectedOpt !== null && e.key === 'Enter') {
        nextQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center">
        <p className="text-sm font-bold">لا توجد أسئلة في هذا المسار بعد.</p>
      </div>
    );
  }

  if (finished) {
    const pct = finalPct ?? 0;
    const passed = pct >= 60;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 ${
            passed
              ? 'border-emerald-500 bg-[var(--success-subtle)] text-[var(--success)]'
              : 'border-amber-500 bg-[var(--accent-subtle)] text-[var(--accent)]'
          }`}
        >
          <Award className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold">
          {passed ? 'أحسنت! اجتزت اختبار المسار بنجاح' : 'حاول مجدداً لرفع درجتك'}
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          مسار {trackTitle} — نتيجة الأسئلة التلقائية: <strong>{mcqCorrect} / {mcqTotal}</strong> ({pct}%)
        </p>
        {writtenSubmittedCount > 0 && (
          <div className="mt-3 rounded-lg border border-sky-500/30 bg-[var(--info-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--info)]">
            تم إرسال {writtenSubmittedCount} إجابة تطبيقية لمراجعة المشرف — ستصلك الدرجة والتعقيب فورياً في{' '}
            <Link href="/inbox" className="underline">
              صندوق الوارد (Inbox)
            </Link>
            !
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {passed && (
            <Link
              href={`/certificates/${trackId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-extrabold text-[var(--accent-ink)]"
            >
              <Award className="h-4 w-4" />
              عرض وطباعة الشهادة (QR)
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setIdx(0);
              setSelectedOpt(null);
              setMcqCorrect(0);
              setWrittenText('');
              setWrittenSent(false);
              setWrittenSubmittedCount(0);
              setFinished(false);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-bold hover:border-[var(--accent)]"
          >
            <RotateCcw className="h-4 w-4" />
            إعادة الاختبار
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-[var(--ink-secondary)]">
          السؤال {idx + 1} من {questions.length}{' '}
          <span className="text-[var(--ink-muted)]">
            ({mcqTotal} اختيار تلقائي + {writtenTotal} مراجعة مشرف)
          </span>
        </span>
        <span
          className={`rounded-md px-2.5 py-1 font-bold ${
            isWritten
              ? 'bg-[var(--info-subtle)] text-[var(--info)]'
              : 'bg-[var(--accent-subtle)] text-[var(--accent)]'
          }`}
        >
          {isWritten ? 'سؤال تطبيقي · مراجعة المشرف' : 'اختيار من متعدد · تصحيح تلقائي'}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all"
          style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-5 text-lg font-extrabold leading-relaxed">{current.question}</h2>

        {isWritten ? (
          <form onSubmit={handleSubmitWritten} className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <FileEdit className="h-4 w-4 text-[var(--accent)]" />
              <span>اكتب إجابتك أو الكود المطلوب بالتفصيل — سيراجعها المشرف ويرسل تعقيبه لصندوق واردك:</span>
            </div>
            <textarea
              value={writtenText}
              onChange={(e) => setWrittenText(e.target.value)}
              disabled={writtenSent}
              rows={6}
              placeholder="اكتب إجابتك أو الكود هنا..."
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed focus:border-[var(--accent)] focus:outline-none disabled:opacity-70"
            />
            {writtenSent ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-[var(--success-subtle)] px-4 py-3 text-xs font-bold text-[var(--success)]">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  تم إرسال إجابتك للمشرف بنجاح!
                </span>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="rounded-lg bg-[var(--accent)] px-4 py-1.5 font-extrabold text-[var(--accent-ink)]"
                >
                  {idx + 1 >= questions.length ? 'عرض النتيجة النهائية' : 'السؤال التالي ←'}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="submit"
                  disabled={submittingWritten}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-extrabold text-[var(--accent-ink)] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submittingWritten ? 'جاري الإرسال...' : 'إرسال الإجابة لمراجعة المشرف'}
                </button>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  تخطي السؤال ←
                </button>
              </div>
            )}
          </form>
        ) : (
          <div className="space-y-2.5">
            {(current.options || []).map((opt, oIdx) => {
              const answered = selectedOpt !== null;
              const isCorrect = oIdx === current.answer_index;
              const isPicked = oIdx === selectedOpt;
              let cls =
                'border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]';
              if (answered && isCorrect) {
                cls = 'border-emerald-500 bg-[var(--success-subtle)] text-[var(--success)]';
              } else if (answered && isPicked && !isCorrect) {
                cls = 'border-red-500 bg-[var(--danger-subtle)] text-[var(--danger)]';
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(oIdx)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-right text-sm font-semibold transition ${cls}`}
                >
                  <span className="font-mono-code flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-current/30 text-xs font-extrabold">
                    {oIdx + 1}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}

            {selectedOpt !== null && (
              <div className="mt-4 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  <strong className="text-[var(--accent)]">التفسير: </strong>
                  {current.explanation}
                </p>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="rounded-lg bg-[var(--accent)] px-5 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
                >
                  {idx + 1 >= questions.length ? 'إنهاء الاختبار وعرض النتيجة' : 'السؤال التالي (Enter) ←'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
