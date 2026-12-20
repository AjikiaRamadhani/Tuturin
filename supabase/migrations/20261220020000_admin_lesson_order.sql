create or replace function public.swap_lesson_order(p_first text, p_second text) returns void
language plpgsql security definer set search_path = public as $$
declare
  first_row public.lessons%rowtype;
  second_row public.lessons%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengatur urutan pelajaran';
  end if;
  select * into first_row from public.lessons where id = p_first for update;
  select * into second_row from public.lessons where id = p_second for update;
  if first_row.id is null or second_row.id is null then
    raise exception 'Pelajaran tidak ditemukan';
  end if;
  if first_row.goal <> second_row.goal or first_row.level <> second_row.level then
    raise exception 'Urutan hanya bisa diubah dalam tujuan dan level yang sama';
  end if;
  update public.lessons set sort_order = case
    when id = p_first then second_row.sort_order
    when id = p_second then first_row.sort_order
  end
  where id in (p_first, p_second);
end $$;

revoke all on function public.swap_lesson_order(text, text) from public, anon;
grant execute on function public.swap_lesson_order(text, text) to authenticated;
