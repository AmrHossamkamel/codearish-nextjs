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

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const supabase = await createClient();
  const [{ data: userData }, { data: tracks }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from('tracks').select('id, short_title, title, description, sort_order').order('sort_order'),
  ]);

  const isLoggedIn = Boolean(userData.user);
  const trackList = tracks || [];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[var(--accent)] bg-[var(--bg-surface)] font-mono-code text-sm font-extrabold text-[var(--accent)]">
              &lt;/&gt;
            </span>
            <div>
              <div className="text-sm font-bold sm:text-base">أكاديمية كود عريش</div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                كلية الحاسبات والمعلومات · جامعة العريش
              </div>
            </div>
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
              <span>الإصدار v6.0 · Next.js App Router + Monaco IDE + 18 فيديو استوديو HD</span>
            </div>

            <h1 className="mb-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              ابنِ الويب بيدك
              <br />
              <span className="text-[var(--accent)]">سطراً بسطر</span> وبمنهج جامعي عملي.
            </h1>

            <p className="mb-7 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              منصة تعليمية تفاعلية متكاملة لطلاب كلية الحاسبات والمعلومات بجامعة العريش — تجمع بين{' '}
              <strong className="text-[var(--ink-primary)]">18 فيديو شرح استوديو تفاعلي بالسبورة والكود الحي</strong>،{' '}
              ومحرر <strong className="text-[var(--ink-primary)]">Monaco (VS Code)</strong>، و12 تحدياً ذاتي التصحيح،{' '}
              واختبارات بمراجعة مشرف فورية، وشهادة رسمية بـ QR Code.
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
                <div className="tnum text-2xl font-extrabold text-[var(--accent)]">18</div>
                <div className="text-xs text-[var(--ink-muted)]">فيديو استوديو HD (~50 دقيقة)</div>
              </div>
              <div>
                <div className="tnum text-2xl font-extrabold text-[var(--ink-primary)]">12</div>
                <div className="text-xs text-[var(--ink-muted)]">تحدياً ذاتي التصحيح</div>
              </div>
              <div>
                <div className="tnum text-2xl font-extrabold text-[var(--success)]">100%</div>
                <div className="text-xs text-[var(--ink-muted)]">تطبيق حي + شهادة QR</div>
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
            لماذا «كود عريش v6.0» منصة عملية حقيقية؟
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            صُممت المنصة لتتجاوز الشرح النظري التقليدي إلى بيئة هندسية كاملة للتطبيق والتقييم والمتابعة.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: PlayCircle,
              title: '18 فيديو استوديو بالسبورة والكود الحي',
              desc: '6 دروس كاملة لكل مسار (HTML5 / CSS3 / JS) بمشغّل مخصّص يدعم السرعة وحفظ آخر ثانية ومصادر WebM+MP4.',
            },
            {
              icon: Terminal,
              title: 'محرّر Monaco (محرك VS Code الحقيقي)',
              desc: 'إكمال تلقائي ذكي، تلوين أخطاء فوري، معاينة Desktop/Mobile، وحدة Console حية، وحفظ ومشاركة الأكواد سحابياً.',
            },
            {
              icon: Code2,
              title: '12 تحدياً عملياً ذاتي التصحيح + XP',
              desc: 'اختبر كودك ضد مصحّح DOM/CSS/JS حي خطوة بخطوة واكسب نقاط خبرة وتصدّر لوحة المتصدرين.',
            },
            {
              icon: Inbox,
              title: 'اختبارات هجينة + صندوق وارد فوري',
              desc: 'أسئلة MCQ بتصحيح تلقائي + أسئلة مقالية يراجعها المشرف وتصل ردوده لحظياً عبر Supabase Realtime.',
            },
            {
              icon: Award,
              title: 'شهادة إتمام رسمية برمز QR',
              desc: 'اجتز اختبار أي مسار واطبع شهادتك الجامعية باسمك الكامل ورمز QR للتحقق الفوري.',
            },
            {
              icon: ShieldCheck,
              title: 'لوحة مشرف وتحليلات Recharts',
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

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {trackList.map((track, i) => (
              <div
                key={track.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono-code rounded-md bg-[var(--accent-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
                      0{i + 1} · {track.short_title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                      <Lock className="h-3.5 w-3.5" />
                      {isLoggedIn ? 'مفتوح لك' : 'للمسجّلين'}
                    </span>
                  </div>
                  <h3 className="mb-2 text-lg font-bold">{track.title}</h3>
                  <p className="mb-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {track.description}
                  </p>
                </div>

                <Link
                  href={isLoggedIn ? `/tracks/${track.id}` : `/signup?track=${track.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] py-2.5 text-xs font-bold text-[var(--ink-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  {isLoggedIn ? `الدخول لمسار ${track.short_title}` : `ابدأ مسار ${track.short_title}`}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-hairline)] py-8 text-center text-xs text-[var(--ink-muted)]">
        أكاديمية كود عريش (CodeArish v6.0 · Next.js Enterprise LMS) · كلية الحاسبات والمعلومات — جامعة العريش
      </footer>
    </div>
  );
}
