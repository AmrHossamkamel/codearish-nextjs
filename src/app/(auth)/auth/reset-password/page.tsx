'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/auth-errors';
import { PasswordInput } from '@/components/ui/PasswordInput';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError('كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين — يرجى التأكد وإعادة المحاولة.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updErr) {
        setError(translateAuthError(updErr.message));
        return;
      }
      toast.success('تم تعيين كلمة المرور الجديدة بنجاح!');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(translateAuthError(err instanceof Error ? err.message : undefined));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-5">
        <span className="mb-2 inline-block rounded-md bg-[var(--accent-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
          استعادة آمنة
        </span>
        <h1 className="mb-1 text-xl font-extrabold">تعيين كلمة مرور جديدة</h1>
        <p className="text-xs text-[var(--ink-secondary)]">
          أدخل كلمة المرور الجديدة لحسابك ثم احفظها للدخول فوراً.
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
          <label htmlFor="reset-new" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
            كلمة المرور الجديدة (6 أحرف على الأقل)
          </label>
          <PasswordInput
            id="reset-new"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
            showStrength
          />
        </div>

        <div>
          <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
            تأكيد كلمة المرور الجديدة
          </label>
          <PasswordInput
            id="reset-confirm"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-sm font-extrabold text-[var(--accent-ink)] transition hover:opacity-95 disabled:opacity-60"
        >
          {loading ? 'جاري الحفظ...' : 'حفظ كلمة المرور الجديدة'}
        </button>
      </form>
    </div>
  );
}
