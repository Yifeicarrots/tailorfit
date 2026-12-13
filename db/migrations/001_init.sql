-- user_id is the Neon Auth user ID (neon_auth."user".id). Item IDs are only
-- unique per user: sample items share IDs across users.
create table library_items (
  user_id text not null,
  id text not null,
  position integer not null,
  type text not null check (type in ('experience', 'project')),
  title text not null,
  organization text,
  start_date text not null,
  end_date text,
  bullets jsonb not null,
  primary key (user_id, id)
);

create table tailoring_drafts (
  user_id text primary key,
  job_description text not null,
  selection jsonb,
  updated_at timestamptz not null default now()
);

create table claude_calls (
  user_id text not null,
  called_at timestamptz not null
);
create index claude_calls_user_time on claude_calls (user_id, called_at);
