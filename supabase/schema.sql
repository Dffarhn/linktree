-- Jalankan di Supabase SQL Editor, proyek thfzunbyofuoioaspkzi.
-- Satu proyek Supabase dipakai bersama aplikasi "coffee". Objek khusus linktree memakai awalan lt_.

begin;

create table public.lt_admins (
  user_id uuid constraint lt_admins_pkey primary key
    constraint lt_admins_user_id_fkey references auth.users(id) on delete cascade
);
alter table public.lt_admins enable row level security;

create function public.lt_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.lt_admins where user_id = (select auth.uid()));
$$;

create table public.lt_links (
  id uuid constraint lt_links_pkey primary key default gen_random_uuid(),
  group_name text not null,
  label text not null constraint lt_links_label_check check (char_length(label) between 1 and 60),
  description text constraint lt_links_description_check check (char_length(description) <= 100),
  label_en text constraint lt_links_label_en_check check (label_en is null or char_length(label_en) between 1 and 60),
  description_en text constraint lt_links_description_en_check check (description_en is null or char_length(description_en) <= 100),
  group_name_en text constraint lt_links_group_name_en_check check (group_name_en is null or char_length(group_name_en) between 1 and 60),
  url text not null constraint lt_links_url_check
    check (url ~ '^(https://|mailto:)' or (url = 'TODO' and not is_active)),
  position int not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.lt_clicks (
  id bigint generated always as identity constraint lt_clicks_pkey primary key,
  link_id uuid not null constraint lt_clicks_link_id_fkey references public.lt_links(id) on delete cascade,
  referrer_host text constraint lt_clicks_referrer_host_check check (char_length(referrer_host) <= 100),
  device text constraint lt_clicks_device_check check (device in ('mobile','desktop')),
  created_at timestamptz not null default now()
);
create index lt_clicks_link_time on public.lt_clicks (link_id, created_at desc);
create index lt_clicks_created_at on public.lt_clicks (created_at desc);
create index lt_links_position on public.lt_links (position, created_at);

alter table public.lt_links enable row level security;
alter table public.lt_clicks enable row level security;

create policy "lt_links_public_read" on public.lt_links for select
  using (is_active or (select public.lt_is_admin()));
create policy "lt_links_admin_write" on public.lt_links for all to authenticated
  using ((select public.lt_is_admin())) with check ((select public.lt_is_admin()));

create policy "lt_clicks_record" on public.lt_clicks for insert to anon, authenticated
  with check (exists (select 1 from public.lt_links l where l.id = link_id and l.is_active));
create policy "lt_clicks_admin_read" on public.lt_clicks for select to authenticated
  using ((select public.lt_is_admin()));

create view public.lt_click_stats with (security_invoker = true) as
  select c.link_id,
    count(*) filter (where c.created_at > now() - interval '7 days') as clicks_7d,
    count(*) filter (where c.created_at > now() - interval '30 days') as clicks_30d,
    coalesce((
      select jsonb_agg(jsonb_build_object('referrer_host', r.referrer_host, 'clicks', r.clicks)
        order by r.clicks desc, r.referrer_host)
      from (
        select r0.referrer_host, count(*) as clicks
        from public.lt_clicks r0
        where r0.link_id = c.link_id and r0.created_at > now() - interval '30 days'
        group by r0.referrer_host
      ) r
    ), '[]'::jsonb) as referrers_30d
  from public.lt_clicks c
  group by c.link_id;

create function public.lt_move_link(p_id uuid, p_direction text) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  current_link public.lt_links%rowtype;
  neighbor public.lt_links%rowtype;
  ids uuid[];
  idx int;
  target int;
begin
  if not public.lt_is_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  if p_direction is null or p_direction not in ('up', 'down') then
    raise exception 'Arah tidak valid' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtext('lt_move_link'));

  -- Pastikan setiap link memiliki posisi unik tanpa mengubah urutan.
  if exists (select 1 from public.lt_links group by position having count(*) > 1) then
    update public.lt_links l set position = o.ord::int
    from (select id, row_number() over (order by position, created_at, id) as ord from public.lt_links) o
    where l.id = o.id;
  end if;

  select * into current_link from public.lt_links where id = p_id;
  if not found then
    raise exception 'Link tidak ditemukan' using errcode = 'P0002';
  end if;

  select array_agg(id order by position, created_at, id) into ids
  from public.lt_links
  where group_name = current_link.group_name and is_featured = current_link.is_featured;

  idx := array_position(ids, p_id);
  target := case when p_direction = 'up' then idx - 1 else idx + 1 end;
  if target < 1 or target > array_length(ids, 1) then
    return;
  end if;

  select * into neighbor from public.lt_links where id = ids[target];
  update public.lt_links
  set position = case when id = current_link.id then neighbor.position else current_link.position end
  where id in (current_link.id, neighbor.id);
end;
$$;

revoke all on public.lt_admins, public.lt_links, public.lt_clicks, public.lt_click_stats from anon, authenticated;
grant select on public.lt_links to anon;
grant select, insert, update, delete on public.lt_links to authenticated;
grant insert (link_id, referrer_host, device) on public.lt_clicks to anon, authenticated;
grant select on public.lt_clicks, public.lt_click_stats to authenticated;

revoke all on function public.lt_is_admin() from public;
grant execute on function public.lt_is_admin() to anon, authenticated;
revoke all on function public.lt_move_link(uuid, text) from public, anon;
grant execute on function public.lt_move_link(uuid, text) to authenticated;

commit;

-- Setelah membuat user admin di Authentication > Users (matikan "Allow new users to sign up"):
-- insert into public.lt_admins (user_id) values ('<uuid-user>') on conflict do nothing;
