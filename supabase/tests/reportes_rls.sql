-- Ejecutar en el SQL Editor como postgres. Todas las filas de prueba se revierten.
-- No crea contraseñas ni envía correos.
begin;

insert into auth.users (id, aud, role, email)
values
  ('d92738ac-1616-4c77-baa6-8edc1b905f01', 'authenticated', 'authenticated', 'rls-a@example.invalid'),
  ('d92738ac-1616-4c77-baa6-8edc1b905f02', 'authenticated', 'authenticated', 'rls-b@example.invalid');

set local role authenticated;

do $$
declare
  id_reporte bigint;
  cantidad integer;
  rechazo boolean := false;
begin
  perform set_config('request.jwt.claims', '{"sub":"d92738ac-1616-4c77-baa6-8edc1b905f01","role":"authenticated"}', true);
  insert into public.reportes (titulo, descripcion, categoria)
    values ('Prueba RLS temporal', 'Se revierte al finalizar.', 'infraestructura')
    returning id into id_reporte;

  select count(*) into cantidad from public.reportes
    where id = id_reporte and user_id = auth.uid();
  if cantidad <> 1 then raise exception 'Fallo: el dueño no pudo leer su reporte'; end if;

  perform set_config('request.jwt.claims', '{"sub":"d92738ac-1616-4c77-baa6-8edc1b905f02","role":"authenticated"}', true);
  select count(*) into cantidad from public.reportes where id = id_reporte;
  if cantidad <> 0 then raise exception 'Fallo: otro usuario pudo leer el reporte'; end if;

  begin
    insert into public.reportes (user_id, titulo)
      values ('d92738ac-1616-4c77-baa6-8edc1b905f01', 'No debe permitirse');
  exception when insufficient_privilege then
    rechazo := true;
  end;
  if not rechazo then raise exception 'Fallo: otro usuario pudo suplantar al dueño'; end if;
end $$;

reset role;
rollback;

select 'OK: creación y lectura propia; lectura ajena y suplantación bloqueadas. Filas de prueba revertidas.' as resultado;
