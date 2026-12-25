'use client';

import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface WrittenSubmissionRow {
  id: number;
  user_id: string;
  student_name: string;
  track_id: string;
  question_text: string;
  student_answer: string;
  status: string;
  admin_score: number | null;
  admin_feedback: string;
  created_at: string;
}

export default function AdminReviewsPage() {
  const [rows, setRows] = useState<WrittenSubmissionRow[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'needs_revision'>('all');
  const [drafts, setDrafts] = useState<
    Record<number, { status: string; score: number; feedback: string }>
  >({});
  const [sendingId, setSendingId] = useState<number | null>(null);

  async function loadSubmissions() {
    const supabase = createClient();
    const { data } = await supabase
      .from('written_submissions')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) {
      setRows(data);
      const nextDrafts: Record<number, { status: string; score: number; feedback: string }> = {};
      data.forEach((r) => {
        nextDrafts[r.id] = {
          status: r.status === 'pending' ? 'approved' : r.status,
          score: r.admin_score ?? 95,
          feedback: r.admin_feedback || '',
        };
      });
      setDrafts(nextDrafts);
    }
  }

  useEffect(() => {
    loadSubmissions();
  }, []);

  async function sendReview(sub: WrittenSubmissionRow) {
    const d = drafts[sub.id];
    if (!d || !d.feedback.trim()) {
      toast.error('اكتب تعقيباً واضحاً للطالب قبل الإرسال لصندوق الوارد.');
      return;
    }
    setSendingId(sub.id);
    try {
      const supabase = createClient();
      const { data: uData } = await supabase.auth.getUser();
      const adminId = uData.user?.id || null;
      const { data: prof } = adminId
        ? await supabase.from('profiles').select('full_name').eq('id', adminId).maybeSingle()
        : { data: null };
      const senderName = prof?.full_name || 'مشرف أكاديمية كود عريش';

      const { error: updErr } = await supabase
        .from('written_submissions')
        .update({
          status: d.status,
          admin_score: d.score,
          admin_feedback: d.feedback.trim(),
          reviewed_by: adminId,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', sub.id);

      if (updErr) {
        toast.error(updErr.message);
        return;
      }

      const subject =
        d.status === 'approved'
          ? `تم قبول إجابتك ✓ — مسار ${sub.track_id.toUpperCase()}`
          : `ملاحظات مراجعة على إجابتك — مسار ${sub.track_id.toUpperCase()}`;

      const body = `السؤال: ${sub.question_text}\n\nتعقيب المشرف:\n${d.feedback.trim()}\n\nالدرجة الممنوحة: ${d.score}%`;

      const { error: msgErr } = await supabase.from('student_inbox').insert({
        user_id: sub.user_id,
        submission_id: sub.id,
        sender_name: senderName,
        subject,
        body,
        status_tag: d.status,
        is_read: false,
      });

      if (msgErr) {
        toast.error(msgErr.message);
        return;
      }

      toast.success(`تم إرسال التقييم والرد لصندوق وارد ${sub.student_name} فورياً ✓`);
      loadSubmissions();
    } finally {
      setSendingId(null);
    }
  }

  const filtered = filter === 'all' ? rows : rows.filter((r) => r.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-extrabold">
          مراجعة إجابات الطلاب التطبيقية وإرسال التعقيب ({filtered.length})
        </h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold"
        >
          <option value="all">جميع الإجابات</option>
          <option value="pending">قيد المراجعة فقط</option>
          <option value="approved">المقبولة</option>
          <option value="needs_revision">المطلوب تعديلها</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
          لا توجد إجابات مطابقة لهذا الفلتر حالياً.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => {
            const d = drafts[sub.id] || { status: 'approved', score: 95, feedback: '' };
            return (
              <div
                key={sub.id}
                className="space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm">{sub.student_name}</strong>
                    <span className="font-mono-code rounded bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-bold uppercase text-[var(--accent)]">
                      {sub.track_id}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                        sub.status === 'approved'
                          ? 'bg-[var(--success-subtle)] text-[var(--success)]'
                          : sub.status === 'needs_revision'
                          ? 'bg-[var(--danger-subtle)] text-[var(--danger)]'
                          : 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                      }`}
                    >
                      {sub.status === 'approved'
                        ? 'تمت الموافقة'
                        : sub.status === 'needs_revision'
                        ? 'مطلوب تعديل'
                        : 'قيد المراجعة'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    {new Date(sub.created_at).toLocaleString('ar-EG')}
                  </span>
                </div>

                <div className="text-xs font-bold">السؤال: {sub.question_text}</div>
                <div className="whitespace-pre-wrap rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {sub.student_answer}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={d.status}
                    onChange={(e) =>
                      setDrafts((p) => ({ ...p, [sub.id]: { ...d, status: e.target.value } }))
                    }
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-bold"
                  >
                    <option value="approved">مقبول وممتاز (Approved)</option>
                    <option value="needs_revision">مطلوب مراجعة وتعديل (Needs Revision)</option>
                  </select>

                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={d.score}
                    onChange={(e) =>
                      setDrafts((p) => ({ ...p, [sub.id]: { ...d, score: Number(e.target.value) } }))
                    }
                    placeholder="الدرجة (0-100)"
                    className="tnum rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-bold"
                  />
                </div>

                <textarea
                  rows={2}
                  value={d.feedback}
                  onChange={(e) =>
                    setDrafts((p) => ({ ...p, [sub.id]: { ...d, feedback: e.target.value } }))
                  }
                  placeholder="اكتب تعقيبك أو ملاحظاتك للطالب — سيصل فوراً لصندوق الوارد (Realtime Inbox)..."
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-xs"
                />

                <button
                  type="button"
                  disabled={sendingId === sub.id}
                  onClick={() => sendReview(sub)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] py-2.5 text-xs font-extrabold text-[var(--accent-ink)] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingId === sub.id ? 'جاري الإرسال...' : 'إرسال الرد لصندوق وارد الطالب'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
