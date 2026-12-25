import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function TrackIndexRedirect({
  params,
}: {
  params: Promise<{ trackId: string }>;
}) {
  const { trackId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: lessons }, { data: done }] = await Promise.all([
    supabase
      .from('lessons')
      .select('id')
      .eq('track_id', trackId)
      .order('sort_order', { ascending: true }),
    user
      ? supabase
          .from('lesson_progress')
          .select('lesson_id')
          .eq('user_id', user.id)
          .eq('track_id', trackId)
      : Promise.resolve({ data: [] }),
  ]);

  const list = lessons || [];
  if (list.length === 0) {
    redirect('/dashboard');
  }
  const doneSet = new Set((done || []).map((r) => r.lesson_id));
  const target = list.find((l) => !doneSet.has(l.id)) || list[0];
  redirect(`/tracks/${trackId}/${target.id}`);
}
