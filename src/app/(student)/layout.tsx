import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AppShellHeader } from '@/components/layout/AppShellHeader';
import { CommandPalette, type CommandItem } from '@/components/command/CommandPalette';

export const dynamic = 'force-dynamic';

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [profileRes, tracksRes, lessonsRes, progressRes, unreadRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, role, preferred_track, university')
      .eq('id', user.id)
      .maybeSingle(),
    supabase.from('tracks').select('id, short_title, title, sort_order').order('sort_order'),
    supabase.from('lessons').select('id, track_id, title, sort_order').order('sort_order'),
    supabase.from('lesson_progress').select('lesson_id').eq('user_id', user.id),
    supabase
      .from('student_inbox')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_read', false),
  ]);

  const profile = profileRes.data;
  const fullName =
    profile?.full_name ||
    (typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '') ||
    user.email?.split('@')[0] ||
    'طالب كود عريش';
  const isAdmin = profile?.role === 'admin';
  const tracks = tracksRes.data || [];
  const lessons = lessonsRes.data || [];
  const defaultTrackId = tracks.some((t) => t.id === profile?.preferred_track)
    ? (profile?.preferred_track as string)
    : tracks[0]?.id || 'html';

  const totalLessons = lessons.length;
  const completedCount = (progressRes.data || []).length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const commandItems: CommandItem[] = [
    ...tracks.map((t) => ({
      id: `trk-${t.id}`,
      label: `مسار ${t.short_title} — ${t.title}`,
      sublabel: 'فتح دروس وفيديوهات المسار',
      href: `/tracks/${t.id}`,
      category: 'المسارات',
      icon: 'lesson' as const,
    })),
    ...tracks.map((t) => ({
      id: `qz-${t.id}`,
      label: `اختبار مسار ${t.short_title}`,
      sublabel: 'أسئلة MCQ ومراجعة المشرف',
      href: `/quizzes/${t.id}`,
      category: 'الاختبارات',
      icon: 'quiz' as const,
    })),
    ...lessons.map((l) => ({
      id: `les-${l.id}`,
      label: l.title,
      sublabel: `مسار ${l.track_id.toUpperCase()}`,
      href: `/tracks/${l.track_id}/${l.id}`,
      category: 'الدروس',
      icon: 'lesson' as const,
    })),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <AppShellHeader
        userId={user.id}
        fullName={fullName}
        isAdmin={isAdmin}
        progressPct={progressPct}
        initialUnreadInbox={unreadRes.count || 0}
        defaultTrackId={defaultTrackId}
      />
      <CommandPalette items={commandItems} isAdmin={isAdmin} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      <footer className="border-t border-[var(--border-hairline)] py-5 text-center text-xs text-[var(--ink-muted)]">
        أكاديمية كود عريش · كلية الحاسبات والمعلومات — جامعة العريش
      </footer>
    </div>
  );
}
