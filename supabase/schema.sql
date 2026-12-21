-- ATF To-Do List Warmup schema.
-- Run on a dedicated Supabase project. Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.task_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create unique index if not exists task_lists_user_name_unique
  on public.task_lists (user_id, lower(name));
create index if not exists task_lists_user_created_idx
  on public.task_lists (user_id, created_at asc);
create unique index if not exists task_lists_id_user_unique
  on public.task_lists (id, user_id);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  list_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  is_completed boolean not null default false,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_list_owner_fk foreign key (list_id, user_id)
    references public.task_lists (id, user_id) on delete cascade
);

-- Upgrade an existing single-list installation without losing users' tasks.
alter table public.tasks add column if not exists list_id uuid;
insert into public.task_lists (user_id, name)
select u.id, 'My Tasks' from auth.users u
where not exists (select 1 from public.task_lists l where l.user_id = u.id);
update public.tasks t set list_id = l.id
from public.task_lists l where t.user_id = l.user_id and t.list_id is null;
alter table public.tasks alter column list_id set not null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='tasks_list_owner_fk' and conrelid='public.tasks'::regclass) then
    alter table public.tasks add constraint tasks_list_owner_fk
      foreign key (list_id, user_id)
      references public.task_lists (id, user_id) on delete cascade;
  end if;
end
$$;

create index if not exists tasks_user_created_idx on public.tasks(user_id, created_at desc);
create index if not exists tasks_user_status_idx on public.tasks(user_id, is_completed);
create index if not exists tasks_list_created_idx on public.tasks(list_id, created_at desc);

create or replace function public.set_task_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at before update on public.tasks
for each row execute function public.set_task_updated_at();

alter table public.task_lists enable row level security;
alter table public.tasks enable row level security;

drop policy if exists "Users can read their own task lists" on public.task_lists;
create policy "Users can read their own task lists" on public.task_lists
for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can create their own task lists" on public.task_lists;
create policy "Users can create their own task lists" on public.task_lists
for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their own task lists" on public.task_lists;
create policy "Users can update their own task lists" on public.task_lists
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete their own task lists" on public.task_lists;
create policy "Users can delete their own task lists" on public.task_lists
for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their own tasks" on public.tasks;
create policy "Users can read their own tasks" on public.tasks
for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can create their own tasks" on public.tasks;
create policy "Users can create their own tasks" on public.tasks
for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their own tasks" on public.tasks;
create policy "Users can update their own tasks" on public.tasks
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete their own tasks" on public.tasks;
create policy "Users can delete their own tasks" on public.tasks
for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.task_lists from anon;
revoke all on public.tasks from anon;
grant select, insert, update, delete on public.task_lists to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
