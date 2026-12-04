-- Ejecutar en SQL Editor. No deja usuarios ni mensajes de prueba.
begin;
insert into auth.users (id, aud, role, email) values
  ('45db425f-09d7-40fe-b8ac-ac63c9375a31', 'authenticated', 'authenticated', 'feedback-test-a@example.invalid'),
  ('45db425f-09d7-40fe-b8ac-ac63c9375a32', 'authenticated', 'authenticated', 'feedback-test-b@example.invalid');
set local role authenticated;

do $$
declare
  clave bigint;
  cantidad integer;
  rechazo boolean := false;
  invalido boolean := false;
begin
  perform set_config('request.jwt.claims', '{"sub":"45db425f-09d7-40fe-b8ac-ac63c9375a31","role":"authenticated"}', true);
  insert into public.feedback (nombre, correo, celular, tipo, calificacion, mensaje, acepta_terminos)
    values ('Prueba temporal', 'feedback-test-a@example.invalid', '987654321', 'sugerencia', 4, 'Mensaje temporal de prueba RLS.', true)
    returning id into clave;
  select count(*) into cantidad from public.feedback where id = clave and user_id = auth.uid();
  if cantidad <> 1 then raise exception 'El dueño no puede leer su feedback'; end if;

  perform set_config('request.jwt.claims', '{"sub":"45db425f-09d7-40fe-b8ac-ac63c9375a32","role":"authenticated"}', true);
  select count(*) into cantidad from public.feedback where id = clave;
  if cantidad <> 0 then raise exception 'Otro usuario pudo leer el feedback'; end if;
  begin
    insert into public.feedback (user_id, nombre, correo, celular, tipo, calificacion, mensaje, acepta_terminos)
      values ('45db425f-09d7-40fe-b8ac-ac63c9375a31', 'Prueba temporal', 'feedback-test-b@example.invalid', '987654321', 'consulta', 3, 'Intento temporal de suplantacion.', true);
  exception when insufficient_privilege then rechazo := true;
  end;
  if not rechazo then raise exception 'Se permitió suplantar al dueño'; end if;
  begin
    insert into public.feedback (nombre, correo, celular, tipo, calificacion, mensaje, acepta_terminos)
      values ('Prueba temporal', 'feedback-test-b@example.invalid', '987654321', 'consulta', 6, 'Mensaje con calificacion invalida.', true);
  exception when check_violation then invalido := true;
  end;
  if not invalido then raise exception 'Se permitió una calificacion fuera de rango'; end if;
end $$;

reset role;
rollback;
select 'OK: feedback propio guardado y leído; lectura ajena, suplantación y calificación inválida bloqueadas. Pruebas revertidas.' as resultado;
