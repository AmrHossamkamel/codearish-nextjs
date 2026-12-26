alter table public.lesson_progress
  drop constraint if exists lesson_progress_track_id_check,
  add constraint lesson_progress_track_id_fkey
    foreign key (track_id) references public.tracks(id) on delete cascade;

alter table public.quiz_results
  drop constraint if exists quiz_results_track_id_check,
  add constraint quiz_results_track_id_fkey
    foreign key (track_id) references public.tracks(id) on delete cascade;
