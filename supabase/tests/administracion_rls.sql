-- Pruebas reales en una sola transacción. Todos los usuarios y registros se revierten.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,raw_user_meta_data) values
 ('b7d04000-0000-4000-8000-000000000001','authenticated','authenticated','admin-test-urp@urp.edu.pe',now(),'{"nombre":"Prueba URP","role":"admin","is_admin":true}'),
 ('b7d04000-0000-4000-8000-000000000002','authenticated','authenticated','admin-test-externo@example.invalid',now(),'{"nombre":"Prueba visitante"}'),
 ('b7d04000-0000-4000-8000-000000000003','authenticated','authenticated','admin-test-operador@example.invalid',now(),'{"nombre":"Prueba administrador"}'),
 ('b7d04000-0000-4000-8000-000000000004','authenticated','authenticated','admin-test-no-confirmado@urp.edu.pe',null,'{}');
insert into private.administradores(user_id) values('b7d04000-0000-4000-8000-000000000003');
do $$ begin
  if has_function_privilege('anon','public.admin_resumen()','execute')
    or has_function_privilege('anon','public.crear_reserva(jsonb,text)','execute')
    or has_schema_privilege('authenticated','private','usage')
    or has_table_privilege('authenticated','public.reservas','insert')
    or has_table_privilege('authenticated','public.perfiles','update')
    then raise exception 'Permisos de API demasiado amplios'; end if;
end $$;
set local role authenticated;
do $$
declare
  dia date := date_trunc('week',(now() at time zone 'America/Lima')+interval '1 week')::date;
  base jsonb; r public.reservas; repetida public.reservas; externa public.reservas; poli public.reservas;
  reporte bigint; opinion bigint; listado jsonb; bloqueado boolean; cantidad integer;
