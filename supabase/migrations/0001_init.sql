-- 0001: 화물차 세차장 지도 첫 DB
-- Supabase 관리 화면 › SQL Editor 에 통째로 붙여 넣고 Run 을 누르면 돼요. (개발용 프로젝트에 먼저, 한 번만)
-- 항목 설명: docs/data-schema.md

create extension if not exists postgis with schema extensions;

-- ───── 정해진 값들 ─────
create type public.ton_class as enum ('t1', 't2_5', 't5', 't8_11', 't25', 'trailer'); -- 작은 차 → 큰 차 순서
create type public.body_type as enum ('cargo', 'box', 'wing', 'dump', 'tank', 'other');
create type public.wash_method as enum ('gate_auto', 'self', 'hand', 'high_pressure');
create type public.verification as enum ('visited', 'phoned', 'owner', 'reported', 'unverified');
create type public.wash_status as enum ('active', 'closed', 'hidden');

-- ───── 운영자 목록 (eatta admin.sql 과 같은 방식) ─────
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "운영자는 운영자 목록 보기" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));
grant select on public.admins to authenticated;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 고친 시각 남기기
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ───── 세차장 ─────
create table public.washes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 100),
  lat double precision not null check (lat between 33 and 39), -- 대한민국 범위
  lng double precision not null check (lng between 124 and 132),
  location extensions.geography(point, 4326)
    generated always as (extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography) stored,
  address text check (char_length(address) <= 200),
  phone text check (char_length(phone) <= 30),
  kakao_place_id text check (char_length(kakao_place_id) <= 30), -- 카카오는 ID·링크만 저장해요
  kakao_place_url text check (char_length(kakao_place_url) <= 300),
  max_ton_class public.ton_class, -- 비어 있으면 모름
  entrance_height_m numeric(3, 2) check (entrance_height_m between 1 and 9),
  entrance_width_m numeric(3, 2) check (entrance_width_m between 1 and 9),
  body_types_allowed public.body_type[] not null default '{}', -- 비어 있으면 모름
  wash_methods public.wash_method[] not null default '{}',
  has_underbody boolean,
  is_24h boolean,
  hours jsonb, -- 요일별 영업시간 (형식은 2단계에서 정해요)
  parking_wait smallint check (parking_wait >= 0),
  payment_methods text[] not null default '{}',
  verification public.verification not null default 'unverified',
  verified_at date,
  is_partner boolean not null default false, -- 세차권 제휴
  status public.wash_status not null default 'active',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index washes_location_idx on public.washes using gist (location);
create index washes_kakao_idx on public.washes (kakao_place_id);
create trigger washes_touch before update on public.washes
  for each row execute function public.touch_updated_at();

alter table public.washes enable row level security;
create policy "누구나 운영 중인 세차장 보기" on public.washes
  for select to anon, authenticated using (status = 'active');
create policy "운영자는 모든 세차장 보기·고치기" on public.washes
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
-- 프로젝트를 만들 때 "새 표에 API 접근 자동 허용"을 껐으므로 표마다 직접 허용해요. (실제로 볼 수 있는 줄은 위 보안 규칙이 정해요)
grant select on public.washes to anon, authenticated;
grant insert, update, delete on public.washes to authenticated;

-- ───── 톤급별 가격 ─────
create table public.wash_prices (
  id bigint generated always as identity primary key,
  wash_id uuid not null references public.washes (id) on delete cascade,
  ton_class public.ton_class not null,
  wash_kind text not null default 'basic' check (char_length(wash_kind) <= 30), -- basic, underbody, full ...
  price_krw integer not null check (price_krw between 0 and 1000000),
  verified_at date,
  unique (wash_id, ton_class, wash_kind)
);
alter table public.wash_prices enable row level security;
create policy "누구나 가격 보기" on public.wash_prices
  for select to anon, authenticated using (
    exists (select 1 from public.washes w where w.id = wash_id and w.status = 'active')
  );
create policy "운영자는 가격 고치기" on public.wash_prices
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select on public.wash_prices to anon, authenticated;
grant insert, update, delete on public.wash_prices to authenticated;

-- ───── 내 주변 세차장 (앱에서 supabase.rpc('washes_nearby', {...}) 로 불러요) ─────
create function public.washes_nearby(p_lat double precision, p_lng double precision, p_radius_m integer default 30000)
returns setof public.washes
language sql
stable
set search_path = ''
as $$
  select w.*
  from public.washes w
  where w.status = 'active'
    and extensions.st_dwithin(
      w.location,
      extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography,
      least(p_radius_m, 200000)
    )
  order by w.location operator(extensions.<->)
    extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography
  limit 300;
$$;
grant execute on function public.washes_nearby(double precision, double precision, integer) to anon, authenticated;

-- 회원 프로필·제보·세차권 표는 2~4단계에서 다음 번호 파일(0002_...)로 추가해요.
