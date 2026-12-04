# Supabase propio — UniAccess URP

Configuración realizada el 3 de diciembre de 2026 en la organización del usuario, con plan gratuito y región West US (Oregon).

- Proyecto: `UniAccess URP` (`bflgxwatdicmxvbqjasy`).
- URL: `https://bflgxwatdicmxvbqjasy.supabase.co`.
- Data API habilitada. La app usa exclusivamente la clave pública publishable en su variable histórica `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- La copia local tiene el `.env` actualizado; no está versionado. No se usa ni publica la contraseña de Postgres o una clave `service_role`.
- Registro con correo/contraseña habilitado y confirmación del correo activa. No se habilitaron inicios anónimos.
- Tabla `public.reportes` con las columnas que usa la app y políticas RLS de lectura e inserción del dueño.
- Se concedieron solo SELECT e INSERT al rol `authenticated`. El acceso anónimo a la tabla se rechaza.
- Firebase AI Logic sigue siendo un servicio separado; se conserva su configuración.

## Reproducir el esquema

Ejecutar `supabase/migrations/202612030001_reportes.sql` en el SQL Editor del proyecto. El script conserva las tablas y políticas existentes y no crea usuarios de prueba.

`supabase/tests/reportes_rls.sql` prueba dos identidades temporales dentro de una transacción que se revierte: creación y lectura propia, bloqueo de lectura ajena y bloqueo de inserción suplantando al dueño. El script se ejecutó correctamente en el proyecto nuevo y no dejó usuarios ni reportes de prueba.

## Primera cuenta de la app

1. En esta carpeta, ejecutar `npx expo start -c` y abrir el QR con Expo Go.
2. Pulsar “Regístrate aquí” y usar un correo propio. La contraseña de la app es independiente de la contraseña de Postgres y de la cuenta del panel Supabase.
3. Confirmar el correo recibido y volver a UniAccess para iniciar sesión. El servidor puede redirigir al Site URL predeterminado después de confirmar; no es necesario iniciar sesión en ese sitio para volver a la app.
4. Desde Perfil, abrir los reportes; desde Inicio, abrir el asistente IA.

Las cuentas y reportes del proyecto anterior no se copiaron: para trasladarlos hace falta acceso o una exportación de ese proyecto. Las reservas y el catálogo de ambientes conservan el almacenamiento local de los laboratorios anteriores.

## Correos de confirmación

El envío de correo predeterminado de Supabase está limitado a direcciones de miembros de la organización y tiene una cuota pequeña. Para la primera prueba, usar el correo de la cuenta propietaria de Supabase. Para permitir registro de otros estudiantes o integrantes, hace falta configurar un proveedor SMTP propio (host, puerto, usuario, contraseña y remitente autorizado) o crear sus cuentas de prueba manualmente desde el panel.

No se desactivó la confirmación de correo para eludir esta limitación. La app muestra un aviso cuando debe confirmarse el correo y mensajes específicos de límites de envío.

Fuentes oficiales: [Registro con correo](https://supabase.com/docs/reference/javascript/auth-signup) y [límites del SMTP predeterminado](https://supabase.com/docs/guides/auth/auth-smtp).

## Verificación realizada

- Auth settings responde HTTP 200, Email habilitado, registro activo y confirmación obligatoria.
- El endpoint de login responde HTTP 400 `invalid_credentials` para una identidad ficticia inexistente: se alcanza el servidor de autenticación, sin el antiguo error de DNS.
- GET de reportes con la clave pública y sin sesión devuelve HTTP 401, código PostgreSQL 42501.
- Prueba real de RLS en PostgreSQL completada con éxito y revertida.
- Pruebas unitarias del registro cubren la respuesta sin sesión y con sesión; la app espera la confirmación cuando corresponde.
- Pasaron las 22 pruebas automatizadas y la exportación de Metro para web, Android e iOS.

El primer registro con un correo real y la comprobación en teléfono los completa el dueño de esa cuenta; no se inventaron credenciales compartidas.
