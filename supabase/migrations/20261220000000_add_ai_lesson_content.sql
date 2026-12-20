alter table public.lessons
  add column if not exists content jsonb not null default '{}'::jsonb;

-- Perbaiki konten lama yang mungkin tersimpan sebagai string JSON di kolom jsonb.
update public.lessons
set content = (content #>> '{}')::jsonb
where jsonb_typeof(content) = 'string'
  and (content #>> '{}') like '{%';

create or replace function public.save_lesson(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  lid text := p ->> 'id';
  step jsonb;
  pos int := 0;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh menyimpan pelajaran';
  end if;
  if jsonb_typeof(p -> 'steps') is distinct from 'array' or jsonb_array_length(p -> 'steps') < 1 then
    raise exception 'Pelajaran harus punya minimal satu langkah';
  end if;

  insert into public.lessons (id, level, goal, title, minutes, objectives, content, published, sort_order)
  values (lid, p ->> 'level', p ->> 'goal', p ->> 'title', coalesce((p ->> 'minutes')::int, 4),
          array(select jsonb_array_elements_text(p -> 'objectives')),
          case when jsonb_typeof(p -> 'content') = 'string' then (p ->> 'content')::jsonb
               else coalesce(p -> 'content', '{}'::jsonb) end,
          coalesce((p ->> 'published')::boolean, false), coalesce((p ->> 'sort_order')::int, 0))
  on conflict (id) do update set
    level = excluded.level, goal = excluded.goal, title = excluded.title, minutes = excluded.minutes,
    objectives = excluded.objectives, content = excluded.content,
    published = excluded.published, sort_order = excluded.sort_order;

  delete from public.lesson_steps where lesson_id = lid;
  for step in select * from jsonb_array_elements(p -> 'steps') loop
    insert into public.lesson_steps (lesson_id, position, en, id_text)
    values (lid, pos, step ->> 'en', step ->> 'id');
    pos := pos + 1;
  end loop;
  return lid;
end $$;

revoke all on function public.save_lesson(jsonb) from public, anon;
grant execute on function public.save_lesson(jsonb) to authenticated;
