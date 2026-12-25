'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCheck, CheckCircle2, Clock, Inbox, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

export interface InboxMessageRow {
  id: number;
  subject: string;
  body: string;
  sender_name: string;
  status_tag: string;
  is_read: boolean;
  created_at: string;
}

export interface SubmissionTrackerRow {
  id: number;
  track_id: string;
  question_text: string;
  student_answer: string;
  status: string;
  admin_score: number | null;
  admin_feedback: string;
  created_at: string;
}

interface RealtimeInboxClientProps {
  userId: string;
  initialMessages: InboxMessageRow[];
  initialSubmissions: SubmissionTrackerRow[];
}

export function RealtimeInboxClient({
  userId,
  initialMessages,
  initialSubmissions,
}: RealtimeInboxClientProps) {
  const [messages, setMessages] = useState<InboxMessageRow[]>(initialMessages);
  const [submissions, setSubmissions] = useState<SubmissionTrackerRow[]>(initialSubmissions);

  // Sync unread count with topbar
  useEffect(() => {
    const unread = messages.filter((m) => !m.is_read).length;
    window.dispatchEvent(new CustomEvent('codearish:inbox-updated', { detail: { unread } }));
  }, [messages]);

  // Realtime live updates for inbox & submission status!
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`inbox-page-${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'student_inbox', filter: `user_id=eq.${userId}` },
        (payload) => {
          const row = payload.new as InboxMessageRow;
          setMessages((prev) => [row, ...prev.filter((m) => m.id !== row.id)]);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'written_submissions', filter: `user_id=eq.${userId}` },
        (payload) => {
          const row = payload.new as SubmissionTrackerRow;
          setSubmissions((prev) => prev.map((s) => (s.id === row.id ? row : s)));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  async function markOneRead(id: number) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, is_read: true } : m)));
    const supabase = createClient();
    await supabase.from('student_inbox').update({ is_read: true }).eq('id', id).eq('user_id', userId);
  }

  async function markAllRead() {
    setMessages((prev) => prev.map((m) => ({ ...m, is_read: true })));
    const supabase = createClient();
    await supabase
      .from('student_inbox')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    toast.success('تم تحديد جميع الرسائل كمقروءة');
  }

  const unreadCount = messages.filter((m) => !m.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Inbox className="h-6 w-6 text-[var(--accent)]" />
            صندوق الوارد الفوري
          </h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            {unreadCount > 0
              ? `لديك ${unreadCount} رسالة غير مقروءة من المشرف — تصل الردود هنا لحظياً بدون تحديث الصفحة.`
              : 'كل رسائلك مقروءة — تصلك تعقيبات المشرف هنا فورياً بمجرد مراجعتها.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold hover:border-[var(--accent)]"
          >
            <CheckCheck className="h-4 w-4 text-[var(--accent)]" />
            تحديد الكل كمقروء
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Messages Feed */}
        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-sm font-extrabold text-[var(--ink-secondary)]">
            رسائل وردود المشرف ({messages.length})
          </h2>
          {messages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
              لا توجد رسائل في صندوق الوارد بعد.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-5 transition ${
                  !msg.is_read
                    ? 'border-[var(--accent)] bg-[var(--bg-surface)] shadow-md'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/80'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-extrabold ${
                        msg.status_tag === 'approved'
                          ? 'bg-[var(--success-subtle)] text-[var(--success)]'
                          : msg.status_tag === 'needs_revision'
                          ? 'bg-[var(--danger-subtle)] text-[var(--danger)]'
                          : 'bg-[var(--info-subtle)] text-[var(--info)]'
                      }`}
                    >
                      {msg.status_tag === 'approved'
                        ? 'مقبول وممتاز ✓'
                        : msg.status_tag === 'needs_revision'
                        ? 'مطلوب مراجعة وتعديل'
                        : 'تعقيب المشرف'}
                    </span>
                    {!msg.is_read && (
                      <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--accent-ink)]">
                        جديد
                      </span>
                    )}
                    <span suppressHydrationWarning className="text-[11px] text-[var(--ink-muted)]">
                      {msg.sender_name} ·{' '}
                      {new Date(msg.created_at).toLocaleString('ar-EG', {
                        timeZone: 'Africa/Cairo',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>

                  {!msg.is_read && (
                    <button
                      type="button"
                      onClick={() => markOneRead(msg.id)}
                      className="rounded-lg border border-[var(--border-strong)] px-3 py-1 text-xs font-bold hover:border-[var(--accent)]"
                    >
                      تحديد كمقروء
                    </button>
                  )}
                </div>

                <h3 className="mb-2 text-base font-extrabold">{msg.subject}</h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {msg.body}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Written Submissions Status Tracker */}
        <div className="space-y-3 lg:col-span-5">
          <h2 className="text-sm font-extrabold text-[var(--ink-secondary)]">
            حالة إجاباتي المرسلة للمراجعة ({submissions.length})
          </h2>
          {submissions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--ink-muted)]">
              لم ترسل إجابات تطبيقية بعد — ستجد سؤالاً تطبيقياً لمراجعة المشرف في اختبارات كل مسار.
            </div>
          ) : (
            submissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono-code rounded bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-bold uppercase text-[var(--accent)]">
                    {sub.track_id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      sub.status === 'approved'
                        ? 'bg-[var(--success-subtle)] text-[var(--success)]'
                        : sub.status === 'needs_revision'
                        ? 'bg-[var(--danger-subtle)] text-[var(--danger)]'
                        : 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                    }`}
                  >
                    {sub.status === 'approved' ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> مقبول ({sub.admin_score ?? 100}%)
                      </>
                    ) : sub.status === 'needs_revision' ? (
                      <>
                        <AlertCircle className="h-3 w-3" /> مطلوب مراجعة ({sub.admin_score ?? 0}%)
                      </>
                    ) : (
                      <>
                        <Clock className="h-3 w-3" /> قيد مراجعة المشرف
                      </>
                    )}
                  </span>
                </div>
                <p className="mb-2 text-xs font-bold">{sub.question_text}</p>
                <p className="mb-2 line-clamp-2 rounded-md bg-[var(--bg-canvas)] p-2 text-xs text-[var(--ink-muted)]">
                  إجابتك: {sub.student_answer}
                </p>
                {sub.admin_feedback && (
                  <div className="rounded-md border-r-2 border-[var(--accent)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--ink-primary)]">
                    <strong>رد المشرف:</strong> {sub.admin_feedback}
                  </div>
                )}
                {sub.status === 'approved' && (sub.admin_score ?? 0) >= 60 && (
                  <Link
                    href={`/certificates/${sub.track_id}`}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-[var(--success-subtle)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--success)]"
                  >
                    <Award className="h-3.5 w-3.5" />
                    عرض شهادة المسار المعتمدة
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
