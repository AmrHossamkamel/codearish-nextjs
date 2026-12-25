import { Award, Medal, Trophy } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const [{ data: userData }, { data: rows }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.rpc('get_leaderboard'),
  ]);

  const list = rows || [];
  const currentUserId = userData.user?.id;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <Trophy className="h-6 w-6 text-[var(--accent)]" />
          لوحة المتصدرين — جامعة العريش
        </h1>
        <p className="text-xs text-[var(--ink-secondary)]">
          يتم حساب نقاط الخبرة (XP) تلقائياً من إكمال الدروس (+25 XP)، اجتياز التحديات البرمجية (+50 XP)، والشهادات (+100 XP).
        </p>
      </div>

      {/* Top 3 Podium */}
      {list.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {list.slice(0, 3).map((student, idx) => (
            <div
              key={student.user_id}
              className={`rounded-2xl border p-5 text-center ${
                idx === 0
                  ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg-canvas)] text-[var(--accent)]">
                {idx === 0 ? <Trophy className="h-6 w-6" /> : <Medal className="h-6 w-6" />}
              </div>
              <div className="text-xs font-bold text-[var(--ink-muted)]">المركز #{idx + 1}</div>
              <div className="mt-1 text-lg font-extrabold">{student.full_name}</div>
              <div className="text-xs text-[var(--ink-muted)]">{student.university}</div>
              <div className="tnum mt-3 text-2xl font-extrabold text-[var(--accent)]">
                {student.total_xp} XP
              </div>
              <div className="mt-2 flex justify-center gap-3 text-[11px] text-[var(--ink-secondary)]">
                <span>{student.lessons_done} درس</span>
                <span>·</span>
                <span>{student.challenges_solved} تحدٍ</span>
                <span>·</span>
                <span>{student.quizzes_passed} شهادة</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Rankings Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]">
              <th className="px-4 py-3 font-bold">#</th>
              <th className="px-4 py-3 font-bold">الطالب</th>
              <th className="px-4 py-3 font-bold">الدروس</th>
              <th className="px-4 py-3 font-bold">التحديات</th>
              <th className="px-4 py-3 font-bold">الشهادات</th>
              <th className="px-4 py-3 font-bold">نقاط XP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {list.map((s, i) => (
              <tr
                key={s.user_id}
                className={s.user_id === currentUserId ? 'bg-[var(--accent-subtle)]/50' : ''}
              >
                <td className="tnum px-4 py-3 font-extrabold text-[var(--accent)]">{i + 1}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 font-bold">
                    <span>{s.full_name}</span>
                    {s.user_id === currentUserId && (
                      <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--accent-ink)]">
                        أنت
                      </span>
                    )}
                    {s.role === 'admin' && (
                      <span className="rounded bg-[var(--info-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--info)]">
                        مشرف
                      </span>
                    )}
                  </div>
                </td>
                <td className="tnum px-4 py-3">{s.lessons_done}</td>
                <td className="tnum px-4 py-3">{s.challenges_solved}</td>
                <td className="tnum px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-[var(--success)]">
                    <Award className="h-3.5 w-3.5" /> {s.quizzes_passed}
                  </span>
                </td>
                <td className="tnum px-4 py-3 font-extrabold text-[var(--accent)]">{s.total_xp} XP</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
