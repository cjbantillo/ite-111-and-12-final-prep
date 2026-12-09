-- Exam time limit per course, in minutes. Null means no limit.
-- Each student's countdown starts when they click "Start the exam".
-- Run this once in the Supabase SQL editor (after 0002_lockdown.sql).

alter table public.exam_settings
  add column if not exists time_limit_minutes integer
  check (time_limit_minutes is null or time_limit_minutes between 5 and 600);
