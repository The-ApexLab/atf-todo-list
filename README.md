# ATF To-Do List Warmup

A full-stack task manager built with Next.js and Supabase for the ATF team warmup exercise.

## Features

- Email/password authentication with persistent sessions
- Private, user-owned tasks protected by PostgreSQL Row Level Security
- Create, edit, complete, and delete tasks
- Search and filter tasks by status and priority
- Due dates, priority labels, and dashboard counts
- Responsive interface for desktop and mobile

## Stack

- Next.js App Router and TypeScript
- Supabase Auth and PostgreSQL
- `@supabase/ssr` cookie-based authentication
- Vercel deployment

## Setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
4. Install dependencies with `npm install`.
5. Start the app with `npm run dev`.
6. Open `http://localhost:3000`.

See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel setup and Auth URL configuration.

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never put a Supabase secret or service-role key in a `NEXT_PUBLIC_` variable or commit credentials to Git.

## Database security

The SQL migration enables RLS and limits every task operation to the authenticated owner. The app does not use a service-role key.

## Verification

A GitHub Actions workflow runs dependency installation, TypeScript checks, ESLint, and a production build on pushes and pull requests to main.
