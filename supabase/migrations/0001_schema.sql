-- ITE 111 / ITE 12 mock exam schema.
-- All access goes through the Next.js server with the service-role key.
-- RLS is enabled with no policies, so the anon/public key can read nothing.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.sections (
  code     text primary key,
  course   text not null check (course in ('ITE111', 'ITE12')),
  title    text not null,
  program  text not null
);

create table if not exists public.students (
  id_number    text primary key,
  section_code text not null references public.sections (code) on update cascade,
  last_name    text not null,
  first_name   text not null,
  middle_name  text,
  extra_name   text,
  program      text not null,
  created_at   timestamptz not null default now()
);
create index if not exists students_section_idx on public.students (section_code);

create table if not exists public.admins (
  id                   text primary key,
  password_hash        text not null,
  must_change_password boolean not null default true,
  updated_at           timestamptz not null default now()
);

create table if not exists public.exam_settings (
  course           text primary key check (course in ('ITE111', 'ITE12')),
  is_open          boolean not null default false,
  results_released boolean not null default false,
  updated_at       timestamptz not null default now()
);

-- One attempt per student. The admin can reset (delete) it to allow a retake.
create table if not exists public.attempts (
  id                uuid primary key default gen_random_uuid(),
  student_id        text not null unique references public.students (id_number) on delete cascade,
  course            text not null check (course in ('ITE111', 'ITE12')),
  status            text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  written_answers   jsonb not null default '{}'::jsonb,
  code_answers      jsonb not null default '{}'::jsonb,
  written_score     integer,
  written_breakdown jsonb,
  rubric            jsonb not null default '{}'::jsonb,
  coding_score      integer,
  graded_at         timestamptz,
  started_at        timestamptz not null default now(),
  submitted_at      timestamptz,
  updated_at        timestamptz not null default now()
);
create index if not exists attempts_course_idx on public.attempts (course);

alter table public.sections      enable row level security;
alter table public.students      enable row level security;
alter table public.admins        enable row level security;
alter table public.exam_settings enable row level security;
alter table public.attempts      enable row level security;

revoke all on public.sections, public.students, public.admins, public.exam_settings, public.attempts from anon, authenticated;
