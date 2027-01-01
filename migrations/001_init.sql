-- EduPath AI schema for the Amplify Gen 3 backend (managed Postgres).
-- Follows the Gen 3 rules: owner columns are text not null default auth.uid(),
-- RLS is enabled per table, and each operation has an owner-checked policy.

create table if not exists public.profiles (
  user_id text primary key default auth.uid(),
  education_level text not null,
  field_of_study text not null,
  target_careers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy profiles_select_own on public.profiles for select
  to authenticated using ((select auth.uid()) = user_id);
create policy profiles_insert_own on public.profiles for insert
  to authenticated with check ((select auth.uid()) = user_id);
create policy profiles_update_own on public.profiles for update
  to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on public.profiles to authenticated;

create table if not exists public.skills (
  id bigint generated always as identity primary key,
  user_id text not null default auth.uid(),
  name text not null,
  category text not null check (category in ('technical', 'soft')),
  self_level int not null check (self_level between 0 and 5),
  assessed_level int check (assessed_level between 0 and 5),
  unique (user_id, name)
);
create index if not exists skills_user_idx on public.skills (user_id);
alter table public.skills enable row level security;
create policy skills_select_own on public.skills for select
  to authenticated using ((select auth.uid()) = user_id);
create policy skills_insert_own on public.skills for insert
  to authenticated with check ((select auth.uid()) = user_id);
create policy skills_update_own on public.skills for update
  to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy skills_delete_own on public.skills for delete
  to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.skills to authenticated;

create table if not exists public.assessments (
  id bigint generated always as identity primary key,
  user_id text not null default auth.uid(),
  skill_name text not null,
  questions jsonb not null,
  answers jsonb not null,
  score int not null,
  taken_at timestamptz not null default now()
);
create index if not exists assessments_user_idx on public.assessments (user_id);
alter table public.assessments enable row level security;
create policy assessments_select_own on public.assessments for select
  to authenticated using ((select auth.uid()) = user_id);
create policy assessments_insert_own on public.assessments for insert
  to authenticated with check ((select auth.uid()) = user_id);
grant select, insert on public.assessments to authenticated;

-- Career templates are reference data: readable by every visitor,
-- writable only by migrations (no anon/authenticated write grants).
create table if not exists public.career_templates (
  career_key text primary key,
  title text not null,
  required_skills jsonb not null
);
alter table public.career_templates enable row level security;
create policy career_templates_read on public.career_templates for select
  to anon, authenticated using (true);
grant select on public.career_templates to anon, authenticated;

-- Seed the three starter careers.
insert into public.career_templates (career_key, title, required_skills) values
  ('frontend_developer', 'Frontend Developer', '[{"name":"JavaScript","category":"technical","minLevel":4,"why":"Core language of the web."},{"name":"Git","category":"technical","minLevel":3,"why":"Every team uses version control."},{"name":"Problem Solving","category":"soft","minLevel":3,"why":"Bugs need clear thinking."},{"name":"Communication","category":"soft","minLevel":3,"why":"You explain choices to the team."}]'::jsonb),
  ('data_analyst', 'Data Analyst', '[{"name":"SQL","category":"technical","minLevel":4,"why":"Analysts live in queries."},{"name":"Python","category":"technical","minLevel":3,"why":"Used for cleaning and charts."},{"name":"Data Analysis","category":"technical","minLevel":4,"why":"The job itself."},{"name":"Teamwork","category":"soft","minLevel":3,"why":"Findings go to others."}]'::jsonb),
  ('backend_developer', 'Backend Developer', '[{"name":"Python","category":"technical","minLevel":4,"why":"Servers and scripts."},{"name":"SQL","category":"technical","minLevel":4,"why":"Data lives in databases."},{"name":"Git","category":"technical","minLevel":3,"why":"Version control daily."},{"name":"Time Management","category":"soft","minLevel":3,"why":"Deadlines matter."}]'::jsonb)
on conflict (career_key) do nothing;

create table if not exists public.skill_gaps (
  id bigint generated always as identity primary key,
  user_id text not null default auth.uid(),
  career_key text not null,
  missing jsonb not null,
  weak jsonb not null,
  computed_at timestamptz not null default now()
);
create index if not exists skill_gaps_user_idx on public.skill_gaps (user_id);
alter table public.skill_gaps enable row level security;
create policy skill_gaps_select_own on public.skill_gaps for select
  to authenticated using ((select auth.uid()) = user_id);
create policy skill_gaps_insert_own on public.skill_gaps for insert
  to authenticated with check ((select auth.uid()) = user_id);
grant select, insert on public.skill_gaps to authenticated;

create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default auth.uid(),
  career_key text not null,
  version int not null,
  plan jsonb not null,
  model text not null,
  created_at timestamptz not null default now(),
  unique (user_id, career_key, version)
);
create index if not exists roadmaps_user_idx on public.roadmaps (user_id);
alter table public.roadmaps enable row level security;
create policy roadmaps_select_own on public.roadmaps for select
  to authenticated using ((select auth.uid()) = user_id);
create policy roadmaps_insert_own on public.roadmaps for insert
  to authenticated with check ((select auth.uid()) = user_id);
grant select, insert on public.roadmaps to authenticated;

create table if not exists public.roadmap_items (
  id bigint generated always as identity primary key,
  roadmap_id uuid not null references public.roadmaps (id) on delete cascade,
  step_no int not null,
  title text not null,
  kind text not null check (kind in ('course', 'project', 'resource', 'cert')),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  detail jsonb not null
);
create index if not exists roadmap_items_roadmap_idx on public.roadmap_items (roadmap_id);
alter table public.roadmap_items enable row level security;
create policy roadmap_items_select_own on public.roadmap_items for select
  to authenticated using (exists (
    select 1 from public.roadmaps r
    where r.id = roadmap_items.roadmap_id
      and r.user_id = (select auth.uid())
  ));
create policy roadmap_items_insert_own on public.roadmap_items for insert
  with check (exists (
    select 1 from public.roadmaps r
    where r.id = roadmap_items.roadmap_id
      and r.user_id = (select auth.uid())
  ));
create policy roadmap_items_update_own on public.roadmap_items for update
  to authenticated using (exists (
    select 1 from public.roadmaps r
    where r.id = roadmap_items.roadmap_id
      and r.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.roadmaps r
    where r.id = roadmap_items.roadmap_id
      and r.user_id = (select auth.uid())
  ));
grant select, insert, update on public.roadmap_items to authenticated;

create table if not exists public.documents (
  id bigint generated always as identity primary key,
  user_id text not null default auth.uid(),
  s3_key text not null,
  type text not null,
  size_bytes bigint not null,
  created_at timestamptz not null default now()
);
create index if not exists documents_user_idx on public.documents (user_id);
alter table public.documents enable row level security;
create policy documents_select_own on public.documents for select
  to authenticated using ((select auth.uid()) = user_id);
create policy documents_insert_own on public.documents for insert
  to authenticated with check ((select auth.uid()) = user_id);
create policy documents_delete_own on public.documents for delete
  to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on public.documents to authenticated;

create table if not exists public.rate_limits (
  user_id text not null default auth.uid(),
  route text not null,
  window_start timestamptz not null,
  count int not null default 0,
  primary key (user_id, route, window_start)
);
alter table public.rate_limits enable row level security;
create policy rate_limits_all_own on public.rate_limits for select
  to authenticated using ((select auth.uid()) = user_id);
create policy rate_limits_insert_own on public.rate_limits for insert
  to authenticated with check ((select auth.uid()) = user_id);
create policy rate_limits_update_own on public.rate_limits for update
  to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update on public.rate_limits to authenticated;
