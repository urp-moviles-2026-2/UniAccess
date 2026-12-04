begin;

-- La lista de administradores no es editable desde la aplicación ni desde Auth metadata.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.administradores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  creado_en timestamptz not null default now()
);
revoke all on private.administradores from public, anon, authenticated;

create function public.es_administrador() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from private.administradores where user_id = (select auth.uid()));
$$;
revoke all on function public.es_administrador() from public, anon, authenticated;
grant execute on function public.es_administrador() to authenticated;

create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  correo text not null, nombre text not null default '', codigo text not null default '',
  facultad text not null default '', carrera text not null default '',
  correo_verificado boolean not null default false,
  creado_en timestamptz not null, ultimo_acceso timestamptz
);
alter table public.perfiles enable row level security;
revoke all on public.perfiles from public, anon, authenticated;
grant select on public.perfiles to authenticated;
create policy perfiles_lectura on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or (select public.es_administrador()));

create function private.sincronizar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles(id, correo, nombre, codigo, facultad, carrera, correo_verificado, creado_en, ultimo_acceso)
  values(new.id, coalesce(new.email,''), left(coalesce(new.raw_user_meta_data->>'nombre',''),100),
    left(coalesce(new.raw_user_meta_data->>'codigo',split_part(new.email,'@',1),''),30),
    left(coalesce(new.raw_user_meta_data->>'facultad',''),200),
    left(coalesce(new.raw_user_meta_data->>'carrera',new.raw_user_meta_data->>'escuela',''),200),
    new.email_confirmed_at is not null, coalesce(new.created_at,now()), new.last_sign_in_at)
  on conflict(id) do update set correo=excluded.correo, nombre=excluded.nombre, codigo=excluded.codigo,
    facultad=excluded.facultad,carrera=excluded.carrera,correo_verificado=excluded.correo_verificado,
    ultimo_acceso=excluded.ultimo_acceso;
  return new;
end $$;
revoke all on function private.sincronizar_perfil() from public, anon, authenticated;
create trigger uniaccess_perfil after insert or update of email, raw_user_meta_data, email_confirmed_at, last_sign_in_at
  on auth.users for each row execute function private.sincronizar_perfil();
insert into public.perfiles
select id,coalesce(email,''),left(coalesce(raw_user_meta_data->>'nombre',''),100),
  left(coalesce(raw_user_meta_data->>'codigo',split_part(email,'@',1),''),30),
  left(coalesce(raw_user_meta_data->>'facultad',''),200),
  left(coalesce(raw_user_meta_data->>'carrera',raw_user_meta_data->>'escuela',''),200),
  email_confirmed_at is not null, coalesce(created_at,now()),last_sign_in_at from auth.users;

create table public.ambientes (
  id text primary key, nombre text not null, capacidad integer not null check(capacidad>0),
  tarifa numeric(8,2) not null check(tarifa>=0), mantenimiento boolean not null default false
);
insert into public.ambientes values
 ('grass-1','Cancha de Grass Sintético N° 1',14,40,false),
 ('grass-2','Cancha de Grass Sintético N° 2',14,40,false),
 ('losa-1','Cancha de Losa (Futsal) N° 1',12,30,false),
 ('losa-2','Cancha de Losa N° 2',10,28,false),
 ('basquet-1','Cancha de Básquet Techada',10,25,false),
 ('voley-1','Cancha de Vóley',12,25,false),
 ('poli-1','Coliseo Polideportivo CESPAR',30,60,false),
 ('grass-3','Cancha de Grass Sintético N° 3',10,35,true);
alter table public.ambientes enable row level security;
revoke all on public.ambientes from public, anon, authenticated;
grant select on public.ambientes to authenticated;
create policy ambientes_lectura on public.ambientes for select to authenticated using(true);

