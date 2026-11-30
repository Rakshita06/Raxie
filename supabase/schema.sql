-- Schema INFERRED from the app's queries (the original SQL was not in the repo).
-- Compare against your live Supabase project before applying anything.

-- Profiles: one row per auth user. `username` is the name shown in the app.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  is_admin boolean not null default false
);

-- Create the profile automatically on sign up (username comes from signUp metadata).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper used by policies (security definer avoids recursive RLS on profiles).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- One JSON document per user per feature.
do $$
declare t text;
begin
  foreach t in array array[
    'journal', 'habits', 'yearly_planning', 'bucket_list', 'monthly_reflection',
    'weekly_planner', 'yearly_reflection', 'my_space', 'gym', 'money_management'
  ] loop
    execute format($f$
      create table if not exists public.%I (
        user_id uuid primary key references auth.users (id) on delete cascade,
        data jsonb not null default '{}'::jsonb,
        updated_at timestamptz not null default now()
      )$f$, t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format($f$
      create policy "own rows" on public.%I for all
        using (user_id = auth.uid() or public.is_admin())
        with check (user_id = auth.uid() or public.is_admin())$f$, t);
  end loop;
end $$;

alter table public.profiles enable row level security;
drop policy if exists "read own or admin" on public.profiles;
create policy "read own or admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
-- No update policy on purpose: users must not be able to set is_admin themselves.
