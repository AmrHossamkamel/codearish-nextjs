'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Code2,
  FileCheck2,
  Inbox,
  LayoutDashboard,
  Menu,
  Search,
  Shield,
  Trophy,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { ThemeToggleButton } from '@/components/layout/ThemeToggleButton';

interface AppShellHeaderProps {
  userId: string;
  fullName: string;
  isAdmin: boolean;
  progressPct: number;
  initialUnreadInbox: number;
  defaultTrackId: string;
}

export function AppShellHeader({
  userId,
  fullName,
  isAdmin,
  progressPct,
  initialUnreadInbox,
  defaultTrackId,
}: AppShellHeaderProps) {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(initialUnreadInbox);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Supabase Realtime subscription for instant Student Inbox notifications!
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`inbox-realtime-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'student_inbox',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setUnreadCount((c) => c + 1);
          const subj = (payload.new as { subject?: string })?.subject || 'رد جديد من المشرف';
          toast.info(`رسالة جديدة في صندوق الوارد: ${subj}`);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'student_inbox',
          filter: `user_id=eq.${userId}`,
        },
        async () => {
          const { count } = await supabase
            .from('student_inbox')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_read', false);
          if (typeof count === 'number') setUnreadCount(count);
        }
      )
      .subscribe();

    const onLocalSync = (e: Event) => {
      const detail = (e as CustomEvent<{ unread?: number }>).detail;
      if (typeof detail?.unread === 'number') setUnreadCount(detail.unread);
    };
    window.addEventListener('codearish:inbox-updated', onLocalSync);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('codearish:inbox-updated', onLocalSync);
    };
  }, [userId]);

  const navLinks = [
    { href: '/dashboard', label: 'لوحتي', icon: LayoutDashboard, match: '/dashboard' },
    { href: `/tracks/${defaultTrackId}`, label: 'المنهج والدروس', icon: BookOpen, match: '/tracks' },
    { href: '/playground', label: 'معمل الكود', icon: Code2, match: '/playground' },
    { href: `/quizzes/${defaultTrackId}`, label: 'الاختبارات', icon: FileCheck2, match: '/quizzes' },
    { href: '/leaderboard', label: 'المتصدرون', icon: Trophy, match: '/leaderboard' },
    { href: '/inbox', label: 'صندوق الوارد', icon: Inbox, match: '/inbox', badge: unreadCount },
  ];

  if (isAdmin) {
    navLinks.push({ href: '/admin', label: 'إدارة المحتوى', icon: Shield, match: '/admin' });
  }

  const firstName = fullName.trim().split(' ')[0] || 'طالب';
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[var(--accent)] bg-[var(--bg-surface)] font-mono-code text-sm font-extrabold text-[var(--accent)]">
              &lt;/&gt;
            </span>
            <div className="hidden sm:block">
              <div className="text-sm font-extrabold leading-tight">كود عريش</div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                {isAdmin ? 'مشرف المحتوى (Admin)' : 'مساحة الطالب'}
              </div>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const active = pathname === item.match || pathname.startsWith(`${item.match}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.badge && item.badge > 0 ? (
                  <span className="tnum inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-extrabold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('codearish:open-command'))}
            title="البحث والتنقل السريع (Ctrl+K)"
            className="hidden items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-muted)] transition hover:border-[var(--accent)] hover:text-[var(--ink-primary)] md:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="font-mono-code text-[11px]">Ctrl+K</span>
          </button>

          <span
            title="نسبة إتمام المنهج"
            className="tnum hidden items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--accent)] sm:inline-flex"
          >
            {progressPct}%
          </span>

          <ThemeToggleButton />

          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 pl-2.5 pr-1.5 text-xs font-bold transition hover:border-[var(--accent)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)] text-xs font-extrabold text-[var(--accent-ink)]">
              {initial}
            </span>
            <span className="hidden max-w-20 truncate sm:inline">{firstName}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="فتح القائمة"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => {
              const active = pathname === item.match || pathname.startsWith(`${item.match}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs font-bold ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span className="tnum rounded-full bg-red-500 px-1.5 text-[10px] font-extrabold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
