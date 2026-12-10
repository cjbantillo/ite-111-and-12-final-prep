-- Several attempts per student. The admin sets how many per course; the highest score counts.
-- Run this once in the Supabase SQL editor (after 0003_time_limit.sql).

-- Attempts allowed per student. Null means unlimited.
alter table public.exam_settings
  add column if not exists max_attempts integer default 1
  check (max_attempts is null or max_attempts between 1 and 20);

-- Number each attempt, and allow more than one per student.
alter table public.attempts add column if not exists attempt_no integer not null default 1;
alter table public.attempts drop constraint if exists attempts_student_id_key;
create unique index if not exists attempts_student_attempt_no on public.attempts (student_id, attempt_no);

-- At most one attempt in progress per student (the exam lock and timer rely on this).
create unique index if not exists attempts_one_in_progress on public.attempts (student_id) where status = 'in_progress';
create index if not exists attempts_student_idx on public.attempts (student_id);
