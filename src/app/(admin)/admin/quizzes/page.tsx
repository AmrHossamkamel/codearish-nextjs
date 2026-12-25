'use client';

import React, { useEffect, useState } from 'react';
import { FileCheck2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface QuizRow {
  id: number;
  track_id: string;
  question: string;
  question_type: string;
  sort_order: number;
}

export default function AdminQuizzesPage() {
  const [tracks, setTracks] = useState<Array<{ id: string; short_title: string }>>([]);
  const [questions, setQuestions] = useState<QuizRow[]>([]);
  const [filterTrack, setFilterTrack] = useState('');

  const [trackId, setTrackId] = useState('');
  const [questionType, setQuestionType] = useState<'mcq' | 'written'>('mcq');
  const [question, setQuestion] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [opt4, setOpt4] = useState('');
  const [answerIdx, setAnswerIdx] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    const supabase = createClient();
    const [tr, qz] = await Promise.all([
      supabase.from('tracks').select('id, short_title').order('sort_order'),
      supabase.from('quiz_questions').select('id, track_id, question, question_type, sort_order').order('sort_order'),
    ]);
    if (tr.data && tr.data.length > 0) {
      setTracks(tr.data);
      const firstId = tr.data[0].id;
      setTrackId((prev) => (prev && tr.data.some((t) => t.id === prev) ? prev : firstId));
      setFilterTrack((prev) => (prev && tr.data.some((t) => t.id === prev) ? prev : firstId));
    }
    if (qz.data) setQuestions(qz.data);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const count = questions.filter((q) => q.track_id === trackId).length;
      const options = questionType === 'mcq' ? [opt1, opt2, opt3, opt4].map((o) => o.trim()) : [];
      const { error } = await supabase.from('quiz_questions').insert({
        track_id: trackId,
        question: question.trim(),
        question_type: questionType,
        options,
        answer_index: questionType === 'mcq' ? answerIdx : 0,
        explanation: explanation.trim(),
        sort_order: count + 1,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success('تمت إضافة السؤال إلى بنك الأسئلة بنجاح!');
      setQuestion('');
      setOpt1('');
      setOpt2('');
      setOpt3('');
      setOpt4('');
      setExplanation('');
      setFilterTrack(trackId);
      loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('حذف هذا السؤال؟')) return;
    const supabase = createClient();
    const { error } = await supabase.from('quiz_questions').delete().eq('id', id);
    if (!error) {
      toast.success('تم حذف السؤال');
      loadAll();
    }
  }

  const filtered = questions.filter((q) => q.track_id === filterTrack);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <FileCheck2 className="h-4 w-4 text-[var(--accent)]" />
          إضافة سؤال جديد (بلا حد أقصى)
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <select
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          >
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.short_title}
              </option>
            ))}
          </select>

          <select
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value as 'mcq' | 'written')}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-bold"
          >
            <option value="mcq">اختيار من متعدد (MCQ تلقائي)</option>
            <option value="written">سؤال تطبيقي/مقالي (مراجعة المشرف)</option>
          </select>
        </div>

        <textarea
          required
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="نص السؤال..."
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />

        {questionType === 'mcq' && (
          <div className="space-y-2.5">
            <input
              required
              value={opt1}
              onChange={(e) => setOpt1(e.target.value)}
              placeholder="الاختيار 1"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <input
              required
              value={opt2}
              onChange={(e) => setOpt2(e.target.value)}
              placeholder="الاختيار 2"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <input
              required
              value={opt3}
              onChange={(e) => setOpt3(e.target.value)}
              placeholder="الاختيار 3"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <input
              required
              value={opt4}
              onChange={(e) => setOpt4(e.target.value)}
              placeholder="الاختيار 4"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <select
              value={answerIdx}
              onChange={(e) => setAnswerIdx(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            >
              <option value={0}>الإجابة الصحيحة: الاختيار 1</option>
              <option value={1}>الإجابة الصحيحة: الاختيار 2</option>
              <option value={2}>الإجابة الصحيحة: الاختيار 3</option>
              <option value={3}>الإجابة الصحيحة: الاختيار 4</option>
            </select>
          </div>
        )}

        <textarea
          rows={2}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="التفسير أو إرشاد الإجابة..."
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-xs font-extrabold text-[var(--accent-ink)]"
        >
          {saving ? 'جاري الحفظ...' : 'إضافة السؤال'}
        </button>
      </form>

      <div className="space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">أسئلة المسار ({filtered.length})</h2>
          <select
            value={filterTrack}
            onChange={(e) => setFilterTrack(e.target.value)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold"
          >
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.short_title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-6 text-center text-xs text-[var(--ink-muted)]">
              لا توجد أسئلة مضافة لهذا المسار بعد — أضف أول سؤال من النموذج الجانبي.
            </div>
          ) : (
            filtered.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
              >
                <div>
                  <span
                    className={`mb-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                      q.question_type === 'written'
                        ? 'bg-[var(--info-subtle)] text-[var(--info)]'
                        : 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                    }`}
                  >
                    {q.question_type === 'written' ? 'مقالي · مراجعة مشرف' : 'MCQ تلقائي'}
                  </span>
                  <div className="text-xs font-bold">{q.question}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(q.id)}
                  className="shrink-0 rounded-lg border border-red-500/30 bg-[var(--danger-subtle)] p-2 text-[var(--danger)]"
                  aria-label="حذف السؤال"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
