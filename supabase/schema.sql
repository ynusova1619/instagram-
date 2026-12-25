-- socially MVP schema
-- As requested, RLS is intentionally NOT enabled on these application tables.
-- WARNING: with RLS disabled, anon-key API users can read/write exposed tables.
-- Never deploy this configuration with real user data. Enable and test RLS policies first.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar_url text,
  bio text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_username_lower_uidx on public.profiles (lower(username));

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  image_url text not null,
  caption text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_user_created_at_idx on public.posts (user_id, created_at desc);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint likes_user_post_unique unique (user_id, post_id)
);
create index if not exists likes_post_id_idx on public.likes (post_id);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_created_at_idx on public.comments (post_id, created_at asc);
create index if not exists comments_user_id_idx on public.comments (user_id);

create table if not exists public.saved_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint saved_posts_user_post_unique unique (user_id, post_id)
);
create index if not exists saved_posts_user_created_at_idx on public.saved_posts (user_id, created_at desc);

-- Keep app-created profiles tied to the authenticated user; the trigger also
-- works when email confirmation delays creation of an auth session.
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_username text;
begin
  requested_username := lower(coalesce(new.raw_user_meta_data ->> 'username', 'user_' || left(new.id::text, 8)));
  insert into public.profiles (id, username)
  values (new.id, requested_username)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.handle_new_user_profile();

-- Public image reads; writes/deletes require an authenticated user and a storage
-- path whose first folder is that user's auth UUID. Storage policies are separate
-- from the explicitly disabled public-table RLS above.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('posts', 'posts', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view socially images" on storage.objects;
create policy "Public can view socially images" on storage.objects
for select to public using (bucket_id in ('posts', 'avatars'));

drop policy if exists "Users upload own socially images" on storage.objects;
create policy "Users upload own socially images" on storage.objects
for insert to authenticated
with check (bucket_id in ('posts', 'avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users delete own socially images" on storage.objects;
create policy "Users delete own socially images" on storage.objects
for delete to authenticated
using (bucket_id in ('posts', 'avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);
