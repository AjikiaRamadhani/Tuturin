create table if not exists public.learning_goals (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  label text not null check (length(trim(label)) between 2 and 60),
  icon text not null default 'flag-outline',
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.learning_goals (id, label, icon, sort_order) values
  ('percakapan', 'Percakapan harian', 'chatbubble-ellipses-outline', 1),
  ('karier', 'Karier', 'briefcase-outline', 2),
  ('perjalanan', 'Perjalanan', 'airplane-outline', 3),
  ('ujian', 'Ujian', 'school-outline', 4)
on conflict (id) do nothing;

alter table public.profiles drop constraint if exists profiles_goal_check;
alter table public.lessons drop constraint if exists lessons_goal_check;

alter table public.learning_goals enable row level security;
drop policy if exists learning_goals_read on public.learning_goals;
create policy learning_goals_read on public.learning_goals for select to authenticated
  using (active or public.is_admin());
drop policy if exists learning_goals_admin_insert on public.learning_goals;
create policy learning_goals_admin_insert on public.learning_goals for insert to authenticated
  with check (public.is_admin());
drop policy if exists learning_goals_admin_update on public.learning_goals;
create policy learning_goals_admin_update on public.learning_goals for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
revoke delete on public.learning_goals from authenticated;
grant select, insert, update on public.learning_goals to authenticated;
revoke all on public.learning_goals from anon;

create or replace function public.touch_learning_goal() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists touch_learning_goal_trg on public.learning_goals;
create trigger touch_learning_goal_trg before update on public.learning_goals
  for each row execute function public.touch_learning_goal();
