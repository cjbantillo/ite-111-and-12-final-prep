# ITE 111 & ITE 12 mock exam

A finals reviewer and mock exam for ITE 111 (Computer Programming Logic and Design) and ITE 12 (Fundamentals of Programming).

- **Students** log in with their **ID number and section** only. They get their course's exam: 100 written points (4 sections × 25, checked automatically on submit) and 200 coding points (5 problems × 40). Answers save as they type.
- **The admin** (ID `M26-094`) logs in with a password. The first password is `admin`, and the app makes you change it before anything else. From the dashboard you open and close each exam, grade the coding answers with the rubrics, release answer keys, manage the class lists, reset attempts and download results as CSV.

Built with Next.js 15 (App Router, server actions), Supabase (Postgres) and Vercel.

## Exam layout

| | ITE 111 | ITE 12 |
|---|---|---|
| Written 1–3 (25 each) | Looping, Functions, Arrays and strings | same |
| Written 4 (25) | Loops with selection and program design | Recursion, 2D arrays and string.h |
| Coding 1–4 (40 each) | Digit analyzer, Grade calculator, Quiz score board, Text inspector | same |
| Coding 5 (40) | Stock room menu | Branch sales matrix (2D array + recursion) |

The content lives in `src/lib/exam/` and never reaches the browser with its answer keys. Students see feedback and model solutions only after you press **Release answers** in Settings.

## Project structure

```
supabase/
  migrations/0001_schema.sql   tables, RLS on (no policies), no access for the anon key
  seed.sql                     4 sections, 115 students, exam settings, admin account
src/
  middleware.ts                redirects by role; forces the admin password change
  app/
    page.tsx                   login (student / instructor tabs)
    actions/                   server actions: auth.ts, exam.ts, admin.ts
    exam/                      student home, take (autosave + submit), result
    reviewer/                  topic reviewer
    admin/                     results, attempts/[id] (grading), students, settings,
                               change-password, export (CSV route)
  components/
    auth/ exam/ admin/ reviewer/ layout/ ui/
  lib/
    auth/session.ts            signed session cookie (jose, HS256)
    auth/server.ts             getSession / requireStudent / requireAdmin
    supabase/admin.ts          server-only service-role client
    data.ts, results.ts        queries
    exam/                      types (client-safe), sections, problems, grading (server-only)
```

## Setup

1. **Create a Supabase project.** In the SQL editor, run `supabase/migrations/0001_schema.sql`, then `supabase/seed.sql`.
2. **Set environment variables.** Copy `.env.example` to `.env.local` and fill in:
   - `SUPABASE_URL`, and `SUPABASE_SECRET_KEY` from Project Settings → API Keys → Secret keys (`sb_secret_…`). The publishable key is not needed.
   - `SESSION_SECRET`: run `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.
3. **Run locally:** `npm install`, then `npm run dev`, and open http://localhost:3000.
4. **Deploy to Vercel:** push the repo to GitHub, import it in Vercel, and add the same three environment variables. No build settings need changing.
5. **First admin login:** sign in as `M26-094` / `admin` and set your own password right away.

## Running an exam

1. Settings → **Open the exam** for the course.
2. Students log in, start, and submit. Results → **Grade** opens each submitted attempt with the student's code beside the rubric and model solution.
3. When everyone has submitted, Settings → **Close the exam**, then **Release answers** if you want students to see feedback.
4. Results → **Download CSV** for your records.

## Security notes

- Logging in with ID + section means anyone who knows a classmate's ID and section can open that classmate's exam. That is fine for a practice exam; don't reuse this for graded work without adding a PIN or password.
- The service-role key and session secret stay on the server. Every table has RLS on with no policies, so the public anon key can't read anything.
- Change `SESSION_SECRET` to sign everyone out.
# ite-111-and-12-final-prep
