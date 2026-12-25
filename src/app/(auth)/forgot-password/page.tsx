'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/auth-errors';

function ForgotInner() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [error, setError] = useState<string | null>(
    searchParams.get('error') ? translateAuthError(searchParams.get('error')) : null
  );
  const [loading, setLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  async function sendReset(targetEmail: string) {
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(targetEmail.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      });
      if (resetErr) {
        setError(translateAuthError(resetErr.message));
        return;
      }
      setSentEmail(targetEmail.trim());
      toast.success('تم إرسال رابط استعادة كلمة المرور إلى بريدك');
    } catch (err) {
      setError(translateAuthError(err instanceof Error ? err.message : undefined));
    } finally {
      setLoading(false);
    }
  }

  if (sentEmail) {
    return (
      <div className="space-y-4 py-2 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]">
          <KeyRound className="h-7 w-7" />
        </div>
        <h1 className="text-lg font-extrabold">تم إرسال رابط استعادة كلمة المرور</h1>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          أرسلنا رابط إعادة التعيين إلى بريدك:
          <br />
          <strong className="font-mono-code text-[var(--accent)]">{sentEmail}</strong>
        </p>
        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => sendReset(sentEmail)}
            className="flex-1 rounded-lg border border-[var(--border-strong)] py-2.5 text-xs font-bold hover:border-[var(--accent)]"
          >
            {loading ? 'جاري الإرسال...' : 'إعادة إرسال الرابط'}
          </button>
          <Link
            href="/login"
            className="flex-1 rounded-lg bg-[var(--accent)] py-2.5 text-xs font-extrabold text-[var(--accent-ink)]"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5">
        <h1 className="mb-1.5 text-xl font-extrabold">استعادة كلمة المرور</h1>
        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
          أدخل بريدك الإلكتروني المسجّل وسنرسل لك فوراً رابطاً آمناً لتعيين كلمة مرور جديدة.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-500/40 bg-[var(--danger-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendReset(email);
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
            البريد الإلكتروني المسجّل
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@arish.edu.eg"
            className="ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-sm font-extrabold text-[var(--accent-ink)] transition hover:opacity-95 disabled:opacity-60"
        >
          {loading ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[var(--ink-secondary)]">
        <Link href="/login" className="font-bold text-[var(--accent)] hover:underline">
          العودة إلى تسجيل الدخول
        </Link>
      </p>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center text-sm text-[var(--ink-muted)]">جاري التحميل...</div>}>
      <ForgotInner />
    </Suspense>
  );
}
