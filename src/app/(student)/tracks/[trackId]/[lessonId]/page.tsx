import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, FileCheck2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import {
  LessonInteractivePanel,
  type ChallengeTestSpec,
  type CodingChallengeRow,
} from '@/components/lessons/LessonInteractivePanel';

export const dynamic = 'force-dynamic';

export default async function LessonReaderPage({
  params,
}: {
  params: Promise<{ trackId: string; lessonId: string }>;
}) {
  const { trackId, lessonId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [
    profileRes,
    tracksRes,
    lessonsRes,
    videosRes,
    progressRes,
    challengeRes,
    noteRes,
    commentsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle(),
    supabase.from('tracks').select('id, short_title, title, sort_order').order('sort_order'),
    supabase.from('lessons').select('*').eq('track_id', trackId).order('sort_order'),
    supabase.from('track_videos').select('*').eq('track_id', trackId).order('sort_order'),
    supabase.from('lesson_progress').select('lesson_id').eq('user_id', user.id).eq('track_id', trackId),
    supabase.from('coding_challenges').select('*').eq('lesson_id', lessonId).maybeSingle(),
    supabase
      .from('lesson_notes')
      .select('content')
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId)
      .maybeSingle(),
    supabase
      .from('lesson_comments')
      .select('id, user_id, author_name, author_role, body, created_at')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: false }),
  ]);

  const tracks = tracksRes.data || [];
  const activeTrack = tracks.find((t) => t.id === trackId);
  const trackLessons = lessonsRes.data || [];
  const activeIdx = trackLessons.findIndex((l) => l.id === lessonId);
  const lesson = activeIdx >= 0 ? trackLessons[activeIdx] : null;

  if (!activeTrack || !lesson) {
    notFound();
  }

  let initialChallengePassed = false;
  let challengeObj: CodingChallengeRow | null = null;
  if (challengeRes.data) {
    const c = challengeRes.data;
    const { data: sub } = await supabase
      .from('challenge_submissions')
      .select('passed')
      .eq('user_id', user.id)
      .eq('challenge_id', c.id)
      .maybeSingle();
    initialChallengePassed = Boolean(sub?.passed);
    challengeObj = {
      ...c,
      tests: Array.isArray(c.tests) ? (c.tests as unknown as ChallengeTestSpec[]) : [],
    };
  }

  const completedSet = new Set((progressRes.data || []).map((r) => r.lesson_id));
  const prevLesson = activeIdx > 0 ? trackLessons[activeIdx - 1] : null;
  const nextLesson = activeIdx < trackLessons.length - 1 ? trackLessons[activeIdx + 1] : null;

  return (
    <div className="space-y-5">
      {/* Track Switcher Tabs */}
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

      {/* Split-Pane Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Lessons Sidebar */}
        <aside className="min-w-0 lg:col-span-3">
          <div className="sticky top-20 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
              <h2 className="text-sm font-extrabold">دروس {activeTrack.short_title}</h2>
              <span className="tnum font-mono-code text-xs font-bold text-[var(--accent)]">
                {completedSet.size} / {trackLessons.length}
              </span>
            </div>

            <div className="space-y-1.5">
              {trackLessons.map((item, idx) => {
                const isDone = completedSet.has(item.id);
                const isCurrent = item.id === lesson.id;
                return (
                  <Link
                    key={item.id}
                    href={`/tracks/${trackId}/${item.id}`}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-xs transition ${
                      isCurrent
                        ? 'border-[var(--accent)] bg-[var(--accent-subtle)] font-bold text-[var(--ink-primary)]'
                        : 'border-transparent bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="line-clamp-2">
                      {idx + 1}. {item.title}
                    </span>
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Lesson Reader */}
        <div className="min-w-0 space-y-6 lg:col-span-9">
          <LessonInteractivePanel
            userId={user.id}
            isAdmin={profileRes.data?.role === 'admin'}
            trackId={trackId}
            trackShortTitle={activeTrack.short_title}
            lesson={{
              id: lesson.id,
              title: lesson.title,
              duration: lesson.duration,
              summary: lesson.summary,
              points: Array.isArray(lesson.points) ? (lesson.points as string[]) : [],
              code_title: lesson.code_title,
              code: lesson.code,
            }}
            videos={videosRes.data || []}
            initialCompleted={completedSet.has(lesson.id)}
            challenge={challengeObj}
            initialChallengePassed={initialChallengePassed}
            initialNote={noteRes.data?.content || ''}
            initialComments={commentsRes.data || []}
          />

          {/* Bottom Prev / Next Nav */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
            {prevLesson ? (
              <Link
                href={`/tracks/${trackId}/${prevLesson.id}`}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold hover:border-[var(--accent)]"
              >
                <ArrowRight className="h-4 w-4" />
                الدرس السابق: {prevLesson.title}
              </Link>
            ) : (
              <span />
            )}

            {nextLesson ? (
              <Link
                href={`/tracks/${trackId}/${nextLesson.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
              >
                الدرس التالي: {nextLesson.title}
                <ArrowLeft className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href={`/quizzes/${trackId}`}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--success)] px-4 py-2 text-xs font-extrabold text-white"
              >
                ابدأ اختبار مسار {activeTrack.short_title}
                <ArrowLeft className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
