-- ファクトマップ Supabase スキーマ v1.0（本番移植設計_NextJS.md §2 準拠）
-- 使い方：Supabaseダッシュボード → SQL Editor → 貼り付けて Run（1回だけ）
-- 思想：events/maps は全公開（事実は無料・平等）／users系は本人のみ（RLS）／課金の正はStripe

-- ========== コンテンツ（全公開・事実は無料の魂） ==========

create table if not exists events (
  slug text primary key,
  headline text not null,
  neutral_headline text,
  time timestamptz,
  independent_sources int not null default 1,
  has_primary boolean not null default false,
  members jsonb not null default '[]',
  lang text default 'ja',
  updated_at timestamptz not null default now()
);

create table if not exists maps (
  slug text primary key,
  headline text not null,
  issue text,
  stasis text,
  facts jsonb not null default '[]',
  positions jsonb not null default '[]',
  consensus text,
  note text,
  audit jsonb,
  links jsonb not null default '[]',
  sources jsonb not null default '[]',
  independent_sources int not null default 1,
  built_at timestamptz not null default now()
);

-- 翻訳・中立見出しキャッシュ（同じテキストに二度APIを使わない＝無料枠の生命線）
create table if not exists translations (
  orig_text text primary key,
  ja_text text not null,
  kind text not null default 'translate',  -- translate | neutralize
  created_at timestamptz not null default now()
);

-- ========== 会員（本人のみ・RLS） ==========

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  referral_code text unique,
  referred_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text,
  status text not null default 'none',   -- none | trialing | active | canceled | past_due
  trial_end timestamptz,
  free_months_left int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists referrals (
  id bigint generated always as identity primary key,
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referee_id uuid not null references auth.users(id) on delete cascade,
  granted_month boolean not null default false,
  created_at timestamptz not null default now(),
  unique (referrer_id, referee_id)
);

-- ========== RLS（行レベルセキュリティ） ==========

alter table events enable row level security;
alter table maps enable row level security;
alter table translations enable row level security;
alter table profiles enable row level security;
alter table subscriptions enable row level security;
alter table referrals enable row level security;

-- コンテンツは誰でも読める（未ログイン含む＝事実は無料・平等アクセス）
create policy "events_public_read" on events for select using (true);
create policy "maps_public_read" on maps for select using (true);
create policy "translations_public_read" on translations for select using (true);

-- 会員データは本人だけ読める（書き込みはサーバー側 service_role のみ＝クライアントから書けない）
create policy "profiles_own_read" on profiles for select using (auth.uid() = id);
create policy "subscriptions_own_read" on subscriptions for select using (auth.uid() = user_id);
create policy "referrals_own_read" on referrals for select
  using (auth.uid() = referrer_id or auth.uid() = referee_id);

-- 新規ユーザー登録時に profiles を自動作成（紹介コードは8桁英数）
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, referral_code)
  values (new.id, new.email, upper(substr(md5(random()::text), 1, 8)));
  insert into public.subscriptions (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
