alter table public.lesson_results
  add column if not exists step_scores jsonb not null default '[]'::jsonb;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'lesson_results'
      and column_name = 'step_scores' and udt_name = '_int4'
  ) then
    alter table public.lesson_results
      alter column step_scores type jsonb using to_jsonb(step_scores);
    alter table public.lesson_results
      alter column step_scores set default '[]'::jsonb;
  end if;
end $$;

create or replace function public.admin_learning_summary() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh melihat ringkasan belajar';
  end if;

  return jsonb_build_object(
    'totals', (
      select jsonb_build_object(
        'learners', count(*) filter (where role = 'learner'),
        'active_learners', count(*) filter (where role = 'learner' and active),
        'published_lessons', (select count(*) from public.lessons where published),
        'draft_lessons', (select count(*) from public.lessons where not published),
        'completion_records', (select count(*) from public.lesson_results),
        'average_mastery', (select round(avg(mastery)::numeric, 0) from public.lesson_results)
      ) from public.profiles
    ),
    'learners', (
      select coalesce(jsonb_agg(to_jsonb(summary)), '[]'::jsonb)
      from (
        select p.id, p.display_name, p.active,
          count(distinct r.lesson_id)::int as completed_lessons,
          count(r.user_id)::int as completion_records,
          round(avg(r.mastery)::numeric, 0) as average_mastery,
          max(r.day) as last_active
        from public.profiles p
        left join public.lesson_results r on r.user_id = p.id
        where p.role = 'learner'
        group by p.id, p.display_name, p.active
        order by max(r.day) desc nulls last, p.display_name
        limit 20
      ) summary
    ),
    'lessons_to_review', (
      select coalesce(jsonb_agg(to_jsonb(summary)), '[]'::jsonb)
      from (
        select l.id, l.title, l.level, l.goal,
          count(r.user_id)::int as completion_records,
          round(avg(r.mastery)::numeric, 0) as average_mastery,
          max(r.day) as last_completed
        from public.lessons l
        join public.lesson_results r on r.lesson_id = l.id
        group by l.id, l.title, l.level, l.goal
        order by avg(r.mastery) asc, count(r.user_id) desc
        limit 10
      ) summary
    ),
    'questions_to_review', (
      select coalesce(jsonb_agg(to_jsonb(summary)), '[]'::jsonb)
      from (
        select l.id as lesson_id, l.title as lesson_title, (scores.item ->> 'position')::int as position,
          scores.item ->> 'en' as en, scores.item ->> 'id' as id_text,
          count(*)::int as responses,
          round(avg((scores.item ->> 'score')::numeric), 0) as average_score
        from public.lesson_results r
        cross join lateral jsonb_array_elements(r.step_scores) as scores(item)
        join public.lessons l on l.id = r.lesson_id
        where jsonb_typeof(scores.item) = 'object'
          and scores.item ? 'position' and scores.item ? 'score'
          and scores.item ? 'en' and scores.item ? 'id'
        group by l.id, l.title, (scores.item ->> 'position')::int, scores.item ->> 'en', scores.item ->> 'id'
        having count(*) >= 2
        order by avg((scores.item ->> 'score')::numeric) asc, count(*) desc
        limit 12
      ) summary
    )
  );
end $$;

revoke all on function public.admin_learning_summary() from public, anon;
grant execute on function public.admin_learning_summary() to authenticated;
