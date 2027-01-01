-- EduPath AI schema for the Amplify Gen 3 managed Postgres backend.
-- Runs only after the owner approves AWS resource creation.

create table if not exists profiles (
  user_id text primary key,
  education_level text not null,
  field_of_study text not null,
  target_careers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists skills (
  id bigint generated always as identity primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  name text not null,
  category text not null check (category in ('technical', 'soft')),
  self_level int not null check (self_level between 0 and 5),
  assessed_level int check (assessed_level between 0 and 5),
  unique (user_id, name)
);

create table if not exists assessments (
  id bigint generated always as identity primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  skill_name text not null,
  questions jsonb not null,
  answers jsonb not null,
  score int not null,
  taken_at timestamptz not null default now()
);

create table if not exists career_templates (
  career_key text primary key,
  title text not null,
  required_skills jsonb not null
);

create table if not exists skill_gaps (
  id bigint generated always as identity primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  career_key text not null,
  missing jsonb not null,
  weak jsonb not null,
  computed_at timestamptz not null default now()
);

create table if not exists roadmaps (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  career_key text not null,
  version int not null,
  plan jsonb not null,
  model text not null,
  created_at timestamptz not null default now(),
  unique (user_id, career_key, version)
);

create table if not exists roadmap_items (
  id bigint generated always as identity primary key,
  roadmap_id text not null references roadmaps (id) on delete cascade,
  step_no int not null,
  title text not null,
  kind text not null check (kind in ('course', 'project', 'resource', 'cert')),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  detail jsonb not null
);

create table if not exists documents (
  id bigint generated always as identity primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  s3_key text not null,
  type text not null,
  size_bytes bigint not null,
  created_at timestamptz not null default now()
);

create table if not exists rate_limits (
  user_id text not null,
  route text not null,
  window_start timestamptz not null,
  count int not null default 0,
  primary key (user_id, route, window_start)
);

create index if not exists roadmap_items_roadmap_idx on roadmap_items (roadmap_id);
create index if not exists documents_user_idx on documents (user_id);
