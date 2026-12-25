import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Inbox,
  PlayCircle,
  Shield,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ confirmed?: string }>;
}) {
  const sp = await searchParams;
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
    quizRes,
    challengesRes,
    inboxRes,
    snippetsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('tracks').select('*').order('sort_order'),
    supabase.from('lessons').select('id, track_id, title, duration, sort_order').order('sort_order'),
    supabase.from('track_videos').select('id, track_id'),
    supabase.from('lesson_progress').select('lesson_id, track_id').eq('user_id', user.id),
    supabase.from('quiz_results').select('*').eq('user_id', user.id),
    supabase.from('challenge_submissions').select('xp_earned, passed').eq('user_id', user.id),
    supabase
      .from('student_inbox')
      .select('id, subject, status_tag, is_read, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('saved_snippets')
      .select('id, title, updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(4),
  ]);

  const profile = profileRes.data;
  const fullName = profile?.full_name || user.email?.split('@')[0] || 'طالب كود عريش';
  const isAdmin = profile?.role === 'admin';
  const tracks = tracksRes.data || [];
  const lessons = lessonsRes.data || [];
  const videos = videosRes.data || [];
  const completedSet = new Set((progressRes.data || []).map((r) => r.lesson_id));
  const quizResults = quizRes.data || [];
  const earnedCerts = quizResults.filter((q) => q.percentage >= 60);
  const totalXP =
    completedSet.size * 20 +
    (challengesRes.data || [])
      .filter((c) => c.passed)
      .reduce((acc, c) => acc + (c.xp_earned || 50), 0) +
    earnedCerts.length * 100;

  const prefTrackId = tracks.some((t) => t.id === profile?.preferred_track)
    ? (profile?.preferred_track as string)
    : tracks[0]?.id || 'html';
  const prefLessons = lessons.filter((l) => l.track_id === prefTrackId);
  const nextLesson =
    prefLessons.find((l) => !completedSet.has(l.id)) ||
    lessons.find((l) => !completedSet.has(l.id)) ||
    lessons[0];

  const recentInbox = inboxRes.data || [];
  const snippets = snippetsRes.data || [];

  return (
    <div className="space-y-6">
      {sp.confirmed === 'true' && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-[var(--success-subtle)] px-4 py-3 text-sm font-bold text-[var(--success)]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>تم تأكيد وتفعيل حسابك بنجاح! مرحباً بك في أكاديمية كود عريش.</span>
        </div>
      )}

      {/* Welcome Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            لوحة التحكم الشخصية · أكاديمية كود عريش
          </span>
          <h1 className="text-2xl font-extrabold sm:text-3xl">أهلاً بعودتك، {fullName}</h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {profile?.university || 'كلية الحاسبات والمعلومات — جامعة العريش'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {nextLesson && (
            <Link
              href={`/tracks/${nextLesson.track_id}/${nextLesson.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-extrabold text-[var(--accent-ink)] shadow-md transition hover:opacity-95"
            >
              <PlayCircle className="h-4 w-4" />
              أكمل الدرس التالي
            </Link>
          )}
          <Link
            href="/playground"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-bold transition hover:border-[var(--accent)]"
          >
            <Code2 className="h-4 w-4 text-[var(--accent)]" />
            معمل الكود الحي
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent)]/50 bg-[var(--accent-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--accent)]"
            >
              <Shield className="h-4 w-4" />
              لوحة المشرف
            </Link>
          )}
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--ink-muted)]">الدروس المكتملة</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
            {completedSet.size} / {lessons.length}
          </div>
          <div className="mt-1 text-[11px] text-[var(--ink-secondary)]">
            {lessons.length > 0 ? Math.round((completedSet.size / lessons.length) * 100) : 0}% من المنهج
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--ink-muted)]">نقاط الخبرة (XP)</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[var(--accent)]">{totalXP} XP</div>
          <div className="mt-1 text-[11px] text-[var(--ink-secondary)]">
            <Link href="/leaderboard" className="hover:underline">
              شاهد ترتيبك في المتصدرين ←
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--ink-muted)]">الشهادات المكتسبة</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[var(--success)]">
            {earnedCerts.length}
          </div>
          <div className="mt-1 text-[11px] text-[var(--ink-secondary)]">شهادات جامعية برمز QR</div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-semibold text-[var(--ink-muted)]">فيديوهات الاستوديو</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[var(--info)]">{videos.length}</div>
          <div className="mt-1 text-[11px] text-[var(--ink-secondary)]">شرح عملي بالسبورة والكود الحي</div>
        </div>
      </div>

      {/* Tracks Progress Grid */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">مساراتك الدراسية</h2>
          <span className="text-xs text-[var(--ink-muted)]">اضغط Ctrl+K للقفز لأي درس فوراً</span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track) => {
            const tLessons = lessons.filter((l) => l.track_id === track.id);
            const tDone = tLessons.filter((l) => completedSet.has(l.id)).length;
            const tPct = tLessons.length > 0 ? Math.round((tDone / tLessons.length) * 100) : 0;
            const tVideos = videos.filter((v) => v.track_id === track.id).length;
            const qRes = quizResults.find((q) => q.track_id === track.id);

            return (
              <div
                key={track.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono-code rounded bg-[var(--accent-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                      {track.short_title}
                    </span>
                    <span className="tnum text-xs text-[var(--ink-muted)]">
                      {tVideos} فيديو · {tLessons.length} دروس
                    </span>
                  </div>
                  <h3 className="mb-1 text-base font-bold">{track.title}</h3>
                  <p className="mb-4 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                    {track.description}
                  </p>

                  <div className="mb-4">
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-[var(--ink-muted)]">التقدم</span>
                      <span className="tnum font-bold text-[var(--accent)]">{tPct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-canvas)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)] transition-all"
                        style={{ width: `${tPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/tracks/${track.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-2 text-xs font-extrabold text-[var(--accent-ink)]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    الدروس
                  </Link>
                  <Link
                    href={`/quizzes/${track.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] px-3 py-2 text-xs font-bold hover:border-[var(--accent)]"
                  >
                    {qRes ? `الاختبار (${qRes.percentage}%)` : 'الاختبار'}
                  </Link>
                  {qRes && qRes.percentage >= 60 && (
                    <Link
                      href={`/certificates/${track.id}`}
                      title="عرض وطباعة الشهادة"
                      className="inline-flex items-center justify-center rounded-lg border border-emerald-500/40 bg-[var(--success-subtle)] px-2.5 py-2 text-[var(--success)]"
                    >
                      <Award className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 2-Column Activity Row: Inbox + Cloud Snippets */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Inbox className="h-4 w-4 text-[var(--accent)]" />
              أحدث رسائل المشرف (Inbox)
            </h2>
            <Link href="/inbox" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
              عرض الكل <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentInbox.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--ink-muted)]">
              لا توجد رسائل بعد — أجب على سؤال تطبيقي في الاختبارات ليصلك تعقيب المشرف هنا فوراً.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentInbox.map((msg) => (
                <Link
                  key={msg.id}
                  href="/inbox"
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 transition hover:border-[var(--accent)]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{msg.subject}</div>
                    <div suppressHydrationWarning className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      {new Date(msg.created_at).toLocaleDateString('ar-EG', {
                        timeZone: 'Africa/Cairo',
                      })}
                    </div>
                  </div>
                  {!msg.is_read && (
                    <span className="shrink-0 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--accent-ink)]">
                      جديد
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Trophy className="h-4 w-4 text-[var(--accent)]" />
              أكوادك المحفوظة سحابياً
            </h2>
            <Link href="/playground" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
              فتح المعمل <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          {snippets.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--ink-muted)]">
              لم تحفظ أكواداً بعد — افتح معمل الكود الحي واحفظ مشاريعك السحابية.
            </p>
          ) : (
            <div className="space-y-2.5">
              {snippets.map((s) => (
                <Link
                  key={s.id}
                  href={`/playground?snippet=${s.id}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 transition hover:border-[var(--accent)]"
                >
                  <span className="truncate text-xs font-bold">{s.title}</span>
                  <span className="shrink-0 text-[11px] text-[var(--ink-muted)]">فتح في المحرر ←</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
