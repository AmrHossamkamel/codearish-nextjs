'use client';

import React, { useEffect, useState } from 'react';
import { BookOpen, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface LessonRow {
  id: string;
  track_id: string;
  title: string;
  duration: string;
  summary: string;
  sort_order: number;
}

export default function AdminLessonsPage() {
  const [tracks, setTracks] = useState<Array<{ id: string; short_title: string }>>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [filterTrack, setFilterTrack] = useState('');

  const [trackId, setTrackId] = useState('');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('10 دقائق');
  const [summary, setSummary] = useState('');
  const [pointsText, setPointsText] = useState('');
  const [codeTitle, setCodeTitle] = useState('مثال عملي');
  const [code, setCode] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    const supabase = createClient();
    const [tr, le] = await Promise.all([
      supabase.from('tracks').select('id, short_title').order('sort_order'),
      supabase.from('lessons').select('id, track_id, title, duration, summary, sort_order').order('sort_order'),
    ]);
    if (tr.data && tr.data.length > 0) {
      setTracks(tr.data);
      const firstId = tr.data[0].id;
      setTrackId((prev) => (prev && tr.data.some((t) => t.id === prev) ? prev : firstId));
      setFilterTrack((prev) => (prev && tr.data.some((t) => t.id === prev) ? prev : firstId));
    }
    if (le.data) setLessons(le.data);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const count = lessons.filter((l) => l.track_id === trackId).length;
      const newId = `${trackId}-${Date.now().toString(36)}`;
      const points = pointsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const { error } = await supabase.from('lessons').insert({
        id: newId,
        track_id: trackId,
        title: title.trim(),
        duration: duration.trim() || '10 دقائق',
        summary: summary.trim(),
        points,
        code_title: codeTitle.trim() || 'مثال عملي',
        code,
        playground_html: trackId !== 'css' && trackId !== 'js' ? code : '',
        playground_css: trackId === 'css' ? code : '',
        playground_js: trackId === 'js' ? code : '',
        sort_order: count + 1,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success('تمت إضافة الدرس بنجاح!');
      setTitle('');
      setSummary('');
      setPointsText('');
      setCode('');
      setFilterTrack(trackId);
      loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('حذف هذا الدرس نهائياً؟')) return;
    const supabase = createClient();
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (!error) {
      toast.success('تم حذف الدرس');
      loadAll();
    }
  }

  const filtered = lessons.filter((l) => l.track_id === filterTrack);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <BookOpen className="h-4 w-4 text-[var(--accent)]" />
          إضافة درس جديد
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
          <input
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="المدة: 10 دقائق"
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>

        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان الدرس"
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />

        <textarea
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="ملخص الدرس..."
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />

        <textarea
          rows={3}
          value={pointsText}
          onChange={(e) => setPointsText(e.target.value)}
          placeholder="النقاط الأساسية (نقطة في كل سطر)..."
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />

        <input
          value={codeTitle}
          onChange={(e) => setCodeTitle(e.target.value)}
          placeholder="عنوان مثال الكود"
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />

        <textarea
          rows={4}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="<h1>مثال كود...</h1>"
          className="font-mono-code ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-xs font-extrabold text-[var(--accent-ink)]"
        >
          {saving ? 'جاري الحفظ...' : 'إضافة الدرس للمنهج'}
        </button>
      </form>

      <div className="space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">دروس المسار ({filtered.length})</h2>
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
              لا توجد دروس مضافة لهذا المسار بعد — أضف أول درس من النموذج الجانبي.
            </div>
          ) : (
            filtered.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
              >
                <div>
                  <div className="text-xs font-bold">{l.title}</div>
                  <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                    {l.duration} · {l.summary}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(l.id)}
                  className="shrink-0 rounded-lg border border-red-500/30 bg-[var(--danger-subtle)] p-2 text-[var(--danger)]"
                  aria-label="حذف الدرس"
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