create table public.reservas (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default ('URP-' || upper(left(replace(gen_random_uuid()::text,'-',''),10))),
  user_id uuid not null references public.perfiles(id) on delete cascade,
  ambiente_id text not null references public.ambientes(id), fecha date not null,
  horas text[] not null check(cardinality(horas) between 1 and 4),
  personas integer not null check(personas>0),
  nombre_grupo text not null check(length(trim(nombre_grupo)) between 5 and 60),
  celular text not null check(celular ~ '^9[0-9]{8}$'),
  tipo_actividad text not null check(tipo_actividad in ('entrenamiento','campeonato','recreacion')),
  observaciones text not null default '' check(length(observaciones)<=180),
  estado text not null check(estado in ('pendiente','confirmada','cancelada','rechazada')),
  tipo_tarifa text not null check(tipo_tarifa in ('urp','externo')),
  tarifa_por_hora numeric(8,2) not null, monto numeric(8,2) not null,
  solicitud_id text not null check(length(solicitud_id) between 10 and 100),
  oculta_usuario boolean not null default false,
  creada_en timestamptz not null default now(), actualizado_en timestamptz not null default now(),
  motivo_cancelacion text not null default '', cancelada_en timestamptz,
  gestionada_por uuid references public.perfiles(id) on delete set null,
  unique(user_id,solicitud_id)
);
create index reservas_usuario_fecha on public.reservas(user_id,fecha desc);
create index reservas_fecha_estado on public.reservas(fecha,estado);
alter table public.reservas enable row level security;
revoke all on public.reservas from public, anon, authenticated;
grant select on public.reservas to authenticated;
create policy reservas_lectura on public.reservas for select to authenticated
 using(user_id=(select auth.uid()) or (select public.es_administrador()));

-- La clave única arbitra reservas simultáneas, incluso desde distintos celulares.
create table private.bloques_reserva (
  reserva_id uuid not null references public.reservas(id) on delete cascade,
  ambiente_id text not null, fecha date not null, hora text not null,
  primary key(ambiente_id,fecha,hora)
);
create index bloques_reserva_id on private.bloques_reserva(reserva_id);
revoke all on private.bloques_reserva from public, anon, authenticated;

create function private.fin_reserva(fecha date, horas text[]) returns timestamp
language sql immutable set search_path='' as $$
  select fecha + (select max(h)::time from unnest(horas) h) + interval '1 hour';
$$;
revoke all on function private.fin_reserva(date,text[]) from public,anon,authenticated;

create function public.disponibilidad_reservas() returns table(ambiente_id text,fecha date,hora text)
language sql stable security definer set search_path='' as $$
  select b.ambiente_id,b.fecha,b.hora from private.bloques_reserva b
  where auth.uid() is not null and b.fecha between (now() at time zone 'America/Lima')::date
    and (now() at time zone 'America/Lima')::date+13;
$$;

create function public.crear_reserva(p_datos jsonb,p_solicitud text) returns public.reservas
language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid(); u auth.users; a public.ambientes; r public.reservas;
  f date; hs text[]; h text; inicio integer; cierre integer;
  hoy date := (now() at time zone 'America/Lima')::date; gratuita boolean;
begin
  if uid is null then raise exception 'Inicia sesión para reservar' using errcode='42501'; end if;
  select * into u from auth.users where id=uid;
  if u.email_confirmed_at is null then raise exception 'Confirma tu correo antes de reservar'; end if;
  if p_solicitud is null or length(p_solicitud) not between 10 and 100 then raise exception 'Solicitud inválida'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select * into r from public.reservas where user_id=uid and solicitud_id=p_solicitud;
  if found then return r; end if;
  select * into a from public.ambientes where id=p_datos->>'ambienteId';
  if not found or a.mantenimiento then raise exception 'El ambiente no está disponible'; end if;
  f := (p_datos->>'fecha')::date;
  if f is null or f not between hoy and hoy+13 then raise exception 'Elige una fecha dentro de los próximos 14 días'; end if;
  select array_agg(x order by x) into hs from jsonb_array_elements_text(p_datos->'horas') x;
  if hs is null or cardinality(hs) not between 1 and 4 or cardinality(hs)<>(select count(distinct x) from unnest(hs) x)
    then raise exception 'Elige entre 1 y 4 bloques distintos'; end if;
  cierre := case extract(isodow from f) when 6 then 18 when 7 then 14 else 22 end;
  inicio := case extract(isodow from f) when 7 then 8 else 7 end;
  foreach h in array hs loop
    if h !~ '^(0[7-9]|1[0-9]|2[01]):00$' or split_part(h,':',1)::integer<inicio
      or split_part(h,':',1)::integer>=cierre or f+h::time <= now() at time zone 'America/Lima'
      then raise exception 'El horario elegido está fuera del horario de atención o ya pasó'; end if;
  end loop;
  if hs[cardinality(hs)]::time-hs[1]::time <> (cardinality(hs)-1)*interval '1 hour'
    then raise exception 'Selecciona bloques consecutivos'; end if;
  if (select count(*) from public.reservas where user_id=uid and estado in ('pendiente','confirmada')
    and private.fin_reserva(fecha,horas)>now() at time zone 'America/Lima')>=3
    then raise exception 'Ya tienes 3 reservas activas; cancela una para continuar'; end if;
  if coalesce((p_datos->>'personas')::integer,0) not between 1 and a.capacidad
    then raise exception 'El número de personas supera el aforo permitido'; end if;
  gratuita := lower(split_part(u.email,'@',2))='urp.edu.pe';
  insert into public.reservas(user_id,ambiente_id,fecha,horas,personas,nombre_grupo,celular,tipo_actividad,
    observaciones,estado,tipo_tarifa,tarifa_por_hora,monto,solicitud_id)
  values(uid,a.id,f,hs,(p_datos->>'personas')::integer,trim(p_datos->>'nombreGrupo'),p_datos->>'celular',
    p_datos->>'tipoActividad',trim(coalesce(p_datos->>'observaciones','')),
    case when a.capacidad>=30 then 'pendiente' else 'confirmada' end,
    case when gratuita then 'urp' else 'externo' end,case when gratuita then 0 else a.tarifa end,
    case when gratuita then 0 else a.tarifa*cardinality(hs) end,p_solicitud) returning * into r;
  begin
    insert into private.bloques_reserva select r.id,a.id,f,x from unnest(hs) x;
  exception when unique_violation then raise exception 'El horario ya fue reservado; elige otro bloque';
  end;
  return r;
