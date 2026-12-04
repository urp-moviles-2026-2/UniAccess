# Inicio y navegación móvil

El rediseño da prioridad a reservar una cancha y acceder a la próxima reserva. El saludo ocupa un encabezado compacto; la información académica se consulta en Perfil.

## Jerarquía de Inicio

1. Una acción principal **Reservar una cancha**, con contraste alto y una zona táctil de al menos 52 puntos. Lleva a Explorar, donde están la búsqueda y los filtros.
2. El beneficio URP o la indicación de tarifas para visitantes se presenta en una línea de apoyo.
3. La próxima reserva aparece únicamente cuando existe, con fecha, horario, estado y acceso al comprobante. Las solicitudes pendientes muestran **Ver reserva**.
4. Los cinco deportes son accesos de icono y texto, sin tarjetas grandes. Con texto ampliado o pantallas estrechas se distribuyen en más filas.
5. **Ambientes destacados** conserva sus tarjetas con imagen, estado y precio y su desplazamiento horizontal. **Ver todos** tiene un área táctil de al menos 44 puntos.
6. Instrucciones y horarios se consultan desde dos filas de ayuda que abren los diálogos con el tema de la app.

La ausencia de reservas permite ir directamente a la acción principal. Urpito mantiene su acceso flotante y el contenido conserva margen al final para desplazar los últimos elementos por encima de él.

Los accesos desde Inicio inician una búsqueda nueva: **Reservar una cancha** y **Ver todos** restablecen categoría, texto y disponibilidad; cada deporte preselecciona su categoría. El catálogo vuelve al inicio de su desplazamiento. Al regresar del detalle de una cancha se conserva la búsqueda en curso.

## Barra inferior

El alto de contenido parte de 68 puntos y crece con la escala de fuente del sistema. A ese alto se suma el área inferior reportada por `useSafeAreaInsets`, con un mínimo de 12 puntos. Se separan explícitamente el icono y la etiqueta, se usa un interlineado de 18 puntos y se ajusta el relleno tipográfico de Android con `includeFontPadding: false`.

Las etiquetas conservan el escalado de accesibilidad. La etiqueta breve **Reservas** conduce a la pantalla **Mis reservas**. La barra se oculta cuando aparece el teclado. Los colores activo e inactivo utilizan texto oscuro con contraste sobre el fondo blanco.

Referencias de implementación: [pestañas de Expo Router](https://docs.expo.dev/router/advanced/tabs/), [opciones de la barra inferior](https://reactnavigation.org/docs/bottom-tab-navigator/) y [propiedades tipográficas de React Native](https://reactnative.dev/docs/text-style-props).

## Comprobaciones

La revisión visual se hace en una copia local con sesión de demostración, a 360 × 800 y con áreas seguras superior e inferior de 24 puntos simuladas. Se revisan etiquetas normales y ampliadas al 140 %: las cuatro permanecen dentro de sus botones y por encima del área inferior reservada. Esto comprueba el diseño en navegador; no equivale a operar el S20 FE físico.

Se verificaron Inicio vacío, desplazamiento horizontal de los destacados y el recorrido **Reservar una cancha → cancha → horario → confirmación → próxima reserva en Inicio → comprobante QR**, con una reserva local de prueba. También se verificó el acceso por deporte a la categoría Vóley.

La regresión de filtros pasó: después de seleccionar Vóley, escribir una búsqueda y activar disponibilidad, **Ver todos** volvió a mostrar los ocho ambientes con búsqueda vacía. La consola no registró errores ni advertencias durante la revisión. Pasaron las 37 pruebas existentes y la exportación de Expo para Android, iOS y web.
