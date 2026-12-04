# Urpito, asistente flotante

Inicio sustituye el botón ancho Asistente IA por un acceso de 64 × 64 puntos en la esquina inferior derecha, 16 puntos por encima del límite de la pantalla de Inicio. La navegación de pestañas ya ocupa su propio espacio debajo de esa pantalla, de modo que el acceso queda encima de la barra inferior. El contenido tiene margen final para poder desplazar los últimos elementos por encima de Urpito.

El avatar muestra el rostro completo y la silueta de la cabeza de Urpito, con fondo transparente. El [archivo del avatar y su prompt](../assets/URPITO.md) documenta la adaptación de la referencia aportada.

Al tocarlo se abre un panel con esquinas redondeadas, alineado abajo a la derecha. Se adapta al ancho del móvil y limita su ancho a 420 puntos en pantallas grandes; ocupa el 78 % de la altura hasta un máximo de 640 puntos. El teclado ajusta el espacio disponible y la lista de mensajes se desplaza. La entrada parte de 44 puntos y crece hasta 96; el envío usa un botón de 44 puntos. Las sugerencias iniciales son breves y se distribuyen en varias líneas cuando hace falta.

Se minimiza con el botón del encabezado, tocando fuera o con Atrás en Android. El estado vive fuera del Modal, por lo que la pregunta escrita, los mensajes y una respuesta en curso se conservan al minimizarlo. El chat se reinicia al desmontar Inicio o cambiar de cuenta; no se guarda en AsyncStorage. Una respuesta pendiente de una cuenta anterior se descarta al desmontar el componente.

El saludo, el encabezado y la instrucción del modelo usan el nombre Urpito. Las respuestas siguen llegando del mismo servicio real de Firebase AI Logic, con el catálogo de funcionalidades, límite de historial, tiempo de espera y manejo de errores existentes. No se añaden acciones automáticas sobre reservas.

La ruta protegida `/chat` utiliza los mismos componentes y el mismo comportamiento de conversación en una vista completa.

## Verificación

- 37 pruebas aprobadas, incluida la identidad Urpito en la instrucción enviada al modelo.
- Exportación de Expo completada para Android, iOS y web con el avatar incluido.
- Vista web de los componentes reales en una copia local con sesión de demostración, revisada a 390 × 844 y 360 × 640.
- Pregunta real enviada a Firebase AI Logic: «¿Cómo reservo un ambiente?». Se minimizó mientras esperaba la respuesta y se verificó el historial al reabrir. También se conservó un borrador sin enviar.
- Campo de escritura y envío visibles en la vista pequeña, respuesta larga desplazable dentro del panel y consola sin errores ni advertencias durante la revisión.

La comprobación visual se realizó en navegador con tamaños móviles.
