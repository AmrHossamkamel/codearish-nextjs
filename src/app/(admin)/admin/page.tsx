import { createClient } from '@/lib/supabase/server';
import { AdminAnalyticsDashboard } from '@/components/admin/AdminAnalyticsDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminHomePage() {
  const supabase = await createClient();

  const [studentsRes, tracksRes, lessonsRes, videosRes, quizzesRes, pendingRes] = await Promise.all([
    supabase.rpc('get_admin_student_analytics'),
    supabase.from('tracks').select('id, short_title, sort_order').order('sort_order'),
    supabase.from('lessons').select('id, track_id'),
    supabase.from('track_videos').select('id, track_id'),
    supabase.from('quiz_questions').select('id, track_id'),
    supabase
      .from('written_submissions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
  ]);

  const tracks = tracksRes.data || [];
  const lessons = lessonsRes.data || [];
  const videos = videosRes.data || [];
  const quizzes = quizzesRes.data || [];

  const trackStats = tracks.map((t) => ({
    name: t.short_title,
    lessons: lessons.filter((l) => l.track_id === t.id).length,
    videos: videos.filter((v) => v.track_id === t.id).length,
    questions: quizzes.filter((q) => q.track_id === t.id).length,
  }));

  return (
    <AdminAnalyticsDashboard
      students={studentsRes.data || []}
      trackStats={trackStats}
      totals={{
        tracks: tracks.length,
        lessons: lessons.length,
        videos: videos.length,
        questions: quizzes.length,
        pendingReviews: pendingRes.count || 0,
      }}
    />
  );
}
