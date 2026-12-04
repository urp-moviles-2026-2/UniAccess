// Única fuente de las funciones que el asistente puede ofrecer.
export const FUNCIONALIDADES = [
  { id: 'explorar', titulo: 'Explorar ambientes', descripcion: 'En Explorar, buscar ambientes deportivos del CESPAR y filtrarlos por deporte; consultar sus detalles. Las canchas son gratis para cuentas cuyo correo termina exactamente en @urp.edu.pe; las tarifas por hora se aplican solo a cuentas externas.' },
  { id: 'reservar', titulo: 'Reservar un ambiente', descripcion: 'Desde el detalle de un ambiente, elegir fecha, bloques horarios disponibles y cantidad de participantes para confirmar una reserva. El total es S/ 0 para cuentas @urp.edu.pe; para visitantes se calcula la tarifa por hora del ambiente por la cantidad de horas. La app no procesa pagos con tarjeta.' },
  { id: 'reservas', titulo: 'Consultar y cancelar reservas', descripcion: 'En Mis reservas, consultar reservas activas e historial, abrir su detalle y cancelar una reserva activa.' },
  { id: 'qr', titulo: 'Ver comprobante QR', descripcion: 'Abrir el detalle de una reserva para mostrar su código QR al ingresar junto con el carnet URP.' },
  { id: 'reportes', titulo: 'Consultar incidencias y feedback', descripcion: 'En Mi perfil, el panel Mis reportes y feedback muestra los envíos de la propia cuenta. Ver todos abre el historial con filtros para incidencias y feedback. Nueva incidencia permite reportar infraestructura, limpieza, iluminación u otro tipo.' },
  { id: 'feedback', titulo: 'Enviar feedback', descripcion: 'Desde Contacto y feedback, enviar una sugerencia, error o consulta con calificación. El mensaje queda guardado y se puede consultar en Mi perfil; no se promete una respuesta ni notificaciones automáticas.' },
  { id: 'perfil', titulo: 'Editar el perfil y cerrar sesión', descripcion: 'En Mi perfil, consultar los datos de la cuenta, abrir Editar datos académicos para modificar facultad y carrera, y cerrar sesión. Estos datos también se pueden completar al registrarse.' },
];
