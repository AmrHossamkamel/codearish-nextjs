import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { HybridQuizRunner, type QuizQuestionItem } from '@/components/quiz/HybridQuizRunner';

export const dynamic = 'force-dynamic';

export default async function TrackQuizPage({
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

  const [tracksRes, questionsRes, bestRes] = await Promise.all([
    supabase.from('tracks').select('id, short_title, title, sort_order').order('sort_order'),
    supabase
      .from('quiz_questions')
      .select('*')
      .eq('track_id', trackId)
      .order('sort_order', { ascending: true }),
    supabase
      .from('quiz_results')
      .select('percentage')
      .eq('user_id', user.id)
      .eq('track_id', trackId)
      .maybeSingle(),
  ]);

  const tracks = tracksRes.data || [];
  const activeTrack = tracks.find((t) => t.id === trackId) || tracks[0];
  const questions: QuizQuestionItem[] = (questionsRes.data || []).map((q) => ({
    ...q,
    options: Array.isArray(q.options) ? (q.options as string[]) : [],
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">الاختبارات التفاعلية والشهادات</h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            اختر مساراً للإجابة على أسئلة التصحيح التلقائي (MCQ) والأسئلة التطبيقية لمراجعة المشرف.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tracks.map((t) => (
            <Link
              key={t.id}
              href={`/quizzes/${t.id}`}
              className={`rounded-lg border px-3.5 py-2 text-xs font-extrabold transition ${
                t.id === trackId
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent)]'
              }`}
            >
              {t.short_title}
            </Link>
          ))}
        </div>
      </div>

      <HybridQuizRunner
        userId={user.id}
        trackId={trackId}
        trackTitle={activeTrack?.title || trackId}
        questions={questions}
        bestPct={bestRes.data?.percentage ?? null}
      />
    </div>
  );
}
