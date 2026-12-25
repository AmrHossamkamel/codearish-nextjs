'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface TrackRow {
  id: string;
  short_title: string;
  title: string;
  description: string;
  sort_order: number;
}

export default function AdminTracksPage() {
  const router = useRouter();
  const [tracks, setTracks] = useState<TrackRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [id, setId] = useState('');
  const [shortTitle, setShortTitle] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadTracks() {
    const supabase = createClient();
    const { data } = await supabase
      .from('tracks')
      .select('id, short_title, title, description, sort_order')
      .order('sort_order');
    if (data) setTracks(data);
  }

  useEffect(() => {
    loadTracks();
  }, []);

  function startEdit(t: TrackRow) {
    setEditingId(t.id);
    setId(t.id);
    setShortTitle(t.short_title);
    setTitle(t.title);
    setDescription(t.description || '');
  }

  function resetForm() {
    setEditingId(null);
    setId('');
    setShortTitle('');
    setTitle('');
    setDescription('');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const rawSlug = id.trim() || shortTitle.trim();
    const cleanId = rawSlug
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!/^[a-z0-9][a-z0-9_-]{0,31}$/.test(cleanId)) {
      toast.error('معرّف المسار يجب أن يكون بالإنجليزية الصغيرة فقط (مثال: python أو react أو sql).');
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const existing = tracks.find((t) => t.id === cleanId);
      const nextSortOrder =
        existing?.sort_order ?? (tracks.reduce((m, t) => Math.max(m, t.sort_order), 0) + 1);

      const { error } = await supabase.from('tracks').upsert({
        id: cleanId,
        short_title: shortTitle.trim(),
        title: title.trim(),
        description: description.trim(),
        sort_order: nextSortOrder,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success(
        editingId
          ? `تم تحديث المسار «${shortTitle}» — سيظهر فوراً في الصفحة الرئيسية ولوحة الطلاب!`
          : `تمت إضافة المسار «${shortTitle}» بنجاح — ظهر الآن تلقائياً في الصفحة الرئيسية ولوحة الطلاب!`
      );
      resetForm();
      await loadTracks();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(trackId: string) {
    if (!window.confirm(`حذف المسار ${trackId} وكل دروسه وفيديوهاته؟`)) return;
    const supabase = createClient();
    const { error } = await supabase.from('tracks').delete().eq('id', trackId);
    if (error) toast.error(error.message);
    else {
      toast.success('تم حذف المسار وتحديث المنصة');
      if (editingId === trackId) resetForm();
      await loadTracks();
      router.refresh();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            <Plus className="h-4 w-4 text-[var(--accent)]" />
            {editingId ? `تعديل المسار (${editingId})` : 'إضافة مسار / تصنيف جديد'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2 py-1 text-[11px] font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-3 w-3" />
              إلغاء
            </button>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
          أي مسار تضيفه هنا يظهر تلقائياً في الصفحة الرئيسية، استمارة التسجيل، لوحة الطالب، البحث السريع، والاختبارات.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              معرّف المسار (Slug)
            </label>
            <input
              required
              disabled={Boolean(editingId)}
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="python"
              className="font-mono-code ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              الاسم المختصر
            </label>
            <input
              required
              value={shortTitle}
              onChange={(e) => {
                setShortTitle(e.target.value);
                if (!editingId && !id) {
                  const auto = e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '');
                  if (auto) setId(auto);
                }
              }}
              placeholder="Python"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            عنوان المسار الكامل
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="أساسيات برمجة Python للويب والذكاء الاصطناعي"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            وصف المسار
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="وصف مختصر لما سيتعلمه الطالب..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-xs font-extrabold text-[var(--accent-ink)]"
        >
          {saving ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إضافة المسار ونشره فوراً'}
        </button>
      </form>

      <div className="space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">المسارات الحالية ({tracks.length})</h2>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
          >
            معاينة الصفحة الرئيسية
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        {tracks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-6 text-center text-xs text-[var(--ink-muted)]">
            لا توجد مسارات حالياً — أضف أول مسار من النموذج الجانبي.
          </div>
        ) : (
          tracks.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code rounded bg-[var(--accent-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                    {t.short_title}
                  </span>
                  <span className="text-sm font-bold">{t.title}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">{t.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Link
                  href={`/tracks/${t.id}`}
                  title="فتح صفحة المسار"
                  className="rounded-lg border border-[var(--border-strong)] p-2 text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => startEdit(t)}
                  aria-label={`تعديل ${t.short_title}`}
                  className="rounded-lg border border-[var(--border-strong)] p-2 text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  aria-label={`حذف ${t.short_title}`}
                  className="rounded-lg border border-red-500/30 bg-[var(--danger-subtle)] p-2 text-[var(--danger)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
