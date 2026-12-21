# ATF To-Do List Warmup

A full-stack, multi-list to-do application built for the ATF team warmup exercise.

## Features

- Email/password sign-up and sign-in with persistent Supabase SSR sessions
- Create, rename, and delete custom named task lists
- Keep tasks organized inside separate lists and move tasks between lists
- Create, edit, complete/reopen, and delete tasks
- Search tasks and filter by completion status and priority within a list
- Priority labels, due dates, and per-list task counts
- Responsive desktop and mobile interface
- Existing tasks are preserved and placed in a starter **My Tasks** list when upgrading the original single-list schema
- Per-user PostgreSQL Row Level Security for both lists and tasks

## Stack

- Next.js App Router, React, and TypeScript
- Supabase Auth, PostgreSQL, and Row Level Security
- `@supabase/ssr` cookie-based authentication
- Vercel hosting and GitHub Actions CI

## Hosting

- Production app: https://atf-todo-list-nu.vercel.app/
- Repository: https://github.com/The-ApexLab/atf-todo-list

## Local setup

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
5. Install dependencies: `npm install`.
6. Start the development server: `npm run dev`.
7. Visit http://localhost:3000.

For Vercel deployment and Supabase Auth URL configuration, see [`DEPLOYMENT.md`](DEPLOYMENT.md).

## Security

- Every list and task is owned by an authenticated Supabase user.
- RLS policies restrict reads and writes to the authenticated owner.
- Tasks reference their parent list; deleting a list removes its tasks.
- The app uses the Supabase publishable key in the browser and never exposes a service-role key.

## Known issues and limitations

- Deleting a list also deletes the tasks inside it. The final remaining list cannot be deleted.
- A user starts with a **My Tasks** list automatically when they first open the dashboard after signing in.
- Duplicate list names are rejected without creating a second list.
- Email confirmation behavior depends on the Supabase project's Auth settings.
