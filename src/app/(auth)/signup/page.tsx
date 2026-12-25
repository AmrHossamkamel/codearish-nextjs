'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/auth-errors';
import { PasswordInput } from '@/components/ui/PasswordInput';

interface TrackOpt {
  id: string;
  title: string;
}

function SignupFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preTrack = searchParams.get('track') || 'html';

  const [role, setRole] = useState<'student' | 'admin'>('student');
  const [adminCode, setAdminCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [preferredTrack, setPreferredTrack] = useState(preTrack);
  const [university, setUniversity] = useState('كلية الحاسبات والمعلومات - جامعة العريش');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [tracks, setTracks] = useState<TrackOpt[]>([
    { id: 'html', title: 'أساسيات HTML5' },
    { id: 'css', title: 'تصميم وتنسيق CSS3' },
    { id: 'js', title: 'برمجة وتفاعل JavaScript' },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('tracks')
      .select('id, title')
      .order('sort_order')
      .then(({ data }) => {
        if (data && data.length > 0) setTracks(data);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (role === 'admin' && adminCode.trim().toUpperCase() !== 'ARISH2026') {
      setError('كود تفعيل المشرف غير صحيح. تحقق من الكود المعتمد أو سجّل كطالب.');
      return;
    }
    if (password !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين — يرجى التأكد وإعادة المحاولة.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard%3Fconfirmed%3Dtrue`,
          data: {
            full_name: fullName.trim(),
            university: university.trim(),
            preferred_track: preferredTrack,
            requested_role: role,
            admin_code: role === 'admin' ? adminCode.trim() : '',
          },
        },
      });

      if (signErr) {
        setError(translateAuthError(signErr.message));
        return;
      }

      if (data.session && data.user) {
        toast.success(`أهلاً بك يا ${fullName}! تم إنشاء حسابك بنجاح`);
        router.push(role === 'admin' ? '/admin' : '/dashboard');
        router.refresh();
      } else if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setError('هذا البريد الإلكتروني مسجّل بالفعل — استخدم صفحة تسجيل الدخول.');
      } else {
        setPendingEmail(email.trim());
      }
    } catch (err) {
      setError(translateAuthError(err instanceof Error ? err.message : undefined));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!pendingEmail) return;
    setResending(true);
    try {
      const supabase = createClient();
      const { error: resErr } = await supabase.auth.resend({
        type: 'signup',
        email: pendingEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard%3Fconfirmed%3Dtrue`,
        },
      });
      if (resErr) toast.error(translateAuthError(resErr.message));
      else toast.success('تمت إعادة إرسال رسالة التفعيل إلى بريدك الإلكتروني');
    } finally {
      setResending(false);
    }
  }

  if (pendingEmail) {
    return (
      <div className="space-y-4 py-2 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]">
          <MailCheck className="h-7 w-7" />
        </div>
        <h1 className="text-lg font-extrabold">تفقد بريدك الإلكتروني لتفعيل الحساب</h1>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          أرسلنا رسالة تفعيل رسمية من <strong>أكاديمية كود عريش</strong> إلى:
          <br />
          <strong className="font-mono-code text-[var(--accent)]">{pendingEmail}</strong>
        </p>
        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="flex-1 rounded-lg border border-[var(--border-strong)] py-2.5 text-xs font-bold hover:border-[var(--accent)]"
          >
            {resending ? 'جاري الإرسال...' : 'إعادة إرسال الرسالة'}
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
        <h1 className="mb-1 text-xl font-extrabold">إنشاء حساب جديد</h1>
        <p className="text-xs text-[var(--ink-secondary)]">
          اختر نوع حسابك وابدأ مسارك التعليمي في أقل من دقيقة.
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

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`rounded-md py-2 text-xs font-bold transition ${
              role === 'student'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            حساب طالب
          </button>
          <button
            type="button"
            onClick={() => setRole('admin')}
            className={`rounded-md py-2 text-xs font-bold transition ${
              role === 'admin'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            حساب مشرف (Admin)
          </button>
        </div>

        {role === 'admin' && (
          <div>
            <label htmlFor="admin-code" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              كود تفعيل المشرف (Admin Code)
            </label>
            <input
              id="admin-code"
              type="text"
              required
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              placeholder="ARISH2026"
              className="font-mono-code ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor="signup-name" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            الاسم الكامل (يظهر على الشهادة)
          </label>
          <input
            id="signup-name"
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="مثال: زياد محمد"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="signup-track" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              المسار المفضّل
            </label>
            <select
              id="signup-track"
              value={preferredTrack}
              onChange={(e) => setPreferredTrack(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="signup-uni" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
              الكلية / الجامعة
            </label>
            <input
              id="signup-uni"
              type="text"
              required
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="signup-email" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            البريد الإلكتروني
          </label>
          <input
            id="signup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@arish.edu.eg"
            className="ltr w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            كلمة المرور (6 أحرف على الأقل)
          </label>
          <PasswordInput
            id="signup-password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            showStrength
          />
        </div>

        <div>
          <label htmlFor="signup-confirm" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            تأكيد كلمة المرور
          </label>
          <PasswordInput
            id="signup-confirm"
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
          {loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب وإرسال رابط التفعيل'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[var(--ink-secondary)]">
        لديك حساب بالفعل؟{' '}
        <Link href="/login" className="font-bold text-[var(--accent)] hover:underline">
          تسجيل الدخول
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center text-sm text-[var(--ink-muted)]">جاري التحميل...</div>}>
      <SignupFormInner />
    </Suspense>
  );
}
