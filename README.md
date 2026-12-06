# UniAccess URP

App de reservas de ambientes deportivos del CESPAR, construida con Expo Router, React Native, Context de sesión, Redux Toolkit y Supabase.

## Problema que resuelve

Reservar una cancha requiere conocer los ambientes disponibles, encontrar un horario libre y conservar un comprobante de la reserva. UniAccess centraliza estas tareas para los ambientes deportivos del CESPAR de la Universidad Ricardo Palma: permite explorar canchas por deporte, consultar horarios y registrar reservas evitando cruces entre usuarios.

La aplicación también permite dar seguimiento a incidencias y feedback, consultar ayuda con el asistente Urpito y gestionar las solicitudes desde un panel de administración. Las reservas son gratuitas para cuentas con dominio `@urp.edu.pe`; a los visitantes se les aplica la tarifa del ambiente.

## Descargar APK para Android

- [Descargar UniAccess URP 1.0.0 (APK)](https://expo.dev/artifacts/eas/CrJYh-bn_X0NjFbtxP1iftBGlsxE40Ifqg-T8ORHT_4.apk).
- [Ver el build finalizado en Expo.dev con EAS Build](https://expo.dev/accounts/dav1d963/projects/uniaccess-urp/builds/71e96905-8f33-41ed-b1b4-b6b289ff084d).

Descarga el archivo, ábrelo en tu teléfono Android y sigue los pasos de instalación. El APK permite usar la aplicación sin Expo Go.

## Uso de la aplicación

1. **Accede a tu cuenta.** Regístrate con tu correo y contraseña, confirma el correo e inicia sesión. Puedes completar o cambiar tu facultad y carrera desde **Mi perfil → Editar datos académicos**.
2. **Busca una cancha.** Desde **Inicio** o **Explorar**, elige un deporte, utiliza el buscador y abre el ambiente que te interese.
3. **Elige el horario.** Selecciona la fecha y los bloques disponibles, completa los datos de la reserva y revisa el importe antes de confirmar la solicitud.
4. **Consulta tu reserva.** En **Mis reservas**, revisa el estado y abre el detalle. El comprobante QR se habilita cuando la reserva está confirmada; las solicitudes pendientes de aprobación muestran su estado.
5. **Pregunta a Urpito.** Toca su rostro flotante en **Inicio** para abrir el chat y pregunta, por ejemplo, **«¿Qué puedo hacer en esta app?»**.
6. **Envía y revisa tus solicitudes.** Desde **Mi perfil**, accede a **Contacto y feedback** o a **Mis reportes y feedback** para registrar mensajes e incidencias y consultar su estado y las respuestas del administrador.
7. **Administra las solicitudes si tienes permiso.** En **Mi perfil → Panel de administración**, las cuentas autorizadas pueden consultar usuarios y reservas, aprobar o rechazar solicitudes y atender incidencias y feedback.

## Capturas de la aplicación final

Capturas de UniAccess en Android, proporcionadas por el equipo. Toca una imagen para verla en tamaño completo.

<table>
  <tr>
    <th>Inicio de sesión</th>
    <th>Inicio y accesos por deporte</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/capturas-finales/01-inicio-sesion.png"><img src="docs/capturas-finales/01-inicio-sesion.png" alt="Login de UniAccess con el logo de la Universidad Ricardo Palma y los campos de correo y contraseña" width="260"></a></td>
    <td align="center"><a href="docs/capturas-finales/02-inicio.png"><img src="docs/capturas-finales/02-inicio.png" alt="Inicio con acceso para reservar una cancha, próxima reserva, deportes y burbuja de Urpito" width="260"></a></td>
  </tr>
  <tr>
    <th>Exploración de ambientes</th>
    <th>Selección de horario y tarifa URP</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/capturas-finales/03-explorar-ambientes.png"><img src="docs/capturas-finales/03-explorar-ambientes.png" alt="Explorador de canchas con buscador, filtros por deporte y horarios libres" width="260"></a></td>
    <td align="center"><a href="docs/capturas-finales/04-horario-tarifa-urp.png"><img src="docs/capturas-finales/04-horario-tarifa-urp.png" alt="Selección del bloque de 18 a 19 horas con tarifa Gratis URP y total de cero soles" width="260"></a></td>
  </tr>
  <tr>
    <th>Reserva confirmada y comprobante QR</th>
    <th>Asistente IA Urpito</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/capturas-finales/05-reserva-confirmada-qr.png"><img src="docs/capturas-finales/05-reserva-confirmada-qr.png" alt="Comprobante de una reserva confirmada con código QR y detalle del ambiente" width="260"></a></td>
    <td align="center"><a href="docs/capturas-finales/06-urpito-chat.png"><img src="docs/capturas-finales/06-urpito-chat.png" alt="Chat de Urpito respondiendo sobre las funciones de UniAccess: explorar, reservar, consultar y cancelar reservas, ver el QR y enviar reportes o feedback" width="260"></a></td>
  </tr>
  <tr>
    <th>Perfil y datos académicos</th>
    <th>Resumen de administración</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/capturas-finales/07-mi-perfil.png"><img src="docs/capturas-finales/07-mi-perfil.png" alt="Perfil con facultad, carrera, edición de datos académicos, estadísticas de reservas e historial personal de reportes y feedback" width="260"></a></td>
    <td align="center"><a href="docs/capturas-finales/08-panel-administracion.png"><img src="docs/capturas-finales/08-panel-administracion.png" alt="Panel de administración del CESPAR con resumen de reservas activas y solicitudes por aprobar" width="260"></a></td>
  </tr>
</table>

## Ejecutar en desarrollo

Con Node.js y npm disponibles:

```sh
npm ci
npm start
```

Abrir el proyecto en Expo Go para **SDK 58** y escanear el QR. PC y teléfono deben poder comunicarse en la misma red. `npm run web` abre la versión web. Desde LAB-06 el ingreso usa cuentas reales de Supabase: registrarse con correo y contraseña y confirmar el correo antes de entrar. No existe una cuenta de demostración precreada en el nuevo proyecto.

La copia local está vinculada al proyecto Supabase propio `bflgxwatdicmxvbqjasy`. Ver [configuración y límites del correo](docs/supabase-propio.md). Reiniciar Metro con `npx expo start -c` después de cambiar `.env`.

Las reservas son gratuitas para cuentas con dominio exacto `@urp.edu.pe`; las tarifas del catálogo se aplican solo a visitantes. La regla se usa también al guardar y mostrar los comprobantes: [tarifas](docs/tarifas.md). El login incorpora el logo original de la URP como identificación del proyecto universitario.

Mi perfil permite editar Facultad y Carrera y ver el historial privado de incidencias y feedback. Los mensajes de Contacto se guardan en Supabase y las alertas usan el diseño de UniAccess: [perfil, feedback y avisos](docs/perfil-feedback-alertas.md).

Registro y edición comparten selectores dependientes: las 20 opciones de facultad filtran los 46 programas recibidos, incluyendo EPEL y Posgrado. Se puede buscar por nombre o código y se validan las combinaciones antes de guardar: [catálogo académico](docs/catalogo-academico.md).

Inicio prioriza la acción de reservar, usa accesos compactos por deporte y conserva el carrusel de destacados. La barra inferior incorpora espacio seguro y altura adaptable al tamaño de letra: [Inicio y navegación móvil](docs/inicio-navegacion.md).

Las cuentas autorizadas acceden desde **Mi perfil → Panel de administración** a reservas, incidencias/reclamos, feedback y usuarios. Las reservas nuevas se guardan en Supabase, con horarios compartidos entre dispositivos, aprobación de solicitudes y protección contra cruces. Las respuestas del administrador aparecen en el perfil del solicitante: [configuración, permisos y reglas](docs/ADMINISTRACION.md).

Se actualizó desde SDK 57 para coincidir con Expo Go del iPhone utilizado en las pruebas del laboratorio. React, React Native y los módulos de Expo se alinean con las versiones recomendadas por SDK 58. `web.output: 'single'` conserva la versión web como SPA, sin introducir renderizado en servidor.

## LAB-05

- [Inventario de formularios](docs/formularios.md): Nueva reserva, Contacto y login.
- [Mapa de navegación](docs/navegacion.md).
- [Mapa de estado](docs/estado.md).
- [Evidencias del iPhone](docs/evidencias/README.md): capturas recibidas y dos casos de envío vacío pendientes.
- [Preparación de entrega y reflexión](docs/lab-05-entrega.md): incluye las evidencias y datos del equipo pendientes.

La rama `lab-05` parte de `lab-04`; no se integra a `main` como parte del laboratorio. En esa versión Contacto realizaba un envío simulado; la versión actual guarda feedback privado en Supabase.

## LAB-06

- [Documentación de Autenticación](docs/autenticacion.md): Servicio elegido (Supabase Auth), justificación, flujos y políticas RLS.
- [Resumen de Modificaciones](MODIFICACIONES.md): Detalle técnico de todos los cambios de arquitectura y componentes.
- [Preparación de Entrega y Reflexión](docs/lab-06-entrega.md): Integrantes, respuestas a las 4 preguntas de reflexión y guía de evidencias.

La rama `lab-06` parte de `lab-05`; incorpora autenticación real con Supabase Auth, sesión persistente con almacenamiento seguro (`expo-secure-store`), formularios con React Hook Form + Zod, logout con limpieza de Redux/AsyncStorage y protección del recurso `reportes` mediante Row Level Security (RLS) en PostgreSQL.

## Entrega del proyecto final

- [Enlaces de entrega: repositorio y APK finalizado en Expo](docs/entrega-final.md).
- [Preparación y compilación del APK con EAS Build](docs/apk-eas.md).

## Verificar

Las pruebas usan el runner integrado de **Node 24 o posterior**, sin instalar otro framework:

```sh
npm test
npm run check:web
npm run check:android
npm run check:ios
```

La exportación Android verifica Metro y Hermes; no genera un APK ni reemplaza las pruebas en el teléfono. Los tests comprueban esquemas, mensajes de obligatorios, limpieza de texto, resolver + handleSubmit antes del dispatch, reset, cruces, aforo, límite de reservas y acciones del store.
# LAB-07 — Asistente IA

Desde Inicio, tocar el rostro flotante de **Urpito**, encima de la barra inferior, para abrir el chat (requiere sesión). Se puede minimizar y reabrir conservando la conversación mientras se mantiene la pantalla. Implementado con Firebase AI Logic y catálogo de funciones reales de UniAccess. Supabase continúa a cargo de autenticación y reportes. Ver [chat de Urpito](docs/urpito-chat.md).

Firebase AI Logic está habilitado en el proyecto `uniaccess-urp` y se verificaron respuestas reales, contexto y rechazo de pagos con tarjeta. La copia local tiene su `.env` configurado. Para otro equipo, ver [configuración y pruebas del lab 7](docs/LAB-07.md). El archivo `.env.example` indica las variables necesarias; `.env` no se sube al repositorio.
