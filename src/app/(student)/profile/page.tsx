'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, LogOut, Shield, User } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/auth-errors';
import { PasswordInput } from '@/components/ui/PasswordInput';

export default function ProfilePage() {
  const router = useRouter();
  const [tab, setTab] = useState<'info' | 'security'>('info');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const [preferredTrack, setPreferredTrack] = useState('');
  const [tracks, setTracks] = useState<Array<{ id: string; title: string }>>([]);
  const [savingInfo, setSavingInfo] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const [{ data: uData }, { data: trData }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('tracks').select('id, title').order('sort_order'),
      ]);
      const trackList = trData || [];
      setTracks(trackList);
      if (!uData.user) return;
      setEmail(uData.user.email || '');
      const { data: prof } = await supabase
        .from('profiles')
        .select('full_name, university, preferred_track, role')
        .eq('id', uData.user.id)
        .maybeSingle();
      if (prof) {
        setFullName(prof.full_name || '');
        setUniversity(prof.university || '');
        const validPref = trackList.some((t) => t.id === prof.preferred_track)
          ? prof.preferred_track
          : trackList[0]?.id || '';
        setPreferredTrack(validPref);
        setRole(prof.role || 'student');
      }
    })();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const supabase = createClient();
      const { data: uData } = await supabase.auth.getUser();
      if (!uData.user) return;
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          university: university.trim(),
          preferred_track: preferredTrack,
          updated_at: new Date().toISOString(),
        })
        .eq('id', uData.user.id);
      if (error) toast.error(translateAuthError(error.message));
      else {
        toast.success('تم تحديث بيانات ملفك الشخصي بنجاح');
        router.refresh();
      }
    } finally {
      setSavingInfo(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('كلمتا المرور غير متطابقتين.');
      return;
    }
    setSavingPw(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) toast.error(translateAuthError(error.message));
      else {
        setNewPassword('');
        setConfirmPassword('');
        toast.success('تم تحديث كلمة المرور بنجاح!');
      }
    } finally {
      setSavingPw(false);
    }
  }

  async function sendResetEmail() {
    if (!email) return;
    setSendingReset(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      });
      if (error) toast.error(translateAuthError(error.message));
      else toast.success(`تم إرسال رابط إعادة التعيين إلى ${email}`);
    } finally {
      setSendingReset(false);
    }
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success('تم تسجيل الخروج بنجاح');
    router.push('/');
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">ملفي الشخصي والأمان</h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            تحكّم ببياناتك الجامعية وإعدادات كلمة المرور وحماية حسابك.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-subtle)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
          {role === 'admin' ? <Shield className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
          {role === 'admin' ? 'مشرف المحتوى (Admin)' : 'حساب طالب'}
        </span>
      </div>

      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          <button
            type="button"
            onClick={() => setTab('info')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition ${
              tab === 'info'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            البيانات الشخصية
          </button>
          <button
            type="button"
            onClick={() => setTab('security')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition ${
              tab === 'security'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            الأمان وكلمة المرور
          </button>
        </div>

        {tab === 'info' ? (
          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                البريد الإلكتروني
              </label>
              <input
                type="text"
                disabled
                value={email}
                className="ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--ink-muted)]"
              />
            </div>

            <div>
              <label htmlFor="prof-name" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                الاسم الكامل (يظهر على الشهادة الرسمية)
              </label>
              <input
                id="prof-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-track" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                المسار الدراسي المفضّل
              </label>
              <select
                id="prof-track"
                value={preferredTrack}
                onChange={(e) => setPreferredTrack(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
              >
                {tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-uni" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                الكلية / الجامعة
              </label>
              <input
                id="prof-uni"
                type="text"
                required
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingInfo}
                className="flex-1 rounded-lg bg-[var(--accent)] py-2.5 text-sm font-extrabold text-[var(--accent-ink)] disabled:opacity-60"
              >
                {savingInfo ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-[var(--danger-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--danger)]"
              >
                <LogOut className="h-4 w-4" />
                تسجيل الخروج
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={changePassword} className="space-y-4">
            <div>
              <label htmlFor="ch-new" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                كلمة المرور الجديدة (6 أحرف على الأقل)
              </label>
              <PasswordInput
                id="ch-new"
                value={newPassword}
                onChange={setNewPassword}
                autoComplete="new-password"
                showStrength
              />
            </div>

            <div>
              <label htmlFor="ch-confirm" className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                تأكيد كلمة المرور الجديدة
              </label>
              <PasswordInput
                id="ch-confirm"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              disabled={savingPw}
              className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-sm font-extrabold text-[var(--accent-ink)] disabled:opacity-60"
            >
              {savingPw ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
            </button>

            <hr className="border-[var(--border-hairline)]" />

            <p className="text-xs text-[var(--ink-muted)]">
              أو أرسل رابط إعادة تعيين كلمة مرور آمن مباشرة إلى بريدك المسجّل:
            </p>
            <button
              type="button"
              disabled={sendingReset}
              onClick={sendResetEmail}
              className="w-full rounded-lg border border-[var(--border-strong)] py-2.5 text-xs font-bold hover:border-[var(--accent)]"
            >
              {sendingReset ? 'جاري الإرسال...' : 'إرسال رابط إعادة تعيين لبريدي الإلكتروني'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
