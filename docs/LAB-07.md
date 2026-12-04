# LAB-07 — Asistente de UniAccess

Rama `lab-07`, creada desde `lab-06`. Se conserva Supabase para autenticación y reportes. No se integra a `main`.

## Estado verificado — 2 de diciembre de 2026

### Corrección posterior del chat y tarifas

Se reprodujo un fallo real HTTP 401: `Firebase App Check token is invalid`. La consola tenía protección básica **Aplicada** para Firebase AI Logic. Con autorización expresa del dueño, se cambió únicamente esa API a **No aplicado (solo supervisión)** para las pruebas del laboratorio con Expo Go. La consola anuncia que volverá a aplicarlo automáticamente el **21 de enero de 2027**; antes de distribuir la app se necesita un build con App Check válido. El cambio puede tardar hasta 15 minutos en propagarse.

Después del ajuste el servicio real volvió a responder. El chat ahora distingue errores de App Check, permisos, cuota, modelo, tiempo de espera y red, y permite reintentar una pregunta fallida. No utiliza respuestas simuladas como sustituto del modelo.

El catálogo informa la regla de tarifas de este proyecto: las cuentas con dominio exacto `@urp.edu.pe` reservan gratis; las cuentas externas usan las tarifas por hora del catálogo. El prompt no inventa medios de pago.

Se creó el proyecto Firebase `uniaccess-urp` y la app web `UniAccess Expo`. La consola confirma Gemini Developer API habilitada. La configuración pública se guardó en el `.env` local (ignorado por Git), manteniendo la autenticación de Supabase.

Se ejecutó el servicio real `preguntar` con Firebase AI Logic y `gemini-3.5-flash-lite`, sin mocks: respondió las funcionalidades del catálogo, conservó el contexto de “¿Y cómo hago la primera?” y explicó que el pago con tarjeta no está disponible. Las llamadas se completaron sin errores de App Check. Esto verifica el servicio; todavía falta la comprobación visual y captura desde un teléfono del equipo.

Para ejecutar esta copia local, reiniciar Metro con `npx expo start -c`. En otro equipo es necesario configurar su `.env`; no se publica este archivo en GitHub.

## Configuración en otro equipo

1. Crear o abrir un proyecto en https://console.firebase.google.com/ y registrar una app web.
2. Abrir AI Logic → Comenzar → Gemini Developer API.
3. Copiar a `.env` los cuatro valores públicos del `firebaseConfig` indicados en `.env.example`.
4. Para Expo Go, si App Check está obligatorio para Firebase AI Logic, dejar de aplicarlo para esta prueba de laboratorio. La configuración de producción requiere su protección correspondiente.
5. Usar `EXPO_PUBLIC_GEMINI_MODEL=gemini-3.5-flash-lite` o un modelo disponible en el proyecto.
6. Ejecutar `npm ci` y `npx expo start -c`.

No se necesita una clave de Gemini. No publicar `.env`. La configuración de Supabase por sí sola no habilita Firebase AI Logic. Sin configuración Firebase, el chat informa la falta de configuración y el resto de la app sigue disponible.

Referencia oficial: https://firebase.google.com/docs/ai-logic/get-started?platform=web

## Implementación

- `src/ai/funcionalidades.js`: catálogo de seis funcionalidades existentes.
- `src/lib/firebase.js`: inicialización diferida de una app Firebase con nombre, sin modificar Supabase.
- `src/services/asistente.js`: único importador de `firebase/ai`, prompt de dominio, últimos diez mensajes válidos, agrupación de turnos tras errores y tiempo límite de 30 segundos.
- `src/hooks/useConversacionAsistente.js`: bienvenida de Urpito, conversación en memoria, bloqueo de doble envío, estado y errores recuperables.
- `src/components/AsistenteFlotante.js`: acceso flotante y chat desplegable de Urpito. `ConversacionAsistente.js` comparte la interfaz con `src/screens/ChatScreen.js`.
- `src/app/chat.js`: protección de sesión incluso al abrir la ruta directamente. La pantalla se desmonta al cerrar sesión.
- Inicio → rostro de Urpito: abre el chat sobre la pantalla, con opción para minimizar sin perder los mensajes. La ruta `/chat` conserva una vista completa protegida.

## Comprobación en teléfono (requiere Firebase configurado)

- Iniciar sesión y tocar el rostro de Urpito en la esquina inferior derecha de Inicio.
- Pulsar “¿Qué puedo hacer en esta app?” y comprobar las seis funciones del catálogo.
- Preguntar “¿y cómo hago la primera?” para verificar contexto.
- Preguntar “quiero pagar con tarjeta”: debe indicar que no está disponible.
- Preguntar sobre un tema ajeno: debe limitarse a UniAccess.
- Comprobar bloqueo de mensajes vacíos y del envío mientras responde.
- Desconectar Wi-Fi/datos, enviar, comprobar el error y volver a intentar con conexión.
- Cerrar sesión y abrir `/chat`: debe dirigir a login sin conservar la conversación.
- Revisar reservas, QR, cancelación y reportes del lab 6.

## Entrega del equipo

Pendiente de los integrantes: probar respuestas en el teléfono y capturar la pregunta inicial con la respuesta real. Cada integrante debe aportar sus propios commits; no se atribuyen contribuciones ficticias.

El enunciado pide un sub-issue del hilo #25 con nombres, correos, usuarios GitHub, contribuciones, captura y enlace a `lab-07`. No se creó un sub-issue ni se publicó una captura simulada. Completar esos datos y la evidencia antes de cerrar la entrega.
