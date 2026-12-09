-- ============================================================================
-- Pelagos (OCEANX) — Supabase PostgreSQL + Row-Level Security (RLS) Schema
-- Compatible with Supabase Auth (`auth.users`) & Storage (`ocean-media` bucket)
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Researcher & Explorer Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  role text not null default 'explorer' check (role in ('explorer', 'researcher', 'admin')),
  institution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own non-privileged profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

create policy "Users can insert their initial explorer profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'explorer');

-- 2. Saved Species Bookmarks
create table if not exists public.saved_species (
  user_id uuid not null references public.profiles(id) on delete cascade,
  species_id text not null,
  notes text,
  created_at timestamptz not null default now(),
  primary key (user_id, species_id)
);

alter table public.saved_species enable row level security;

create policy "Users manage own saved species"
  on public.saved_species for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Saved Ocean Locations
create table if not exists public.saved_locations (
  user_id uuid not null references public.profiles(id) on delete cascade,
  location_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, location_id)
);

alter table public.saved_locations enable row level security;

create policy "Users manage own saved locations"
  on public.saved_locations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Saved Expeditions
create table if not exists public.saved_expeditions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  expedition_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, expedition_id)
);

alter table public.saved_expeditions enable row level security;

create policy "Users manage own saved expeditions"
  on public.saved_expeditions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Bookmarked Discoveries
create table if not exists public.bookmarked_discoveries (
  user_id uuid not null references public.profiles(id) on delete cascade,
  discovery_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, discovery_id)
);

alter table public.bookmarked_discoveries enable row level security;

create policy "Users manage own bookmarked discoveries"
  on public.bookmarked_discoveries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Underwater Dive & Exploration History
create table if not exists public.exploration_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  biome_id text not null check (biome_id in ('coral-reef', 'kelp-forest', 'open-ocean', 'polar-ocean', 'deep-sea')),
  location_name text not null,
  max_depth_reached_m integer not null check (max_depth_reached_m >= 0 and max_depth_reached_m <= 11500),
  visited_at timestamptz not null default now()
);

create index if not exists idx_exploration_history_user_visited
  on public.exploration_history (user_id, visited_at desc);

alter table public.exploration_history enable row level security;

create policy "Users manage own exploration history"
  on public.exploration_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Field Observations (Researcher / Admin submissions with moderation status)
create table if not exists public.research_observations (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  expedition_id text,
  species_id text,
  latitude numeric(8,5),
  longitude numeric(8,5),
  depth_m integer check (depth_m >= 0 and depth_m <= 11500),
  summary text not null,
  status text not null default 'draft' check (status in ('draft', 'peer-reviewed', 'published')),
  created_at timestamptz not null default now()
);

alter table public.research_observations enable row level security;

create policy "Published observations are readable by everyone"
  on public.research_observations for select
  using (status = 'published' or auth.uid() = author_id);

create policy "Researchers and admins can insert observations"
  on public.research_observations for insert
  with check (
    auth.uid() = author_id
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('researcher', 'admin')
    )
  );

create policy "Authors can edit their own draft observations"
  on public.research_observations for update
  using (auth.uid() = author_id and status = 'draft')
  with check (auth.uid() = author_id);

-- 8. Media Metadata (Images, 3D GLB/GLTF Specimens, Datasets)
create table if not exists public.media_metadata (
  id uuid primary key default gen_random_uuid(),
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  filename text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 52428800),
  scientific_credit text,
  license text,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.media_metadata enable row level security;

create policy "Public or owner media readable"
  on public.media_metadata for select
  using (is_public = true or auth.uid() = uploader_id);

create policy "Authenticated users upload own media metadata"
  on public.media_metadata for insert
  with check (auth.uid() = uploader_id);

create policy "Owners delete own media metadata"
  on public.media_metadata for delete
  using (auth.uid() = uploader_id);

-- 9. Supabase Storage Bucket & Policies (run inside SQL Editor)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ocean-media',
  'ocean-media',
  false,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'model/gltf-binary', 'model/gltf+json', 'application/pdf', 'text/csv']
)
on conflict (id) do nothing;

create policy "Users can upload media to their own prefix"
  on storage.objects for insert
  with check (
    bucket_id = 'ocean-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can read their own media objects"
  on storage.objects for select
  using (
    bucket_id = 'ocean-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
