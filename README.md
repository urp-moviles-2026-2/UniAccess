# UniAccess URP

App de reservas de ambientes deportivos del CESPAR, construida con Expo Router, React Native, Context de sesión, Redux Toolkit y Supabase.

## Ejecutar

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

- [Enlaces de entrega: repositorio, APK finalizado en Expo y presentación](docs/entrega-final.md).
- [Presentación para revisar en PDF](docs/presentacion/UniAccess-URP-Proyecto-Final.pdf).
- [Presentación editable en PowerPoint](docs/presentacion/UniAccess-URP-Proyecto-Final.pptx).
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
