-- Phase 4: posts + image storage
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  body_md text not null default '',
  image_urls text[] not null default '{}',
  tags text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists posts_published_idx on posts (published, created_at desc);

alter table posts enable row level security;

-- Anyone may read published posts; all writes go through server routes.
create policy "public read published posts" on posts
  for select using (published = true);

-- Public bucket for post images (uploads happen server-side only)
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do nothing;
