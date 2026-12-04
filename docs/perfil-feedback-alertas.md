# Perfil, feedback y avisos de UniAccess

## Historial privado de envíos

Contacto y feedback ahora registra mensajes reales en Supabase. Solo muestra éxito después de que el servidor confirma el guardado; si falla, conserva los datos escritos y permite reintentar.

Mi perfil incluye el panel **Mis reportes y feedback**: conteos de incidencias y feedback, los tres envíos más recientes y **Ver todos**. El historial completo permite filtrar Todos, Incidencias o Feedback. Al regresar a la pantalla se actualizan los datos. Al cambiar de cuenta se ocultan de inmediato los datos anteriores y se descartan las respuestas pendientes de esa sesión.

Las incidencias siguen en `public.reportes`; el feedback se guarda en `public.feedback`. Ambas tablas asignan el dueño con `auth.uid()` y solo admiten SELECT e INSERT del propio usuario autenticado. No se aceptan identificadores de dueño desde los formularios. No se añadieron respuestas de administradores ni notificaciones de atención.

La migración `supabase/migrations/202612030002_feedback.sql` ya se aplicó al proyecto `bflgxwatdicmxvbqjasy`. La prueba `supabase/tests/feedback_rls.sql` pasó en la base real y revirtió todos sus datos temporales.

## Datos académicos

El registro incluye selectores de Facultad y Carrera; son obligatorios para correos del dominio exacto `@urp.edu.pe` y opcionales para visitantes. Primero se elige facultad y después una carrera compatible. Se pueden modificar en **Mi perfil → Editar datos académicos**. El [catálogo académico](catalogo-academico.md) documenta las 20 categorías, los 46 programas y las referencias URP.

Se guardan en los metadatos de la propia cuenta usando `supabase.auth.updateUser`. No se cambia el correo ni la condición URP al editar estos campos. Las cuentas anteriores conservan el valor de `escuela` como carrera cuando existe; no se asigna una facultad inventada. El cambio de metadatos actualiza la sesión y persiste al volver a iniciar sesión.

## Alertas con el tema de la app

`AlertasProvider` y `DialogoAlerta` reemplazan los diálogos nativos y `window.alert` en toda la app: confirmaciones de reserva, cancelación, eliminación, cierre de sesión, horarios, reglamento, límites y envíos. Usan los colores, iconos, tipografía y botones existentes.

Los avisos se encolan para evitar superposiciones. Una acción no se ejecuta dos veces mientras está pendiente; los errores se muestran con el mismo componente. El botón Atrás cierra el aviso sin ejecutar una acción destructiva. La cola se vacía al cambiar de cuenta.

## Verificación

- Pruebas de esquemas de registro y perfil, compatibilidad de cuentas anteriores y persistencia de metadatos en las llamadas del servicio.
- Pruebas del envío de feedback: validación, consentimiento obligatorio y exclusión de identificadores de dueño manipulados.
- Prueba del historial combinado: orden por fecha, claves de tipo e id sin colisiones y error recuperable cuando falla el servidor.
- Prueba real de PostgreSQL: lectura y creación propia, bloqueo de lectura ajena e inserción suplantando a otra cuenta, y rechazo de calificaciones inválidas.

Fuentes: [Actualizar metadatos de la cuenta](https://supabase.com/docs/reference/javascript/auth-updateuser) y [RLS de Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security).
