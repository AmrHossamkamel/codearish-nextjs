'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Code2,
  FileCheck2,
  Inbox,
  LayoutDashboard,
  Search,
  Shield,
  Trophy,
  User,
  X,
} from 'lucide-react';

export interface CommandItem {
  id: string;
  label: string;
  sublabel?: string;
  href: string;
  category: string;
  icon: 'dashboard' | 'lesson' | 'playground' | 'quiz' | 'inbox' | 'leaderboard' | 'admin' | 'profile';
}

const ICON_MAP = {
  dashboard: LayoutDashboard,
  lesson: BookOpen,
  playground: Code2,
  quiz: FileCheck2,
  inbox: Inbox,
  leaderboard: Trophy,
  admin: Shield,
  profile: User,
};

export function CommandPalette({
  items,
  isAdmin,
}: {
  items: CommandItem[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('codearish:open-command', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('codearish:open-command', onCustomOpen);
    };
  }, []);

  const baseItems: CommandItem[] = useMemo(() => {
    const nav: CommandItem[] = [
      { id: 'nav-dash', label: 'لوحة الطالب', sublabel: 'ملخص التقدم والدرس التالي', href: '/dashboard', category: 'التنقل', icon: 'dashboard' },
      { id: 'nav-play', label: 'معمل الكود الحي (Monaco IDE)', sublabel: 'محرر VS Code ومعاينة مباشرة', href: '/playground', category: 'التنقل', icon: 'playground' },
      { id: 'nav-inbox', label: 'صندوق الوارد (Inbox)', sublabel: 'ردود وتعقيبات المشرف الفورية', href: '/inbox', category: 'التنقل', icon: 'inbox' },
      { id: 'nav-lb', label: 'لوحة المتصدرين', sublabel: 'ترتيب نقاط XP في الكلية', href: '/leaderboard', category: 'التنقل', icon: 'leaderboard' },
      { id: 'nav-prof', label: 'الملف الشخصي والأمان', sublabel: 'تعديل البيانات وتغيير كلمة المرور', href: '/profile', category: 'الحساب', icon: 'profile' },
    ];
    if (isAdmin) {
      nav.push(
        { id: 'nav-adm', label: 'لوحة المشرف والتحليلات', sublabel: 'إحصائيات وتصدير CSV', href: '/admin', category: 'الإدارة', icon: 'admin' },
        { id: 'nav-adm-rev', label: 'مراجعة إجابات الطلاب', sublabel: 'طابور الأسئلة المقالية', href: '/admin/reviews', category: 'الإدارة', icon: 'admin' },
        { id: 'nav-adm-vid', label: 'إدارة الفيديوهات (غير محدود)', sublabel: 'إضافة ورفع الفيديوهات', href: '/admin/videos', category: 'الإدارة', icon: 'admin' }
      );
    }
    return [...nav, ...items];
  }, [items, isAdmin]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return baseItems.slice(0, 12);
    return baseItems
      .filter(
        (it) =>
          it.label.toLowerCase().includes(q) ||
          (it.sublabel || '').toLowerCase().includes(q) ||
          it.category.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [baseItems, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-xs"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="البحث والتنقل السريع"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن درس، مسار، اختبار، أو أداة... (Ctrl+K)"
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
              لا توجد نتائج مطابقة لبحثك.
            </p>
          ) : (
            filtered.map((item) => {
              const Icon = ICON_MAP[item.icon] || BookOpen;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setQuery('');
                    router.push(item.href);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-right transition hover:bg-[var(--bg-elevated)]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--accent)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                        {item.label}
                      </div>
                      {item.sublabel && (
                        <div className="truncate text-xs text-[var(--ink-muted)]">
                          {item.sublabel}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
