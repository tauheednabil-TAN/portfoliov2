-- Phase 3: coffee bookings + settings
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  visitor_name text not null,
  visitor_email text not null,
  visitor_tz text not null default 'UTC',
  note text,
  mode text not null check (mode in ('meet', 'in_person')),
  start_ts timestamptz not null,
  end_ts timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'declined', 'expired')),
  approval_token text not null,
  gcal_event_id text,
  created_at timestamptz not null default now()
);

create index if not exists bookings_status_start_idx on bookings (status, start_ts);

-- Key-value settings (availability hours, in-person location, …)
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Service-role only — visitors go through server routes.
alter table bookings enable row level security;
alter table settings enable row level security;
