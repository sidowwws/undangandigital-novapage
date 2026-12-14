create extension if not exists pgcrypto;

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  title text not null default 'Undangan Pernikahan',
  template_id text not null default 'burgundy-velvet',
  is_published boolean not null default false,
  content jsonb not null default '{}'::jsonb,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rsvp_wishes (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null,
  attendance text not null default 'hadir' check (attendance in ('hadir', 'tidak_hadir', 'ragu')),
  guest_count integer not null default 1,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_invitations_user_id on public.invitations(user_id);
create index if not exists idx_invitations_slug on public.invitations(slug);
create index if not exists idx_rsvp_wishes_invitation_id on public.rsvp_wishes(invitation_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_invitations_updated_at on public.invitations;
create trigger trg_invitations_updated_at
before update on public.invitations
for each row
execute function public.set_updated_at();

grant usage on schema public to anon, authenticated;
grant select on table public.invitations to anon;
grant select, insert, update, delete on table public.invitations to authenticated;
grant select, insert on table public.rsvp_wishes to anon, authenticated;
grant delete on table public.rsvp_wishes to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter table public.invitations enable row level security;
alter table public.rsvp_wishes enable row level security;

drop policy if exists "Public can read published invitations" on public.invitations;
create policy "Public can read published invitations"
on public.invitations
for select
using (is_published = true or auth.uid() = user_id);

drop policy if exists "Users can insert own invitations" on public.invitations;
create policy "Users can insert own invitations"
on public.invitations
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own invitations" on public.invitations;
create policy "Users can update own invitations"
on public.invitations
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own invitations" on public.invitations;
create policy "Users can delete own invitations"
on public.invitations
for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Public can read wishes on published invitations" on public.rsvp_wishes;
create policy "Public can read wishes on published invitations"
on public.rsvp_wishes
for select
using (
  exists (
    select 1
    from public.invitations inv
    where inv.id = rsvp_wishes.invitation_id
      and (inv.is_published = true or inv.user_id = auth.uid())
  )
);

drop policy if exists "Public can submit wishes on published invitations" on public.rsvp_wishes;
create policy "Public can submit wishes on published invitations"
on public.rsvp_wishes
for insert
with check (
  exists (
    select 1
    from public.invitations inv
    where inv.id = rsvp_wishes.invitation_id
      and inv.is_published = true
  )
);

drop policy if exists "Owners can delete wishes on own invitations" on public.rsvp_wishes;
create policy "Owners can delete wishes on own invitations"
on public.rsvp_wishes
for delete
to authenticated
using (
  exists (
    select 1
    from public.invitations inv
    where inv.id = rsvp_wishes.invitation_id
      and inv.user_id = auth.uid()
  )
);

create or replace function public.increment_invitation_view(target_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.invitations
  set views_count = views_count + 1
  where slug = target_slug
    and is_published = true;
end;
$$;

grant execute on function public.increment_invitation_view(text) to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('invitation-media', 'invitation-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view invitation media" on storage.objects;
create policy "Public can view invitation media"
on storage.objects
for select
using (bucket_id = 'invitation-media');

drop policy if exists "Authenticated users can upload invitation media" on storage.objects;
create policy "Authenticated users can upload invitation media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'invitation-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can update own invitation media" on storage.objects;
create policy "Users can update own invitation media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'invitation-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can delete own invitation media" on storage.objects;
create policy "Users can delete own invitation media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'invitation-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);
