# Administración de UniAccess

El acceso está en **Mi perfil → Panel de administración** y en la ruta `/admin`.
La cuenta necesita iniciar sesión con su correo confirmado y estar incluida en la
tabla privada de administradores. El dominio URP otorga la tarifa gratuita; no
otorga permisos de administración.

## Funciones

- Resumen: reservas activas, reservas para hoy, solicitudes pendientes, incidencias,
  feedback, usuarios y calificación media.
- Reservas: búsqueda por usuario, código, grupo, ambiente o fecha; filtros de estado;
  detalle; aprobación de solicitudes pendientes; rechazo o cancelación con motivo.
- Incidencias y feedback: consulta completa, estado de atención y respuesta visible
  para el solicitante en **Mi perfil → Mis reportes y feedback**.
- Usuarios: nombre, correo, verificación, código, facultad, carrera, fechas de registro
  y último ingreso; acceso a las reservas, incidencias y feedback de esa cuenta.
- Páginas de 25 registros y actualización manual. Las reservas personales se
  sincronizan al abrir la app, volver del segundo plano y cada 30 segundos en primer plano.

El panel se adapta a móvil y a web. La salida vuelve al perfil del administrador;
el cierre de sesión se mantiene en Mi perfil. No hay funciones para eliminar cuentas,
modificar sus credenciales o conceder roles desde la app.

## Base de datos

Aplicar en orden las migraciones de `supabase/migrations`, incluidas
`202612040001_administracion.sql` y `202612040002_rls_interno.sql`.
La primera crea perfiles sincronizados con Supabase Auth, el catálogo de tarifas,
reservas compartidas, bloques exclusivos, atención y auditoría interna.

La asignación del primer administrador es una operación del propietario del proyecto.
Ejecutar en el SQL Editor, sustituyendo el correo por una cuenta registrada y verificada:

```sql
do $$
declare cuenta uuid;
begin
  select id into cuenta from auth.users
    where lower(email) = 'correo-del-administrador@urp.edu.pe'
      and email_confirmed_at is not null;
  if cuenta is null then raise exception 'Cuenta no registrada o correo sin confirmar'; end if;
  insert into private.administradores(user_id) values(cuenta) on conflict do nothing;
end $$;
```

Para retirar el acceso, el propietario elimina esa asignación de
`private.administradores`. La autorización se verifica en cada lectura y operación
administrativa del servidor. No se usa `user_metadata.role`, una variable pública
ni una clave `service_role` en el cliente.

Las tablas privadas tienen RLS y carecen de permisos para `anon` y `authenticated`.
Las funciones con privilegios usan un `search_path` vacío, objetos con esquema
explícito y permisos de ejecución limitados, siguiendo las
[recomendaciones de Supabase](https://supabase.com/docs/guides/database/functions).
Los perfiles expuestos contienen únicamente los campos utilizados por la aplicación;
no incluyen contraseñas, tokens ni metadatos privados de autenticación.

## Reglas de reservas

El servidor calcula dueño, código, estado, tarifa e importe. El correo confirmado
con dominio exacto `urp.edu.pe` reserva gratis; las cuentas externas usan la tarifa
del ambiente. El polideportivo requiere aprobación. No se registran cobros ni pagos
en esta versión: el importe mostrado es el importe de la reserva.

Se validan aforo, mantenimiento, fecha en los próximos 14 días, de uno a cuatro
bloques consecutivos y un máximo de tres reservas activas por cuenta. El horario es
07:00–22:00 de lunes a viernes, 07:00–18:00 los sábados y 08:00–14:00 los domingos,
con hora del servidor en `America/Lima`. La clave única de los bloques impide que
dos cuentas ocupen el mismo horario. La clave de solicitud evita duplicados al
reintentar una operación cuya respuesta se perdió.

La cancelación personal se admite hasta cuatro horas antes del inicio. La
administración puede cancelar una reserva vigente con motivo. Las reservas
rechazadas o canceladas liberan sus bloques. El QR se muestra únicamente cuando
la reserva está confirmada y vigente. Ocultar un comprobante del historial personal
conserva el registro administrativo.

## Registros de versiones anteriores

Las reservas antiguas estaban exclusivamente en `AsyncStorage`, bajo `reservas/v1`,
sin identificador de dueño. No se asignan automáticamente a una cuenta. Se conserva
el archivo local y se ofrece **Mi perfil → Información y ayuda → Reservas de la
versión anterior** para consultarlo como referencia y volver a solicitar un horario
disponible. Estos registros no se incorporan al panel ni son comprobantes del nuevo
sistema. Todas las nuevas reservas se guardan en Supabase.

## Validación

```sh
npm test
npx expo export --platform web --max-workers 2
npx expo export --platform android --max-workers 2 --output-dir dist-android
npx expo export --platform ios --max-workers 2 --output-dir dist-ios
```

`supabase/tests/administracion_rls.sql` prueba roles, aislamiento entre cuentas,
metadatos que intentan escalar privilegios, tarifas, conflictos de horario, reintentos,
aforo, límites, aprobación, cancelación y respuestas. Ejecutarlo en SQL Editor:
crea usuarios ficticios dentro de una transacción y termina con `rollback`.
Los scripts anteriores de reportes y feedback siguen siendo aplicables.
