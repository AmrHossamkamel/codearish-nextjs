import { createClient } from '@/lib/supabase/server';
import { RealtimeInboxClient } from '@/components/inbox/RealtimeInboxClient';

export const dynamic = 'force-dynamic';

export default async function InboxPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [msgRes, subRes] = await Promise.all([
    supabase
      .from('student_inbox')
      .select('id, subject, body, sender_name, status_tag, is_read, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('written_submissions')
      .select('id, track_id, question_text, student_answer, status, admin_score, admin_feedback, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  return (
    <RealtimeInboxClient
      userId={user.id}
      initialMessages={msgRes.data || []}
      initialSubmissions={subRes.data || []}
    />
  );
}
