import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { BookOpen, FileCheck2, PlusCircle, Video } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { StudioVideoPlayer } from '@/components/video/StudioVideoPlayer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function TrackIndexPage({
  params,
}: {
  params: Promise<{ trackId: string }>;
}) {
  const { trackId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [profileRes, tracksRes, lessonsRes, videosRes, doneRes] = await Promise.all([
    user
      ? supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from('tracks')
      .select('id, short_title, title, description, sort_order')
      .order('sort_order'),
    supabase
      .from('lessons')
      .select('id')
      .eq('track_id', trackId)
      .order('sort_order', { ascending: true }),
    supabase
      .from('track_videos')
      .select('id, track_id, lesson_id, title, video_src, duration_label, sort_order')
      .eq('track_id', trackId)
      .order('sort_order', { ascending: true }),
    user
      ? supabase
          .from('lesson_progress')
          .select('lesson_id')
          .eq('user_id', user.id)
          .eq('track_id', trackId)
      : Promise.resolve({ data: [] }),
  ]);

  const tracks = tracksRes.data || [];
  const activeTrack = tracks.find((t) => t.id === trackId);
  if (!activeTrack) {
    notFound();
  }

  const list = lessonsRes.data || [];
  if (list.length > 0) {
    const doneSet = new Set((doneRes.data || []).map((r) => r.lesson_id));
    const target = list.find((l) => !doneSet.has(l.id)) || list[0];
    redirect(`/tracks/${trackId}/${target.id}`);
  }

  const isAdmin = profileRes.data?.role === 'admin';
  const trackVideos = videosRes.data || [];

  return (
    <div className="space-y-6">
      {/* Track Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tracks.map((t) => (
            <Link
              key={t.id}
              href={`/tracks/${t.id}`}
              className={`rounded-lg border px-3.5 py-2 text-xs font-extrabold transition ${
                t.id === trackId
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent)]'
              }`}
            >
              {t.short_title}
            </Link>
          ))}
        </div>

        <Link
          href={`/quizzes/${trackId}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-subtle)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent)]"
        >
          <FileCheck2 className="h-4 w-4" />
          اختبار مسار {activeTrack.short_title}
        </Link>
      </div>

      {/* Track Overview Header */}
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
        <span className="font-mono-code mb-2 inline-block rounded-md bg-[var(--accent-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
          {activeTrack.short_title}
        </span>
        <h1 className="text-2xl font-extrabold">{activeTrack.title}</h1>
        {activeTrack.description && (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">
            {activeTrack.description}
          </p>
        )}
      </div>

      {/* If videos exist for this new track, play them immediately! */}
      {trackVideos.length > 0 && (
        <StudioVideoPlayer
          trackTitle={activeTrack.title}
          currentLessonId={`${trackId}-overview`}
          videos={trackVideos}
        />
      )}

      {/* Clean Empty State for Text Lessons */}
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-subtle)] text-[var(--accent)]">
          <BookOpen className="h-6 w-6" />
        </div>
        <h2 className="text-base font-extrabold">
          {trackVideos.length > 0
            ? 'لا توجد دروس نصّية مضافة لهذا المسار بعد'
            : 'هذا المسار جاهز لاستقبال الدروس والفيديوهات'}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[var(--ink-secondary)]">
          {trackVideos.length > 0
            ? 'يمكنك مشاهدة جميع فيديوهات المسار بالأعلى، وسيظهر المنهج المكتوب هنا فور إضافته.'
            : 'سيظهر محتوى الفيديوهات والدروس والاختبارات الخاصة بهذا المسار هنا تلقائياً فور إضافتها من لوحة الإدارة.'}
        </p>

        {isAdmin && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/admin/lessons"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
            >
              <PlusCircle className="h-4 w-4" />
              إضافة أول درس لهذا المسار
            </Link>
            <Link
              href="/admin/videos"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold hover:border-[var(--accent)]"
            >
              <Video className="h-4 w-4 text-[var(--accent)]" />
              رفع فيديو لهذا المسار
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
