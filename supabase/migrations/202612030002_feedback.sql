begin;

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) between 3 and 80),
  correo text not null check (char_length(correo) between 3 and 120),
  celular text not null check (celular ~ '^9[0-9]{8}$'),
  tipo text not null check (tipo in ('sugerencia', 'error', 'consulta')),
  calificacion integer not null check (calificacion between 1 and 5),
  mensaje text not null check (char_length(btrim(mensaje)) between 10 and 500),
  acepta_terminos boolean not null check (acepta_terminos = true),
  creado_en timestamptz not null default now()
);

create index if not exists feedback_user_id_idx on public.feedback (user_id);
alter table public.feedback enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public'
      and tablename = 'feedback' and policyname = 'cada usuario lee su feedback') then
    create policy "cada usuario lee su feedback" on public.feedback
      for select to authenticated using ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public'
      and tablename = 'feedback' and policyname = 'cada usuario crea su feedback') then
    create policy "cada usuario crea su feedback" on public.feedback
      for insert to authenticated with check ((select auth.uid()) = user_id);
  end if;
end $$;

grant usage on schema public to authenticated;
grant select, insert on public.feedback to authenticated;
grant usage, select on sequence public.feedback_id_seq to authenticated;

commit;
