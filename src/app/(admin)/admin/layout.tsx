import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  FileCheck2,
  FolderKanban,
  MessageSquareCheck,
  Video,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { AppShellHeader } from '@/components/layout/AppShellHeader';
import { CommandPalette, type CommandItem } from '@/components/command/CommandPalette';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const [profileRes, tracksRes, lessonsRes, progressRes, unreadInboxRes, pendingRevRes] =
    await Promise.all([
      supabase.from('profiles').select('full_name, role, preferred_track').eq('id', user.id).maybeSingle(),
      supabase.from('tracks').select('id, short_title, title, sort_order').order('sort_order'),
      supabase.from('lessons').select('id, track_id, title').order('sort_order'),
      supabase.from('lesson_progress').select('lesson_id').eq('user_id', user.id),
      supabase
        .from('student_inbox')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false),
      supabase
        .from('written_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
    ]);

  // Strict server-side RBAC: non-admins never even receive Admin HTML!
  if (profileRes.data?.role !== 'admin') {
    redirect('/dashboard');
  }

  const tracks = tracksRes.data || [];
  const lessons = lessonsRes.data || [];
  const progressPct =
    lessons.length > 0 ? Math.round(((progressRes.data || []).length / lessons.length) * 100) : 0;
  const pendingCount = pendingRevRes.count || 0;

  const adminTabs = [
    { href: '/admin', label: 'التحليلات والتقارير', icon: BarChart3 },
    { href: '/admin/tracks', label: 'المسارات', icon: FolderKanban },
    { href: '/admin/videos', label: 'الفيديوهات (غير محدود)', icon: Video },
    { href: '/admin/lessons', label: 'الدروس', icon: BookOpen },
    { href: '/admin/quizzes', label: 'الأسئلة (MCQ ومقالي)', icon: FileCheck2 },
    { href: '/admin/reviews', label: 'مراجعة إجابات الطلاب', icon: MessageSquareCheck, badge: pendingCount },
  ];

  const commandItems: CommandItem[] = tracks.map((t) => ({
    id: `adm-trk-${t.id}`,
    label: `مسار ${t.short_title} — ${t.title}`,
    href: `/tracks/${t.id}`,
    category: 'المسارات',
    icon: 'lesson',
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <AppShellHeader
        userId={user.id}
        fullName={profileRes.data?.full_name || 'المشرف'}
        isAdmin
        progressPct={progressPct}
        initialUnreadInbox={unreadInboxRes.count || 0}
        defaultTrackId={
          tracks.some((t) => t.id === profileRes.data?.preferred_track)
            ? (profileRes.data?.preferred_track as string)
            : tracks[0]?.id || 'html'
        }
      />
      <CommandPalette items={commandItems} isAdmin />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {/* Admin Studio Subheader */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div>
            <span className="mb-1.5 inline-block rounded-md bg-[var(--accent-subtle)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--accent)]">
              لوحة إدارة الأكاديمية · صلاحية المشرف
            </span>
            <h1 className="text-2xl font-extrabold">إدارة المسارات والمحتوى والتقارير</h1>
          </div>
          <Link
            href="/dashboard"
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold hover:border-[var(--accent)]"
          >
            معاينة لوحة الطالب
          </Link>
        </div>

        {/* Admin Sub-Nav */}
        <div className="mb-6 flex flex-wrap gap-2">
          {adminTabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <t.icon className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{t.label}</span>
              {t.badge && t.badge > 0 ? (
                <span className="tnum rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {t.badge}
                </span>
              ) : null}
            </Link>
          ))}
        </div>

        {children}
      </div>
    </div>
  );
}
