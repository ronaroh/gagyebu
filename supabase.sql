-- 나만의 가계부 · Supabase 설정
-- Supabase 대시보드 → SQL Editor → New query 에 전체를 붙여 넣고 Run 하세요. (한 번만)

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  code text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
  sms_token text unique not null default replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-',''),
  created_at timestamptz not null default now()
);
create table if not exists public.members (
  user_id uuid not null references auth.users(id) on delete cascade,
  hh uuid not null references public.households(id) on delete cascade,
  primary key (user_id, hh)
);
create table if not exists public.docs (
  hh uuid not null references public.households(id) on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (hh, id)
);
create table if not exists public.inbox (
  n bigserial primary key,
  hh uuid not null references public.households(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists inbox_hh on public.inbox(hh);

alter table public.households enable row level security;
alter table public.members enable row level security;
alter table public.docs enable row level security;
alter table public.inbox enable row level security;

create or replace function public.my_hh() returns setof uuid
language sql stable security definer set search_path = public as
$$ select hh from public.members where user_id = auth.uid() $$;

drop policy if exists hh_read on public.households;
create policy hh_read on public.households for select to authenticated using (id in (select public.my_hh()));
drop policy if exists mem_read on public.members;
create policy mem_read on public.members for select to authenticated using (hh in (select public.my_hh()));
drop policy if exists docs_all on public.docs;
create policy docs_all on public.docs for all to authenticated
  using (hh in (select public.my_hh())) with check (hh in (select public.my_hh()));
drop policy if exists inbox_rw on public.inbox;
create policy inbox_rw on public.inbox for select to authenticated using (hh in (select public.my_hh()));
drop policy if exists inbox_del on public.inbox;
create policy inbox_del on public.inbox for delete to authenticated using (hh in (select public.my_hh()));

-- 로그인한 사람의 가계부를 돌려주고, 없으면 새로 만들어요
create or replace function public.my_household() returns public.households
language plpgsql security definer set search_path = public as $$
declare h public.households;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select x.* into h from public.households x join public.members m on m.hh = x.id
   where m.user_id = auth.uid() order by x.created_at limit 1;
  if h.id is null then
    insert into public.households default values returning * into h;
    insert into public.members(user_id, hh) values (auth.uid(), h.id);
  end if;
  return h;
end $$;

-- 배우자의 초대 코드로 같은 가계부에 들어가요 (내 빈 가계부는 정리)
create or replace function public.join_household(p_code text) returns public.households
language plpgsql security definer set search_path = public as $$
declare h public.households;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into h from public.households where code = upper(trim(p_code));
  if h.id is null then raise exception 'code not found'; end if;
  delete from public.households x where x.id in (select hh from public.members where user_id = auth.uid())
    and x.id <> h.id and not exists (select 1 from public.docs d where d.hh = x.id)
    and (select count(*) from public.members m where m.hh = x.id) = 1;
  delete from public.members where user_id = auth.uid() and hh <> h.id;
  insert into public.members(user_id, hh) values (auth.uid(), h.id) on conflict do nothing;
  return h;
end $$;

-- 아이폰 단축어가 결제 문자를 보내는 곳 (로그인 없이 토큰으로)
create or replace function public.add_sms(token text, body text) returns text
language plpgsql security definer set search_path = public as $$
declare hid uuid;
begin
  select id into hid from public.households where sms_token = token;
  if hid is null then raise exception 'bad token'; end if;
  if coalesce(length(body),0) = 0 or length(body) > 2000 then raise exception 'bad body'; end if;
  insert into public.inbox(hh, body) values (hid, body);
  return 'ok';
end $$;

-- 단축어 토큰을 새로 발급 (유출됐을 때)
create or replace function public.rotate_sms_token() returns text
language plpgsql security definer set search_path = public as $$
declare t text := replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
begin
  update public.households set sms_token = t where id in (select public.my_hh());
  return t;
end $$;

revoke all on function public.my_household() from public, anon;
revoke all on function public.join_household(text) from public, anon;
revoke all on function public.rotate_sms_token() from public, anon;
revoke all on function public.my_hh() from public, anon;
grant execute on function public.my_household() to authenticated;
grant execute on function public.join_household(text) to authenticated;
grant execute on function public.rotate_sms_token() to authenticated;
grant execute on function public.my_hh() to authenticated;
grant execute on function public.add_sms(text, text) to anon, authenticated;

-- 다른 기기에서 바뀐 내용이 바로 보이게
do $$ begin
  alter publication supabase_realtime add table public.docs, public.inbox;
exception when others then null; end $$;
