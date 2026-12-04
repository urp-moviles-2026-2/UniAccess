-- Recurso del LAB-06. Ejecutar en el SQL Editor de un proyecto Supabase propio.
-- No modifica usuarios ni requiere claves privadas en la app.
begin;

create table if not exists public.reportes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo text not null,
  descripcion text,
  categoria text default 'infraestructura',
  creado_en timestamptz not null default now()
);

create index if not exists reportes_user_id_idx on public.reportes (user_id);
alter table public.reportes enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public'
      and tablename = 'reportes' and policyname = 'cada usuario lee sus reportes') then
    create policy "cada usuario lee sus reportes"
      on public.reportes for select to authenticated
      using ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public'
      and tablename = 'reportes' and policyname = 'cada usuario crea sus reportes') then
    create policy "cada usuario crea sus reportes"
      on public.reportes for insert to authenticated
      with check ((select auth.uid()) = user_id);
  end if;
end $$;

-- El proyecto no concede acceso automático a tablas nuevas.
grant usage on schema public to authenticated;
grant select, insert on public.reportes to authenticated;
grant usage, select on sequence public.reportes_id_seq to authenticated;

commit;
