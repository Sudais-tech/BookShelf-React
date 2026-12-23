-- Run this file in Supabase Dashboard > SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now()
);


-- Automatically create a profile row when a new Auth user is registered.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email)
  on conflict (id) do update set
    full_name = excluded.full_name, email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text not null,
  status text not null default 'Want to Read' check (status in ('Reading','Read','Want to Read')),
  rating integer not null default 0 check (rating between 0 and 5),
  note text default '',
  cover_url text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.shelf_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.shelf_settings enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can view own or public books" on public.books;
create policy "Users can view own or public books" on public.books for select to authenticated using (
  auth.uid() = user_id or exists (select 1 from public.shelf_settings s where s.user_id = books.user_id and s.is_public = true)
);
drop policy if exists "Users can add own books" on public.books;
create policy "Users can add own books" on public.books for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update own books" on public.books;
create policy "Users can update own books" on public.books for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete own books" on public.books;
create policy "Users can delete own books" on public.books for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can view shelf settings" on public.shelf_settings;
create policy "Users can view shelf settings" on public.shelf_settings for select to authenticated using (auth.uid() = user_id or is_public = true);
drop policy if exists "Users can manage own shelf settings" on public.shelf_settings;
create policy "Users can manage own shelf settings" on public.shelf_settings for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
