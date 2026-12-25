import Link from 'next/link';
import {
  Award,
  BookOpen,
  Code2,
  Inbox,
  Lock,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ThemeToggleButton } from '@/components/layout/ThemeToggleButton';
import { LiveMiniLab } from '@/components/landing/LiveMiniLab';
import { BrandLogo } from '@/components/ui/BrandLogo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PublicCatalogStats {
  total_tracks: number;
  total_videos: number;
  total_lessons: number;
  total_questions: number;
  per_track: Array<{
    track_id: string;
    video_count: number;
    lesson_count: number;
  }>;
}

export default async function LandingPage() {
  const supabase = await createClient();
  const [{ data: userData }, { data: tracks }, { data: statsRaw }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from('tracks').select('id, short_title, title, description, sort_order').order('sort_order'),
    supabase.rpc('get_public_catalog_stats'),
  ]);

  const isLoggedIn = Boolean(userData.user);
  const trackList = tracks || [];
  const stats = (statsRaw as unknown as PublicCatalogStats | null) || {
    total_tracks: trackList.length,
    total_videos: 0,
    total_lessons: 0,
    total_questions: 0,
    per_track: [],
  };

  const totalTracks = stats.total_tracks || trackList.length;
  const totalVideos = stats.total_videos || 0;
  const totalLessons = stats.total_lessons || 0;
  const perTrackMap = new Map(
    (stats.per_track || []).map((item) => [item.track_id, item])
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center">
            <BrandLogo size="md" />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--ink-secondary)] md:flex">
            <a href="#features" className="transition hover:text-[var(--accent)]">
              مميزات المنصة
            </a>
            <a href="#syllabus" className="transition hover:text-[var(--accent)]">
              خريطة المنهج
            </a>
            <a href="#workbench" className="transition hover:text-[var(--accent)]">
              جرّب المعمل
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggleButton />
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)] transition hover:opacity-90 sm:text-sm"
              >
                الدخول إلى لوحتي
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-lg border border-[var(--border-strong)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition hover:border-[var(--accent)] sm:inline-flex sm:text-sm"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)] transition hover:opacity-90 sm:px-4 sm:text-sm"
                >
                  ابدأ مجاناً
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-arch-grid relative border-b border-[var(--border-hairline)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-subtle)] px-3.5 py-1 text-xs font-bold text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>المنصة التعليمية الرسمية · كلية الحاسبات والمعلومات — جامعة العريش</span>
            </div>

            <h1 className="mb-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              ابنِ الويب بيدك
              <br />
              <span className="text-[var(--accent)]">سطراً بسطر</span> وبمنهج جامعي عملي.
            </h1>

            <p className="mb-7 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              منصة تعليمية تفاعلية متكاملة لطلاب كلية الحاسبات والمعلومات بجامعة العريش — تجمع بين{' '}
              <strong className="text-[var(--ink-primary)]">
                مكتبة فيديوهات شرح تفاعلية بالسبورة والكود الحي ({totalVideos} فيديو متاح حالياً)
              </strong>
              ، ومعمل كود احترافي بالإكمال التلقائي، وتحديات عملية ذاتية التصحيح، واختبارات بمراجعة مشرف
              فورية، وشهادات إتمام رسمية برمز QR.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={isLoggedIn ? '/dashboard' : '/signup'}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-extrabold text-[var(--accent-ink)] shadow-lg transition hover:opacity-95"
              >
                <PlayCircle className="h-4 w-4" />
                {isLoggedIn ? 'افتح لوحتي ومساري' : 'أنشئ حسابك وابدأ التعلم'}
              </Link>
              {!isLoggedIn && (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-bold text-[var(--ink-primary)] transition hover:border-[var(--accent)]"
                >
                  لدي حساب بالفعل
                </Link>
              )}
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[var(--border-hairline)] pt-6">
              <div>
                <div className="tnum text-2xl font-extrabold text-[var(--accent)]">{totalVideos}</div>
                <div className="text-xs text-[var(--ink-muted)]">فيديو شرح تفاعلي HD</div>
              </div>
              <div>
                <div className="tnum text-2xl font-extrabold text-[var(--ink-primary)]">{totalLessons}</div>
                <div className="text-xs text-[var(--ink-muted)]">درساً وتحدياً عملياً</div>
              </div>
              <div>
                <div className="tnum text-2xl font-extrabold text-[var(--success)]">{totalTracks}</div>
                <div className="text-xs text-[var(--ink-muted)]">مسارات دراسية متجددة</div>
              </div>
            </div>
          </div>

          <div id="workbench" className="min-w-0 lg:col-span-6">
            <LiveMiniLab />
          </div>
        </div>
      </section>

      {/* Platform Pillars */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="mb-2 text-2xl font-extrabold sm:text-3xl">
            لماذا «أكاديمية كود عريش» منصة عملية حقيقية؟
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            صُممت المنصة لتتجاوز الشرح النظري التقليدي إلى بيئة هندسية كاملة للتطبيق والتقييم والمتابعة.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: PlayCircle,
              title: 'مكتبة فيديوهات متجددة بالسبورة والكود الحي',
              desc: `تضم المنصة حالياً ${totalVideos} درس فيديو عبر ${totalTracks} مسارات بمشغّل مخصّص يدعم التحكم بالسرعة وحفظ آخر ثانية تلقائياً مع إمكانية التوسع بلا حدود.`,
            },
            {
              icon: Terminal,
              title: 'معمل كود احترافي بالمعاينة الحية',
              desc: 'إكمال تلقائي ذكي، تلوين أخطاء فوري، معاينة Desktop/Mobile، وحدة Console حية، وحفظ ومشاركة الأكواد سحابياً.',
            },
            {
              icon: Code2,
              title: 'تحديات عملية ذاتية التصحيح + XP',
              desc: `طبّق عملياً عبر ${totalLessons} درساً وتحدياً مع مصحّح كود فوري واكسب نقاط خبرة وتصدّر لوحة المتصدرين.`,
            },
            {
              icon: Inbox,
              title: 'اختبارات هجينة + صندوق وارد فوري',
              desc: 'أسئلة اختيار من متعدد بتصحيح تلقائي + أسئلة مقالية يراجعها المشرف وتصل ردوده إليك لحظياً.',
            },
            {
              icon: Award,
              title: 'شهادة إتمام رسمية برمز QR',
              desc: 'اجتز اختبار أي مسار واطبع شهادتك الجامعية باسمك الكامل ورمز QR للتحقق الفوري.',
            },
            {
              icon: ShieldCheck,
              title: 'لوحة إدارة شاملة وتحليلات فورية',
              desc: 'إضافة مسارات وفيديوهات وأسئلة بلا حد أقصى، ومراجعة إجابات الطلاب وتصدير تقارير CSV.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--accent)]/60"
            >
              <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)]">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mb-2 text-base font-bold">{f.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Auth-Gated Syllabus Roadmap */}
      <section
        id="syllabus"
        className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mb-2 text-2xl font-extrabold sm:text-3xl">خريطة المسارات الدراسية</h2>
              <p className="text-sm text-[var(--ink-secondary)]">
                المحتوى محمي بالتسجيل لحفظ تقدمك ونقاطك وشهاداتك سحابياً — سجّل في 30 ثانية لفتح المسارات.
              </p>
            </div>
            <Link
              href={isLoggedIn ? '/dashboard' : '/signup'}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
            >
              <BookOpen className="h-4 w-4" />
              {isLoggedIn ? 'تصفّح المسارات الآن' : 'افتح المنهج بالتسجيل المجاني'}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {trackList.map((track, i) => {
              const tStats = perTrackMap.get(track.id);
              const tVideos = tStats?.video_count ?? 0;
              const tLessons = tStats?.lesson_count ?? 0;
              return (
                <div
                  key={track.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="font-mono-code rounded-md bg-[var(--accent-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
                        {String(i + 1).padStart(2, '0')} · {track.short_title}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                        <Lock className="h-3.5 w-3.5" />
                        {isLoggedIn ? 'مفتوح لك' : 'للمسجّلين'}
                      </span>
                    </div>
                    <h3 className="mb-2 text-lg font-bold">{track.title}</h3>
                    <p className="mb-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {track.description}
                    </p>
                    <div className="mb-5 flex items-center gap-3 text-[11px] font-semibold text-[var(--ink-muted)]">
                      <span className="tnum rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5">
                        {tVideos} فيديو
                      </span>
                      <span className="tnum rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5">
                        {tLessons} دروس
                      </span>
                    </div>
                  </div>

                  <Link
                    href={isLoggedIn ? `/tracks/${track.id}` : `/signup?track=${track.id}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] py-2.5 text-xs font-bold text-[var(--ink-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    {isLoggedIn ? `الدخول لمسار ${track.short_title}` : `ابدأ مسار ${track.short_title}`}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-hairline)] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <BrandLogo size="sm" />
          <div className="text-xs text-[var(--ink-muted)]">
            © {new Date().getFullYear()} أكاديمية كود عريش · كلية الحاسبات والمعلومات — جامعة العريش. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </div>
  );
}
