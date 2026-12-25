import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ThemeToggleButton } from '@/components/layout/ThemeToggleButton';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-arch-grid flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[var(--accent)] bg-[var(--bg-surface)] font-mono-code text-sm font-extrabold text-[var(--accent)]">
              &lt;/&gt;
            </span>
            <div>
              <div className="text-sm font-bold">أكاديمية كود عريش</div>
              <div className="text-[11px] text-[var(--ink-muted)]">كلية الحاسبات والمعلومات · جامعة العريش</div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggleButton />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              الرئيسية
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
