create table if not exists radar_account (
  id text primary key,
  owner_id text not null,
  join_code text not null unique,
  plan text not null default 'free',
  pending_plan text,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists radar_account_owner_idx on radar_account (owner_id);

create table if not exists radar_member (
  account_id text not null references radar_account (id) on delete cascade,
  user_id text not null,
  role text not null,
  primary key (account_id, user_id)
);

create index if not exists radar_member_user_idx on radar_member (user_id);

create table if not exists firm_pay (
  user_id text primary key,
  alias text not null default '',
  mp_premium text not null default '',
  mp_pro text not null default ''
);
