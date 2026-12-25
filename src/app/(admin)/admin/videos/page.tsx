'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, UploadCloud, Video, X } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface VideoRow {
  id: number;
  track_id: string;
  lesson_id: string | null;
  title: string;
  video_src: string;
  duration_label: string;
  sort_order: number;
}

export default function AdminVideosPage() {
  const router = useRouter();
  const [tracks, setTracks] = useState<Array<{ id: string; short_title: string }>>([]);
  const [lessons, setLessons] = useState<Array<{ id: string; track_id: string; title: string }>>([]);
  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [filterTrack, setFilterTrack] = useState('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [trackId, setTrackId] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [title, setTitle] = useState('');
  const [videoSrc, setVideoSrc] = useState('');
  const [durationLabel, setDurationLabel] = useState('3:00');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    const supabase = createClient();
    const [tr, le, vi] = await Promise.all([
      supabase.from('tracks').select('id, short_title').order('sort_order'),
      supabase.from('lessons').select('id, track_id, title').order('sort_order'),
      supabase.from('track_videos').select('*').order('sort_order'),
    ]);
    if (tr.data && tr.data.length > 0) {
      setTracks(tr.data);
      const firstId = tr.data[0].id;
      setTrackId((prev) => (prev && tr.data.some((t) => t.id === prev) ? prev : firstId));
      setFilterTrack((prev) => (prev && tr.data.some((t) => t.id === prev) ? prev : firstId));
    }
    if (le.data) setLessons(le.data);
    if (vi.data) setVideos(vi.data);
  }

  useEffect(() => {
    loadAll();
  }, []);

  function startEdit(v: VideoRow) {
    setEditingId(v.id);
    setTrackId(v.track_id);
    setLessonId(v.lesson_id || '');
    setTitle(v.title);
    setVideoSrc(v.video_src);
    setDurationLabel(v.duration_label || '3:00');
  }

  function resetForm() {
    setEditingId(null);
    setLessonId('');
    setTitle('');
    setVideoSrc('');
    setDurationLabel('3:00');
  }

  async function handleFileUpload(file: File | null) {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast.error('الحد الأقصى لحجم الفيديو المرفوع مباشرة هو 50 ميجابايت.');
      return;
    }
    setUploading(true);
    try {
      const supabase = createClient();
      const ext = (file.name.split('.').pop() || 'mp4').toLowerCase();
      const path = `${trackId || 'general'}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await supabase.storage
        .from('course-videos')
        .upload(path, file, { contentType: file.type || 'video/mp4', upsert: true });
      if (error) {
        toast.error(`تعذّر رفع الفيديو: ${error.message}`);
        return;
      }
      const { data: pub } = supabase.storage.from('course-videos').getPublicUrl(path);
      setVideoSrc(pub.publicUrl);
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
      toast.success('تم رفع الفيديو بنجاح! اضغط «حفظ» الآن.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !videoSrc.trim() || !trackId) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        track_id: trackId,
        lesson_id: lessonId || null,
        title: title.trim(),
        video_src: videoSrc.trim(),
        duration_label: durationLabel.trim() || '3:00',
      };

      if (editingId !== null) {
        const { error } = await supabase.from('track_videos').update(payload).eq('id', editingId);
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success('تم تحديث بيانات الفيديو بنجاح!');
      } else {
        const countInTrack = videos.filter((v) => v.track_id === trackId).length;
        const { error } = await supabase.from('track_videos').insert({
          ...payload,
          sort_order: countInTrack + 1,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success('تمت إضافة الفيديو إلى قائمة المسار بنجاح!');
      }

      setFilterTrack(trackId);
      resetForm();
      await loadAll();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('حذف هذا الفيديو من قائمة المسار؟')) return;
    const supabase = createClient();
    const { error } = await supabase.from('track_videos').delete().eq('id', id);
    if (!error) {
      toast.success('تم حذف الفيديو');
      if (editingId === id) resetForm();
      await loadAll();
      router.refresh();
    }
  }

  const filtered = videos.filter((v) => v.track_id === filterTrack);
  const trackLessons = lessons.filter((l) => l.track_id === trackId);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            <Video className="h-4 w-4 text-[var(--accent)]" />
            {editingId !== null ? 'تعديل فيديو حالي' : 'إضافة فيديو جديد (بلا حد أقصى)'}
          </h2>
          {editingId !== null && (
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">المسار</label>
            <select
              value={trackId}
              onChange={(e) => {
                setTrackId(e.target.value);
                setLessonId('');
              }}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            >
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.short_title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">المدة</label>
            <input
              value={durationLabel}
              onChange={(e) => setDurationLabel(e.target.value)}
              placeholder="3:20"
              className="font-mono-code ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            ربط بدرس محدد (اختياري)
          </label>
          <select
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          >
            <option value="">عام لكل دروس المسار</option>
            {trackLessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">عنوان الفيديو</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: 7. بناء مشروع عملي متكامل"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 text-center transition hover:border-[var(--accent)]">
          <UploadCloud className="h-6 w-6 text-[var(--accent)]" />
          <span className="text-xs font-bold">
            {uploading ? 'جاري رفع الفيديو إلى الخادم السحابي...' : 'اضغط لرفع فيديو MP4/WebM من جهازك (حتى 50MB)'}
          </span>
          <input
            type="file"
            accept="video/mp4,video/webm,video/ogg"
            disabled={uploading}
            onChange={(e) => handleFileUpload(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            رابط الفيديو (يُملأ تلقائياً بعد الرفع أو أدخله يدوياً)
          </label>
          <input
            required
            value={videoSrc}
            onChange={(e) => setVideoSrc(e.target.value)}
            placeholder="assets/videos/lesson.mp4 أو https://..."
            className="font-mono-code ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-xs font-extrabold text-[var(--accent-ink)] disabled:opacity-60"
        >
          {saving ? 'جاري الحفظ...' : editingId !== null ? 'حفظ تعديلات الفيديو' : 'حفظ الفيديو في قائمة المسار'}
        </button>
      </form>

      <div className="space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">فيديوهات المسار ({filtered.length})</h2>
          <select
            value={filterTrack}
            onChange={(e) => setFilterTrack(e.target.value)}
            aria-label="فلترة الفيديوهات"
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
              لا توجد فيديوهات مضافة لهذا المسار بعد — ارفع أو أضف أول فيديو من النموذج الجانبي.
            </div>
          ) : (
            filtered.map((v) => (
              <div
                key={v.id}
                className={`flex items-center justify-between gap-3 rounded-lg border bg-[var(--bg-canvas)] p-3 ${
                  editingId === v.id
                    ? 'border-[var(--accent)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold">{v.title}</div>
                  <div className="font-mono-code mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                    {v.duration_label} · {v.video_src}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(v)}
                    className="rounded-lg border border-[var(--border-strong)] p-2 text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    aria-label={`تعديل ${v.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
                    className="rounded-lg border border-red-500/30 bg-[var(--danger-subtle)] p-2 text-[var(--danger)]"
                    aria-label="حذف الفيديو"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
