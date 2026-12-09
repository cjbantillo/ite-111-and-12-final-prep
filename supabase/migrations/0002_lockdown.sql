-- Exam lock: record each time a student leaves the exam page, and why an attempt was auto-submitted.
-- Run this once in the Supabase SQL editor (after 0001_schema.sql).

alter table public.attempts
  add column if not exists violations jsonb not null default '[]'::jsonb,
  add column if not exists auto_submit_reason text;

-- Appends one violation atomically and returns the new total.
-- p_id makes it idempotent: a report sent twice (a retry after a lost response) counts once.
-- Returns null when the attempt is not in progress (already submitted or missing).
create or replace function public.record_violation(p_student text, p_id text, p_reason text)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  n integer;
begin
  update public.attempts
     set violations = violations || jsonb_build_array(jsonb_build_object('id', p_id, 'reason', p_reason, 'at', now())),
         updated_at = now()
   where student_id = p_student
     and status = 'in_progress'
     and not (violations @> jsonb_build_array(jsonb_build_object('id', p_id)))
  returning jsonb_array_length(violations) into n;

  if n is null then
    select jsonb_array_length(violations) into n
      from public.attempts
     where student_id = p_student and status = 'in_progress';
  end if;
  return n;
end;
$$;

revoke all on function public.record_violation(text, text, text) from public, anon, authenticated;
grant execute on function public.record_violation(text, text, text) to service_role;
