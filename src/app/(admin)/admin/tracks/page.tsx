'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
  const [tracks, setTracks] = useState<TrackRow[]>([]);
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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cleanId = id.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9_-]{0,31}$/.test(cleanId)) {
      toast.error('معرّف المسار يجب أن يكون بالإنجليزية الصغيرة فقط (مثال: python أو sql).');
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('tracks').upsert({
        id: cleanId,
        short_title: shortTitle.trim(),
        title: title.trim(),
        description: description.trim(),
        sort_order: tracks.length + 1,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success(`تم حفظ المسار ${shortTitle} بنجاح!`);
      setId('');
      setShortTitle('');
      setTitle('');
      setDescription('');
      loadTracks();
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
      toast.success('تم حذف المسار');
      loadTracks();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <Plus className="h-4 w-4 text-[var(--accent)]" />
          إضافة أو تعديل مسار تعليمي
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              معرّف المسار (Slug)
            </label>
            <input
              required
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="python"
              className="font-mono-code ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              الاسم المختصر
            </label>
            <input
              required
              value={shortTitle}
              onChange={(e) => setShortTitle(e.target.value)}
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
          {saving ? 'جاري الحفظ...' : 'حفظ المسار'}
        </button>
      </form>

      <div className="space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
        <h2 className="text-base font-extrabold">المسارات الحالية ({tracks.length})</h2>
        {tracks.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-code rounded bg-[var(--accent-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                  {t.short_title}
                </span>
                <span className="text-sm font-bold">{t.title}</span>
              </div>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">{t.description}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(t.id)}
              aria-label={`حذف ${t.short_title}`}
              className="rounded-lg border border-red-500/30 bg-[var(--danger-subtle)] p-2 text-[var(--danger)]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
