-- Supabase / Postgres schema — bổ sung theo ERD

-- Mo quyen doc du lieu co so cho tat ca user (phuc vu do an).
alter table if exists public.coso enable row level security;

drop policy if exists "coso_select_all" on public.coso;
create policy "coso_select_all"
on public.coso
for select
to anon, authenticated
using (true);

drop policy if exists "coso_insert_all" on public.coso;
create policy "coso_insert_all"
on public.coso
for insert
to anon, authenticated
with check (true);

drop policy if exists "coso_update_all" on public.coso;
create policy "coso_update_all"
on public.coso
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "coso_delete_all" on public.coso;
create policy "coso_delete_all"
on public.coso
for delete
to anon, authenticated
using (true);

-- Mo toan bo quyen cho TAT CA bang trong schema public (phuc vu do an).
do $$
declare
  t record;
  policy_select text;
  policy_insert text;
  policy_update text;
  policy_delete text;
begin
  for t in
    select tablename
    from pg_tables
    where schemaname = 'public'
  loop
    policy_select := t.tablename || '_select_all';
    policy_insert := t.tablename || '_insert_all';
    policy_update := t.tablename || '_update_all';
    policy_delete := t.tablename || '_delete_all';

    execute format('alter table public.%I enable row level security', t.tablename);

    execute format('drop policy if exists %I on public.%I', policy_select, t.tablename);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', policy_select, t.tablename);

    execute format('drop policy if exists %I on public.%I', policy_insert, t.tablename);
    execute format('create policy %I on public.%I for insert to anon, authenticated with check (true)', policy_insert, t.tablename);

    execute format('drop policy if exists %I on public.%I', policy_update, t.tablename);
    execute format('create policy %I on public.%I for update to anon, authenticated using (true) with check (true)', policy_update, t.tablename);

    execute format('drop policy if exists %I on public.%I', policy_delete, t.tablename);
    execute format('create policy %I on public.%I for delete to anon, authenticated using (true)', policy_delete, t.tablename);
  end loop;
end $$;

-- Register API fields for tai khoan
alter table if exists public.taikhoan
  add column if not exists username text,
  add column if not exists passwordhash text;
