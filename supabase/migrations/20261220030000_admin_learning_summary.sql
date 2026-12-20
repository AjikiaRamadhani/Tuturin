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
    )
  );
end $$;

revoke all on function public.admin_learning_summary() from public, anon;
grant execute on function public.admin_learning_summary() to authenticated;
