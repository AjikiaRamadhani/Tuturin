-- Tuturin: skema database Supabase.
-- Jalankan sekali di Supabase Dashboard > SQL Editor (seluruh isi file ini), lalu jalankan seed.sql.
-- Aman dijalankan ulang: memakai "if not exists" dan "create or replace".

-- ============ Tabel ============

create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text not null,
  display_name text,
  avatar_path  text,
  role         text not null default 'learner' check (role in ('learner', 'admin')),
  active       boolean not null default true,
  level        text check (level in ('pemula', 'menengah', 'mahir')),
  goal         text check (goal in ('percakapan', 'karier', 'perjalanan', 'ujian')),
  target       int  check (target between 1 and 3),
  created_at   timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar_path text;

create table if not exists public.lessons (
  id          text primary key check (id ~ '^[a-z0-9-]+$'),
  level       text not null check (level in ('pemula', 'menengah', 'mahir')),
  goal        text not null check (goal in ('percakapan', 'karier', 'perjalanan', 'ujian')),
  title       text not null check (length(trim(title)) > 0),
  minutes     int  not null default 4 check (minutes between 1 and 60),
  objectives  text[] not null check (array_length(objectives, 1) between 1 and 5),
  content     jsonb not null default '{}'::jsonb,
  published   boolean not null default false,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.lessons add column if not exists content jsonb not null default '{}'::jsonb;

update public.lessons
set content = (content #>> '{}')::jsonb
where jsonb_typeof(content) = 'string'
  and (content #>> '{}') like '{%';

create table if not exists public.lesson_steps (
  lesson_id text not null references public.lessons (id) on delete cascade,
  position  int  not null check (position >= 0),
  en        text not null check (length(trim(en)) > 0),
  id_text   text not null check (length(trim(id_text)) > 0),
  primary key (lesson_id, position)
);

-- Riwayat selesai per pengguna. lesson_id sengaja tanpa foreign key agar riwayat tetap ada
-- kalau admin menghapus pelajaran.
create table if not exists public.lesson_results (
  user_id    uuid not null references auth.users (id) on delete cascade,
  lesson_id  text not null,
  day        date not null,
  mastery    int  not null check (mastery between 0 and 100),
  seconds    int  not null check (seconds >= 0),
  step_scores jsonb not null default '[]'::jsonb check (jsonb_typeof(step_scores) = 'array'),
  created_at timestamptz not null default now(),
  primary key (user_id, lesson_id, day)
);

create table if not exists public.streaks (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  last_day date,
  count    int not null default 0 check (count >= 0)
);

alter table public.lesson_results add column if not exists step_scores jsonb not null default '[]'::jsonb;

create table if not exists public.saved_vocab (
  user_id    uuid not null references auth.users (id) on delete cascade,
  en         text not null,
  id_text    text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, en)
);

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

-- Foto profil privat; setiap akun hanya dapat membaca dan mengelola foldernya sendiri.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ============ Fungsi bantu ============

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and active)
$$;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active)
$$;

-- Profil dibuat otomatis saat ada akun baru. Peran awal selalu learner.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1)));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Pelajar tidak boleh mengubah peran, status, atau email sendiri. Admin terakhir tidak boleh hilang.
-- (auth.uid() kosong saat dijalankan dari SQL Editor, jadi pengaturan admin pertama lewat SQL tetap bisa.)
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role or new.active is distinct from old.active
       or new.email is distinct from old.email or new.id is distinct from old.id then
      raise exception 'Tidak boleh mengubah peran, status, atau email';
    end if;
  end if;
  if old.role = 'admin' and old.active and (new.role <> 'admin' or not new.active)
     and (select count(*) from public.profiles where role = 'admin' and active) <= 1 then
    raise exception 'Tidak boleh menghapus atau menonaktifkan admin terakhir';
  end if;
  return new;
end $$;

drop trigger if exists protect_profile_trg on public.profiles;
create trigger protect_profile_trg before update on public.profiles
  for each row execute function public.protect_profile();

create or replace function public.touch_lesson() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists touch_lesson_trg on public.lessons;
create trigger touch_lesson_trg before update on public.lessons
  for each row execute function public.touch_lesson();

create or replace function public.touch_learning_goal() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists touch_learning_goal_trg on public.learning_goals;
create trigger touch_learning_goal_trg before update on public.learning_goals
  for each row execute function public.touch_learning_goal();

-- ============ Aturan akses (Row Level Security) ============

alter table public.profiles       enable row level security;
alter table public.lessons        enable row level security;
alter table public.lesson_steps   enable row level security;
alter table public.lesson_results enable row level security;
alter table public.streaks        enable row level security;
alter table public.saved_vocab    enable row level security;
alter table public.learning_goals enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid() and public.is_active()) with check (id = auth.uid());

drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists lessons_select on public.lessons;
create policy lessons_select on public.lessons for select to authenticated
  using (public.is_active() and (published or public.is_admin()));

drop policy if exists lessons_admin on public.lessons;
create policy lessons_admin on public.lessons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists steps_select on public.lesson_steps;
create policy steps_select on public.lesson_steps for select to authenticated
  using (public.is_active() and exists (select 1 from public.lessons l where l.id = lesson_id));

drop policy if exists steps_admin on public.lesson_steps;
create policy steps_admin on public.lesson_steps for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists results_own on public.lesson_results;
create policy results_own on public.lesson_results for all to authenticated
  using (user_id = auth.uid() and public.is_active()) with check (user_id = auth.uid() and public.is_active());

drop policy if exists results_admin_read on public.lesson_results;
create policy results_admin_read on public.lesson_results for select to authenticated
  using (public.is_admin());

drop policy if exists streaks_own on public.streaks;
create policy streaks_own on public.streaks for all to authenticated
  using (user_id = auth.uid() and public.is_active()) with check (user_id = auth.uid() and public.is_active());

drop policy if exists vocab_own on public.saved_vocab;
create policy vocab_own on public.saved_vocab for all to authenticated
  using (user_id = auth.uid() and public.is_active()) with check (user_id = auth.uid() and public.is_active());

drop policy if exists learning_goals_read on public.learning_goals;
create policy learning_goals_read on public.learning_goals for select to authenticated
  using (active or public.is_admin());
drop policy if exists learning_goals_admin_insert on public.learning_goals;
create policy learning_goals_admin_insert on public.learning_goals for insert to authenticated
  with check (public.is_admin());
drop policy if exists learning_goals_admin_update on public.learning_goals;
create policy learning_goals_admin_update on public.learning_goals for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists avatars_public_read on storage.objects;
drop policy if exists avatars_read_own on storage.objects;
create policy avatars_read_own on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());

drop policy if exists avatars_insert_own on storage.objects;
create policy avatars_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());

drop policy if exists avatars_update_own on storage.objects;
create policy avatars_update_own on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active())
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());

drop policy if exists avatars_delete_own on storage.objects;
create policy avatars_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke delete on public.learning_goals from authenticated;
grant select, insert, update on public.learning_goals to authenticated;
revoke all on all tables in schema public from anon;

-- ============ RPC ============

-- Admin menyimpan pelajaran beserta langkahnya dalam satu transaksi.
-- p: { id, level, goal, title, minutes, objectives: [..], content: {...}, published, sort_order, steps: [{en, id}] }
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
    objectives = excluded.objectives, content = excluded.content, published = excluded.published, sort_order = excluded.sort_order;

  delete from public.lesson_steps where lesson_id = lid;
  for step in select * from jsonb_array_elements(p -> 'steps') loop
    insert into public.lesson_steps (lesson_id, position, en, id_text)
    values (lid, pos, step ->> 'en', step ->> 'id');
    pos := pos + 1;
  end loop;
  return lid;
end $$;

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

create or replace function public.admin_learning_summary() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh melihat ringkasan belajar';
  end if;

  return jsonb_build_object(
    'totals', (
      select jsonb_build_object(
        'learners', (select count(*) from public.profiles p join auth.users u on u.id = p.id where p.role = 'learner' and u.email_confirmed_at is not null),
        'active_learners', (select count(*) from public.profiles p join auth.users u on u.id = p.id where p.role = 'learner' and p.active and u.email_confirmed_at is not null),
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
        join auth.users u on u.id = p.id and u.email_confirmed_at is not null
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

create or replace function public.admin_list_users()
returns table (id uuid, email text, display_name text, role text, active boolean, created_at timestamptz)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh melihat daftar pengguna';
  end if;
  return query
    select p.id, p.email, p.display_name, p.role, p.active, p.created_at
    from public.profiles p
    join auth.users u on u.id = p.id
    where u.email_confirmed_at is not null
    order by p.created_at desc;
end $$;

-- Pengguna menghapus akunnya sendiri beserta semua datanya.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then
    raise exception 'Belum masuk';
  end if;
  if public.is_admin() and (select count(*) from public.profiles where role = 'admin' and active) <= 1 then
    raise exception 'Admin terakhir tidak boleh menghapus akunnya';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.save_lesson(jsonb) from public, anon;
revoke all on function public.swap_lesson_order(text, text) from public, anon;
revoke all on function public.admin_learning_summary() from public, anon;
revoke all on function public.admin_list_users() from public, anon;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.save_lesson(jsonb) to authenticated;
grant execute on function public.swap_lesson_order(text, text) to authenticated;
grant execute on function public.admin_learning_summary() to authenticated;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.delete_my_account() to authenticated;
