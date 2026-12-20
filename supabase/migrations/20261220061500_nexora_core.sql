create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  username text unique,
  email text,
  bio text not null default '',
  avatar_url text,
  profile_banner text,
  interests text[] not null default '{}',
  goals text[] not null default '{}',
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  streak integer not null default 0 check (streak >= 0),
  sessions_completed integer not null default 0 check (sessions_completed >= 0),
  onboarding_completed boolean not null default false,
  language text not null default 'en',
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  target_date date,
  status text not null default 'active' check (status in ('active','completed','archived')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'Focus',
  completed boolean not null default false,
  time_estimate text,
  priority text check (priority in ('low','medium','high')),
  scheduled_for date,
  scheduled_time text,
  notes text,
  reminder_at timestamptz,
  completed_at timestamptz,
  is_auto_generated boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  task_title text,
  mode text not null check (mode in ('focus','grind','chill','break')),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  elapsed_seconds integer not null default 0 check (elapsed_seconds >= 0),
  status text not null default 'active' check (status in ('active','paused','completed','abandoned')),
  reflection text,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date_key date not null,
  completed_tasks integer not null default 0 check (completed_tasks >= 0),
  planned_tasks integer not null default 0 check (planned_tasks >= 0),
  actual_focus_seconds integer not null default 0 check (actual_focus_seconds >= 0),
  goal_completion_rate integer not null default 0 check (goal_completion_rate >= 0 and goal_completion_rate <= 100),
  consistency integer not null default 0 check (consistency >= 0 and consistency <= 100),
  biggest_win text,
  needs_attention text,
  one_lesson text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date_key)
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_key text not null,
  title text not null,
  description text,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_key)
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text not null default 'en',
  layout text not null default 'Classic Cards',
  current_mode text not null default 'Normal',
  joined_group_ids text[] not null default '{}',
  popped_windows jsonb not null default '[]'::jsonb,
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists tasks_user_completed_idx on public.tasks(user_id, completed);
create index if not exists tasks_user_scheduled_idx on public.tasks(user_id, scheduled_for);
create index if not exists focus_sessions_user_started_idx on public.focus_sessions(user_id, started_at desc);
create index if not exists activity_logs_user_created_idx on public.activity_logs(user_id, created_at desc);
create index if not exists summaries_user_date_idx on public.daily_summaries(user_id, date_key desc);
create index if not exists notifications_user_read_idx on public.notifications(user_id, read, created_at desc);

alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.tasks enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.activity_logs enable row level security;
alter table public.daily_summaries enable row level security;
alter table public.achievements enable row level security;
alter table public.user_preferences enable row level security;
alter table public.notifications enable row level security;

create policy profiles_select_own on public.profiles for select using (auth.uid() = id);
create policy profiles_insert_own on public.profiles for insert with check (auth.uid() = id);
create policy profiles_update_own on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy goals_all_own on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy tasks_all_own on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy focus_all_own on public.focus_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy activity_all_own on public.activity_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy summaries_all_own on public.daily_summaries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy achievements_all_own on public.achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy preferences_all_own on public.user_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy notifications_all_own on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, username)
  values (new.id, new.email, '', 'user_' || substring(replace(new.id::text, '-', '') from 1 for 12))
  on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
