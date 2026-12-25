import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { DiplomaCard } from '@/components/certificates/DiplomaCard';

export const dynamic = 'force-dynamic';

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ trackId: string }>;
}) {
  const { trackId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [profileRes, trackRes, resultRes] = await Promise.all([
    supabase.from('profiles').select('full_name, university').eq('id', user.id).maybeSingle(),
    supabase.from('tracks').select('title').eq('id', trackId).maybeSingle(),
    supabase
      .from('quiz_results')
      .select('percentage, completed_at')
      .eq('user_id', user.id)
      .eq('track_id', trackId)
      .maybeSingle(),
  ]);

  const res = resultRes.data;
  if (!res || res.percentage < 60) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
        <h1 className="text-xl font-extrabold">الشهادة غير مفتوحة بعد</h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          تحتاج لاجتياز اختبار المسار بنسبة 60% على الأقل لإصدار شهادتك الجامعية الرسمية.
        </p>
        <Link
          href={`/quizzes/${trackId}`}
          className="mt-5 inline-block rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-extrabold text-[var(--accent-ink)]"
        >
          الانتقال إلى اختبار المسار
        </Link>
      </div>
    );
  }

  return (
    <DiplomaCard
      studentName={profileRes.data?.full_name || user.email?.split('@')[0] || 'طالب كود عريش'}
      university={profileRes.data?.university || 'كلية الحاسبات والمعلومات — جامعة العريش'}
      trackTitle={trackRes.data?.title || trackId}
      percentage={res.percentage}
      completedDate={new Date(res.completed_at).toLocaleDateString('ar-EG', {
        timeZone: 'Africa/Cairo',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}
      verifyUrl={`https://codearish-lms.pages.dev/certificates/${trackId}?student=${encodeURIComponent(
        user.id.slice(0, 8)
      )}`}
    />
  );
}
