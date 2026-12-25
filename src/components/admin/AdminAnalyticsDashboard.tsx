'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

export interface StudentAnalyticsRow {
  user_id: string;
  full_name: string;
  email: string;
  university: string;
  role: string;
  preferred_track: string;
  lessons_done: number;
  challenges_solved: number;
  quizzes_passed: number;
  avg_quiz_pct: number;
  snippets_count: number;
  total_xp: number;
  joined_at: string;
}

interface AdminAnalyticsDashboardProps {
  students: StudentAnalyticsRow[];
  trackStats: Array<{ name: string; lessons: number; videos: number; questions: number }>;
  totals: { tracks: number; lessons: number; videos: number; questions: number; pendingReviews: number };
}

export function AdminAnalyticsDashboard({
  students,
  trackStats,
  totals,
}: AdminAnalyticsDashboardProps) {
  function exportCsv() {
    const header = [
      'الاسم',
      'البريد',
      'الدور',
      'المسار المفضل',
      'الدروس المكتملة',
      'التحديات',
      'الشهادات',
      'متوسط الاختبارات %',
      'نقاط XP',
    ];
    const rows = students.map((s) => [
      `"${(s.full_name || '').replace(/"/g, '""')}"`,
      `"${(s.email || '').replace(/"/g, '""')}"`,
      s.role,
      s.preferred_track,
      s.lessons_done,
      s.challenges_solved,
      s.quizzes_passed,
      s.avg_quiz_pct,
      s.total_xp,
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codearish-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('تم تصدير كشف الطلاب بصيغة CSV بنجاح');
  }

  const topChartData = students.slice(0, 8).map((s) => ({
    name: s.full_name.split(' ')[0] || 'طالب',
    xp: s.total_xp,
    lessons: s.lessons_done,
  }));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: 'المسارات', value: totals.tracks, color: 'text-[var(--accent)]' },
          { label: 'الدروس المنشورة', value: totals.lessons, color: 'text-[var(--ink-primary)]' },
          { label: 'فيديوهات الاستوديو', value: totals.videos, color: 'text-[var(--info)]' },
          { label: 'بنك الأسئلة', value: totals.questions, color: 'text-[var(--success)]' },
          { label: 'إجابات بانتظار المراجعة', value: totals.pendingReviews, color: 'text-[var(--danger)]' },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          >
            <div className="text-xs text-[var(--ink-muted)]">{k.label}</div>
            <div className={`tnum mt-1 text-2xl font-extrabold ${k.color}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-4 text-sm font-extrabold">توزيع المحتوى حسب المسار (فيديوهات / دروس / أسئلة)</h2>
          <div className="ltr h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trackStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14171F',
                    border: '1px solid rgba(245,166,35,0.4)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="videos" name="الفيديوهات" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lessons" name="الدروس" fill="#F5A623" radius={[4, 4, 0, 0]} />
                <Bar dataKey="questions" name="الأسئلة" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-4 text-sm font-extrabold">أعلى الطلاب نشاطاً ونقاط خبرة (XP)</h2>
          <div className="ltr h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14171F',
                    border: '1px solid rgba(245,166,35,0.4)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="xp" name="نقاط XP" fill="#F5A623" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full Student Analytics Table + CSV Export */}
      <div className="overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] p-4">
          <h2 className="text-sm font-extrabold">كشف الطلاب والتقدم الشامل ({students.length})</h2>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
          >
            <Download className="h-3.5 w-3.5" />
            تصدير كشف CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]">
                <th className="px-4 py-3 font-bold">الطالب</th>
                <th className="px-4 py-3 font-bold">البريد</th>
                <th className="px-4 py-3 font-bold">الدور</th>
                <th className="px-4 py-3 font-bold">الدروس</th>
                <th className="px-4 py-3 font-bold">التحديات</th>
                <th className="px-4 py-3 font-bold">متوسط الاختبار</th>
                <th className="px-4 py-3 font-bold">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {students.map((s) => (
                <tr key={s.user_id}>
                  <td className="px-4 py-3 font-bold">{s.full_name}</td>
                  <td className="font-mono-code ltr px-4 py-3 text-[var(--ink-muted)]">{s.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        s.role === 'admin'
                          ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                          : 'bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {s.role}
                    </span>
                  </td>
                  <td className="tnum px-4 py-3">{s.lessons_done}</td>
                  <td className="tnum px-4 py-3">{s.challenges_solved}</td>
                  <td className="tnum px-4 py-3">{s.avg_quiz_pct}%</td>
                  <td className="tnum px-4 py-3 font-extrabold text-[var(--accent)]">{s.total_xp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