begin
  perform set_config('request.jwt.claims','{"sub":"b7d04000-0000-4000-8000-000000000001","role":"authenticated"}',true);
  if public.es_administrador() then raise exception 'Metadatos editables otorgaron acceso de administrador'; end if;
  if (select count(*) from public.perfiles)<>1 then raise exception 'Un usuario ve perfiles ajenos'; end if;
  bloqueado := false;
  begin perform public.admin_listar('usuarios'); exception when insufficient_privilege then bloqueado:=true; end;
  if not bloqueado then raise exception 'Un usuario pudo listar usuarios'; end if;
  bloqueado := false;
  begin perform public.admin_resumen(); exception when insufficient_privilege then bloqueado:=true; end;
  if not bloqueado then raise exception 'Un usuario pudo consultar estadísticas globales'; end if;

  base := jsonb_build_object('ambienteId','grass-1','fecha',dia,'horas',jsonb_build_array('10:00','11:00'),
    'nombreGrupo','Equipo temporal','celular','987654321','tipoActividad','entrenamiento','personas',10,'observaciones','Prueba transaccional',
    'user_id','b7d04000-0000-4000-8000-000000000002','monto',999,'estado','pendiente');
  r := public.crear_reserva(base,'prueba-urp-001');
  if r.user_id<>auth.uid() or r.monto<>0 or r.estado<>'confirmada' or r.tipo_tarifa<>'urp'
    then raise exception 'El servidor no calcula dueño, tarifa o estado correctamente'; end if;
  repetida := public.crear_reserva(base,'prueba-urp-001');
  if repetida.id<>r.id or (select count(*) from public.reservas)<>1 then raise exception 'Reintento duplicó la reserva'; end if;
  bloqueado := false;
  begin perform public.ocultar_mi_reserva(r.id); exception when raise_exception then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se permitió ocultar una reserva activa'; end if;
  insert into public.reportes(titulo,descripcion,categoria,estado,respuesta,atendido_por)
    values('Red de prueba','Una incidencia temporal.','infraestructura','resuelto','Respuesta inventada','b7d04000-0000-4000-8000-000000000003') returning id into reporte;
  if (select estado<>'abierto' or respuesta<>'' or atendido_por is not null from public.reportes where id=reporte)
    then raise exception 'Un usuario inventó una atención'; end if;
  insert into public.feedback(nombre,correo,celular,tipo,calificacion,mensaje,acepta_terminos,estado,respuesta)
    values('Prueba temporal','test@example.invalid','987654321','sugerencia',5,'Sugerencia temporal del test.',true,'atendido','Respuesta falsa') returning id into opinion;
  if (select estado<>'nuevo' or respuesta<>'' from public.feedback where id=opinion) then raise exception 'Se pudo falsificar feedback atendido'; end if;

  perform set_config('request.jwt.claims','{"sub":"b7d04000-0000-4000-8000-000000000002","role":"authenticated"}',true);
  if (select count(*) from public.reservas where id=r.id)<>0 or (select count(*) from public.reportes where id=reporte)<>0
    or (select count(*) from public.feedback where id=opinion)<>0 then raise exception 'RLS permite leer registros ajenos'; end if;
  bloqueado := false;
  begin perform public.cancelar_mi_reserva(r.id); exception when insufficient_privilege then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se permitió cancelar una reserva ajena'; end if;
  bloqueado := false;
  begin perform public.crear_reserva(base,'prueba-externo-cruce'); exception when raise_exception then
    if sqlerrm not like '%ya fue reservado%' then raise; end if; bloqueado:=true; end;
  if not bloqueado then raise exception 'Dos cuentas reservaron el mismo bloque'; end if;
  select count(*) into cantidad from public.disponibilidad_reservas() where ambiente_id='grass-1' and fecha=dia and hora in('10:00','11:00');
  if cantidad<>2 then raise exception 'La disponibilidad no refleja los bloques reales'; end if;
  externa := public.crear_reserva(base||'{"horas":["12:00","13:00"],"monto":0,"tipoTarifa":"urp"}'::jsonb,'prueba-externo-001');
  if externa.monto<>80 or externa.tarifa_por_hora<>40 or externa.tipo_tarifa<>'externo' then raise exception 'Un visitante evitó su tarifa'; end if;
  poli := public.crear_reserva(base||'{"ambienteId":"poli-1"}'::jsonb,'prueba-poli-001');
  if poli.estado<>'pendiente' or poli.monto<>120 then raise exception 'El polideportivo no solicita aprobación'; end if;
  bloqueado := false;
  begin perform public.admin_gestionar_reserva(poli.id,'confirmada'); exception when insufficient_privilege then bloqueado:=true; end;
  if not bloqueado then raise exception 'Un usuario aprobó su propia solicitud'; end if;
  bloqueado := false;
  begin perform public.admin_atender('reportes',reporte,'resuelto','Texto no autorizado'); exception when insufficient_privilege then bloqueado:=true; end;
  if not bloqueado then raise exception 'Un usuario atendió una incidencia'; end if;
  bloqueado := false;
  begin perform public.crear_reserva(base||'{"ambienteId":"grass-3"}'::jsonb,'prueba-mantenimiento'); exception when raise_exception then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se reservó un ambiente en mantenimiento'; end if;
  bloqueado := false;
  begin perform public.crear_reserva(base||'{"horas":["15:00","17:00"]}'::jsonb,'prueba-no-consecutiva'); exception when raise_exception then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se permitieron horas no consecutivas'; end if;
  bloqueado := false;
  begin perform public.crear_reserva(base||'{"horas":["23:00"]}'::jsonb,'prueba-fuera-horario'); exception when raise_exception then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se reservó fuera del horario de atención'; end if;
  bloqueado := false;
  begin perform public.crear_reserva(base||'{"personas":99}'::jsonb,'prueba-supera-aforo'); exception when raise_exception then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se excedió el aforo'; end if;
  perform public.crear_reserva(base||'{"ambienteId":"losa-1"}'::jsonb,'prueba-tercera-001');
  bloqueado := false;
  begin perform public.crear_reserva(base||'{"ambienteId":"basquet-1"}'::jsonb,'prueba-cuarta-001'); exception when raise_exception then
    if sqlerrm not like '%3 reservas activas%' then raise; end if; bloqueado:=true; end;
  if not bloqueado then raise exception 'Se superó el límite de tres reservas'; end if;

  perform set_config('request.jwt.claims','{"sub":"b7d04000-0000-4000-8000-000000000004","role":"authenticated"}',true);
  bloqueado:=false;
  begin perform public.crear_reserva(base,'prueba-no-verificado'); exception when raise_exception then
    if sqlerrm not like '%Confirma tu correo%' then raise; end if; bloqueado:=true; end;
  if not bloqueado then raise exception 'Una cuenta no verificada reservó'; end if;

  perform set_config('request.jwt.claims','{"sub":"b7d04000-0000-4000-8000-000000000003","role":"authenticated"}',true);
  if not public.es_administrador() then raise exception 'El administrador no tiene acceso'; end if;
  listado := public.admin_resumen();
  if (listado->>'usuarios')::int<4 or (listado->>'reservas')::int<4 then raise exception 'Resumen incompleto'; end if;
  listado := public.admin_listar('reservas',p_id=>poli.id::text);
  if jsonb_array_length(listado->'items')<>1 or listado->'items'->0->'usuario'->>'correo'<>'admin-test-externo@example.invalid'
    then raise exception 'Detalle administrativo incompleto'; end if;
  listado := public.admin_listar('usuarios',p_buscar=>'admin-test-externo');
  if (listado->>'total')::int<>1 then raise exception 'Búsqueda de usuarios incorrecta'; end if;
  listado := public.admin_listar('reportes',p_usuario=>'b7d04000-0000-4000-8000-000000000001');
  if (listado->>'total')::int<>1 then raise exception 'Filtro de incidencias por usuario incorrecto'; end if;
  listado := public.admin_listar('feedback',p_estado=>'nuevo',p_id=>opinion::text);
  if (listado->>'total')::int<>1 then raise exception 'Filtro de feedback incorrecto'; end if;
  poli := public.admin_gestionar_reserva(poli.id,'confirmada');
  if poli.estado<>'confirmada' then raise exception 'Falló aprobación'; end if;
  poli := public.admin_gestionar_reserva(poli.id,'cancelada','Evento temporal cancelado');
  if exists(select 1 from public.disponibilidad_reservas() where ambiente_id='poli-1' and fecha=dia)
    then raise exception 'Cancelar no liberó el horario'; end if;
  bloqueado:=false;
  begin perform public.admin_gestionar_reserva(poli.id,'confirmada'); exception when raise_exception then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se reactivó una reserva anulada'; end if;
  bloqueado:=false;
  begin perform public.admin_atender('reportes',reporte,'resuelto',''); exception when raise_exception then bloqueado:=true; end;
  if not bloqueado then raise exception 'Se cerró atención sin respuesta'; end if;
  perform public.admin_atender('reportes',reporte,'resuelto','Se realizó la reparación de prueba.');
  perform public.admin_atender('feedback',opinion,'atendido','Gracias por tu sugerencia de prueba.');

  perform set_config('request.jwt.claims','{"sub":"b7d04000-0000-4000-8000-000000000001","role":"authenticated"}',true);
  if (select respuesta from public.reportes where id=reporte)<>'Se realizó la reparación de prueba.'
    or (select estado from public.feedback where id=opinion)<>'atendido' then raise exception 'El usuario no ve su respuesta'; end if;
  r := public.cancelar_mi_reserva(r.id);
  perform public.ocultar_mi_reserva(r.id);
  if not r.estado='cancelada' then raise exception 'Falló cancelación propia'; end if;
  perform set_config('request.jwt.claims','{"sub":"b7d04000-0000-4000-8000-000000000003","role":"authenticated"}',true);
  listado := public.admin_listar('reservas',p_id=>r.id::text);
  if (listado->>'total')::int<>1 then raise exception 'Ocultar borró el registro administrativo'; end if;
end $$;
reset role;
rollback;
select 'OK: roles, RLS, usuarios, tarifas, disponibilidad, cruces, idempotencia, límites, aprobación, cancelación y atención con respuesta. Datos de prueba revertidos.' as resultado;