end $$;

create function public.cancelar_mi_reserva(p_id uuid) returns public.reservas
language plpgsql security definer set search_path='' as $$
declare r public.reservas;
begin
  select * into r from public.reservas where id=p_id and user_id=auth.uid() for update;
  if not found then raise exception 'Reserva no encontrada' using errcode='42501'; end if;
  if r.estado='cancelada' then return r; end if;
  if r.estado not in ('pendiente','confirmada') then raise exception 'Esta reserva ya no admite cancelación'; end if;
  if r.fecha+r.horas[1]::time < (now() at time zone 'America/Lima')+interval '4 hours'
    then raise exception 'Solo puedes cancelar hasta 4 horas antes del inicio'; end if;
  update public.reservas set estado='cancelada',motivo_cancelacion='Cancelada por el solicitante',
    cancelada_en=now(),actualizado_en=now() where id=p_id returning * into r;
  delete from private.bloques_reserva where reserva_id=p_id;
  return r;
end $$;

create function public.ocultar_mi_reserva(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare r public.reservas;
begin
  select * into r from public.reservas where id=p_id and user_id=auth.uid() for update;
  if not found then raise exception 'Reserva no encontrada' using errcode='42501'; end if;
  if r.estado in ('pendiente','confirmada') and private.fin_reserva(r.fecha,r.horas)>now() at time zone 'America/Lima'
    then raise exception 'Primero debes cancelar la reserva activa'; end if;
  update public.reservas set oculta_usuario=true where id=p_id;
end $$;

alter table public.reportes add column estado text not null default 'abierto'
  check(estado in ('abierto','en_revision','resuelto','rechazado')),
  add column respuesta text not null default '' check(length(respuesta)<=2000),
  add column actualizado_en timestamptz not null default now(),
  add column atendido_por uuid references public.perfiles(id) on delete set null;
alter table public.feedback add column estado text not null default 'nuevo'
  check(estado in ('nuevo','en_revision','atendido')),
  add column respuesta text not null default '' check(length(respuesta)<=2000),
  add column actualizado_en timestamptz not null default now(),
  add column atendido_por uuid references public.perfiles(id) on delete set null;
create index reportes_estado_fecha on public.reportes(estado,creado_en desc);
create index feedback_estado_fecha on public.feedback(estado,creado_en desc);
create policy reportes_admin_lectura on public.reportes for select to authenticated using((select public.es_administrador()));
create policy feedback_admin_lectura on public.feedback for select to authenticated using((select public.es_administrador()));
revoke update,delete on public.reportes,public.feedback from authenticated,anon;

-- Un cliente normal no puede inventar una respuesta o un estado al crear el mensaje.
create function private.inicializar_atencion() returns trigger
language plpgsql set search_path='' as $$
begin
  new.estado := case when tg_table_name='reportes' then 'abierto' else 'nuevo' end;
  new.respuesta := ''; new.atendido_por := null; new.creado_en := now(); new.actualizado_en := now();
  return new;
end $$;
revoke all on function private.inicializar_atencion() from public,anon,authenticated;
create trigger reportes_inicializar before insert on public.reportes for each row execute function private.inicializar_atencion();
create trigger feedback_inicializar before insert on public.feedback for each row execute function private.inicializar_atencion();

create table private.auditoria_admin (
  id bigint generated always as identity primary key, administrador uuid references auth.users(id) on delete set null,
  recurso text not null, registro text not null, anterior text, nuevo text, creado_en timestamptz not null default now()
);
revoke all on private.auditoria_admin from public,anon,authenticated;

create function public.admin_gestionar_reserva(p_id uuid,p_estado text,p_motivo text default '') returns public.reservas
language plpgsql security definer set search_path='' as $$
declare r public.reservas; anterior text;
begin
  if not public.es_administrador() then raise exception 'Acceso solo para administradores' using errcode='42501'; end if;
  select * into r from public.reservas where id=p_id for update;
  if not found then raise exception 'Reserva no encontrada'; end if;
  if r.estado=p_estado then return r; end if;
  if private.fin_reserva(r.fecha,r.horas)<=now() at time zone 'America/Lima'
    or r.estado not in ('pendiente','confirmada') or p_estado not in ('confirmada','rechazada','cancelada')
    or (p_estado='confirmada' and r.estado<>'pendiente')
    or (p_estado='rechazada' and r.estado<>'pendiente')
    then raise exception 'Este cambio de estado no está permitido'; end if;
  if p_estado in ('rechazada','cancelada') and length(trim(coalesce(p_motivo,''))) not between 5 and 500
    then raise exception 'Escribe un motivo de entre 5 y 500 caracteres'; end if;
  anterior := r.estado;
  update public.reservas set estado=p_estado, motivo_cancelacion=case when p_estado='confirmada' then '' else trim(p_motivo) end,
    cancelada_en=case when p_estado='confirmada' then null else now() end,
    actualizado_en=now(),gestionada_por=auth.uid() where id=p_id returning * into r;
  if p_estado in ('rechazada','cancelada') then delete from private.bloques_reserva where reserva_id=p_id; end if;
  insert into private.auditoria_admin(administrador,recurso,registro,anterior,nuevo)
    values(auth.uid(),'reservas',p_id::text,anterior,p_estado);
  return r;
end $$;

create function public.admin_atender(p_tipo text,p_id bigint,p_estado text,p_respuesta text) returns void
language plpgsql security definer set search_path='' as $$
declare anterior text; v_respuesta text := trim(coalesce(p_respuesta,''));
begin
  if not public.es_administrador() then raise exception 'Acceso solo para administradores' using errcode='42501'; end if;
  if length(v_respuesta)>2000 then raise exception 'La respuesta supera los 2000 caracteres'; end if;
  if p_estado in ('resuelto','rechazado','atendido') and length(v_respuesta)<5
    then raise exception 'Escribe una respuesta antes de cerrar la atención'; end if;
  if p_tipo='reportes' and p_estado in ('abierto','en_revision','resuelto','rechazado') then
    select estado into anterior from public.reportes where id=p_id for update;
    if not found then raise exception 'Incidencia no encontrada'; end if;
    update public.reportes set estado=p_estado,respuesta=v_respuesta,atendido_por=auth.uid(),actualizado_en=now() where id=p_id;
  elsif p_tipo='feedback' and p_estado in ('nuevo','en_revision','atendido') then
    select estado into anterior from public.feedback where id=p_id for update;
    if not found then raise exception 'Feedback no encontrado'; end if;
    update public.feedback set estado=p_estado,respuesta=v_respuesta,atendido_por=auth.uid(),actualizado_en=now() where id=p_id;
  else raise exception 'Tipo o estado de atención inválido'; end if;
  insert into private.auditoria_admin(administrador,recurso,registro,anterior,nuevo)
    values(auth.uid(),p_tipo,p_id::text,anterior,p_estado);
end $$;

create function public.admin_resumen() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not public.es_administrador() then raise exception 'Acceso solo para administradores' using errcode='42501'; end if;
  return jsonb_build_object(
    'usuarios',(select count(*) from public.perfiles),
    'reservas',(select count(*) from public.reservas),
    'activas',(select count(*) from public.reservas where estado in ('pendiente','confirmada') and private.fin_reserva(fecha,horas)>now() at time zone 'America/Lima'),
    'pendientes',(select count(*) from public.reservas where estado='pendiente' and private.fin_reserva(fecha,horas)>now() at time zone 'America/Lima'),
    'hoy',(select count(*) from public.reservas where fecha=(now() at time zone 'America/Lima')::date and estado in ('pendiente','confirmada')),
    'incidencias',(select count(*) from public.reportes where estado in ('abierto','en_revision')),
    'feedback',(select count(*) from public.feedback where estado in ('nuevo','en_revision')),
    'calificacion',(select round(avg(calificacion),1) from public.feedback));
end $$;

create function public.admin_listar(p_tipo text,p_buscar text default '',p_estado text default '',
  p_pagina integer default 0,p_usuario uuid default null,p_id text default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare resultado jsonb; total integer; inicio integer; buscar text := lower(left(trim(coalesce(p_buscar,'')),120));
begin
  if not public.es_administrador() then raise exception 'Acceso solo para administradores' using errcode='42501'; end if;
  inicio := greatest(0,least(coalesce(p_pagina,0),100000))*25;
  if p_tipo='usuarios' then
    select count(*) into total from public.perfiles u where (p_id is null or u.id::text=p_id)
      and strpos(lower(concat_ws(' ',u.nombre,u.correo,u.codigo,u.facultad,u.carrera)),buscar)>0;
    select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) into resultado from (
      select u.* from public.perfiles u where (p_id is null or u.id::text=p_id)
        and strpos(lower(concat_ws(' ',u.nombre,u.correo,u.codigo,u.facultad,u.carrera)),buscar)>0
      order by u.creado_en desc,u.id limit 25 offset inicio) x;
  elsif p_tipo='reservas' then
    with filas as (select r.*,to_jsonb(u) as usuario,a.nombre as ambiente,
      case when r.estado in ('pendiente','confirmada') and private.fin_reserva(r.fecha,r.horas)<=now() at time zone 'America/Lima'
        then 'finalizada' else r.estado end as estado_actual
      from public.reservas r join public.perfiles u on u.id=r.user_id join public.ambientes a on a.id=r.ambiente_id
      where (p_usuario is null or r.user_id=p_usuario) and (p_id is null or r.id::text=p_id)
        and strpos(lower(concat_ws(' ',r.codigo,r.nombre_grupo,r.fecha::text,u.nombre,u.correo,a.nombre)),buscar)>0)
    select jsonb_build_object('total',(select count(*) from filas where p_estado='' or estado_actual=p_estado),
      'items',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (select * from filas where p_estado='' or estado_actual=p_estado
        order by fecha desc,creada_en desc,id limit 25 offset inicio) x)) into resultado;
    return resultado;
  elsif p_tipo in ('reportes','feedback') then
    with filas as (
      select to_jsonb(r)||jsonb_build_object('usuario',to_jsonb(u)) as dato,r.id,r.user_id,r.estado,r.creado_en,
        concat_ws(' ',r.titulo,r.descripcion,r.categoria,u.nombre,u.correo) as texto
      from public.reportes r join public.perfiles u on u.id=r.user_id where p_tipo='reportes'
      union all
      select to_jsonb(r)||jsonb_build_object('usuario',to_jsonb(u)),r.id,r.user_id,r.estado,r.creado_en,
        concat_ws(' ',r.nombre,r.correo,r.mensaje,r.tipo,u.nombre,u.correo)
      from public.feedback r join public.perfiles u on u.id=r.user_id where p_tipo='feedback'),
    filtradas as(select * from filas where (p_estado='' or estado=p_estado) and (p_usuario is null or user_id=p_usuario)
      and (p_id is null or id::text=p_id) and strpos(lower(texto),buscar)>0)
    select jsonb_build_object('total',(select count(*) from filtradas),
      'items',(select coalesce(jsonb_agg(x.dato),'[]'::jsonb) from(select dato from filtradas order by creado_en desc,id desc limit 25 offset inicio)x)) into resultado;
    return resultado;
  else raise exception 'Sección administrativa inválida'; end if;
  return jsonb_build_object('items',resultado,'total',total);
end $$;

revoke all on function public.disponibilidad_reservas(), public.crear_reserva(jsonb,text),
  public.cancelar_mi_reserva(uuid),public.ocultar_mi_reserva(uuid),public.admin_gestionar_reserva(uuid,text,text),
  public.admin_atender(text,bigint,text,text),public.admin_resumen(),public.admin_listar(text,text,text,integer,uuid,text)
  from public,anon,authenticated;
grant execute on function public.disponibilidad_reservas(), public.crear_reserva(jsonb,text),
  public.cancelar_mi_reserva(uuid),public.ocultar_mi_reserva(uuid),public.admin_gestionar_reserva(uuid,text,text),
  public.admin_atender(text,bigint,text,text),public.admin_resumen(),public.admin_listar(text,text,text,integer,uuid,text)
  to authenticated;

-- La asignación permanente de administradores se realiza aparte, por el propietario.
commit;
