// Única fuente de las funciones que el asistente puede ofrecer.
export const FUNCIONALIDADES = [
  { id: 'explorar', titulo: 'Explorar ambientes', descripcion: 'En Explorar, buscar ambientes deportivos del CESPAR y filtrarlos por deporte; consultar sus detalles. Las canchas son gratis para cuentas cuyo correo termina exactamente en @urp.edu.pe; las tarifas por hora se aplican solo a cuentas externas.' },
  { id: 'reservar', titulo: 'Reservar un ambiente', descripcion: 'Desde el detalle de un ambiente, elegir fecha, bloques horarios disponibles y cantidad de participantes para confirmar una reserva. El total es S/ 0 para cuentas @urp.edu.pe; para visitantes se calcula la tarifa por hora del ambiente por la cantidad de horas. La app no procesa pagos con tarjeta.' },
  { id: 'reservas', titulo: 'Consultar y cancelar reservas', descripcion: 'En Mis reservas, consultar reservas activas e historial, abrir su detalle y cancelar una reserva activa.' },
  { id: 'qr', titulo: 'Ver comprobante QR', descripcion: 'Abrir el detalle de una reserva para mostrar su código QR al ingresar junto con el carnet URP.' },
  { id: 'reportes', titulo: 'Registrar y consultar incidencias', descripcion: 'Desde Perfil, abrir Mis reportes para crear incidencias de infraestructura, limpieza, iluminación u otro tipo y consultar los reportes de la cuenta.' },
  { id: 'perfil', titulo: 'Consultar el perfil y cerrar sesión', descripcion: 'En Perfil, ver los datos de la cuenta y cerrar sesión.' },
];
