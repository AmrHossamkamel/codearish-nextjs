'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/auth-errors';
import { PasswordInput } from '@/components/ui/PasswordInput';

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';
  const urlError = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(
    urlError ? translateAuthError(urlError) : null
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(translateAuthError(authError.message));
        return;
      }

      let dest = nextPath.startsWith('/') ? nextPath : '/dashboard';
      if (dest === '/dashboard' && data.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();
        if (prof?.role === 'admin') dest = '/admin';
      }

      toast.success('أهلاً بعودتك إلى أكاديمية كود عريش!');
      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(translateAuthError(err instanceof Error ? err.message : undefined));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="mb-1.5 text-xl font-extrabold">تسجيل الدخول إلى لوحتك</h1>
        <p className="text-xs text-[var(--ink-secondary)]">
          ادخل بحسابك للوصول إلى الدروس، معمل الكود الحي، والاختبارات.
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
            البريد الإلكتروني
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@arish.edu.eg"
            autoComplete="email"
            className="ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-semibold text-[var(--ink-secondary)]">
              كلمة المرور
            </label>
            <Link
              href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ''}`}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              نسيت كلمة المرور؟
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-sm font-extrabold text-[var(--accent-ink)] transition hover:opacity-95 disabled:opacity-60"
        >
          {loading ? 'جاري الدخول...' : 'دخول إلى لوحتي'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[var(--ink-secondary)]">
        ليس لديك حساب بعد؟{' '}
        <Link href="/signup" className="font-bold text-[var(--accent)] hover:underline">
          إنشاء حساب جديد
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center text-sm text-[var(--ink-muted)]">جاري التحميل...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
