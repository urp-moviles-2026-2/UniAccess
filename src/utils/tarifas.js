// El correo proviene de la sesión autenticada, nunca del formulario de reserva.
export function esComunidadURP(correo) {
  return typeof correo === 'string' && /^[^\s@]+@urp\.edu\.pe$/i.test(correo.trim());
}

export function tarifaAplicable(tarifaExternaPorHora, correo) {
  return esComunidadURP(correo) ? 0 : tarifaExternaPorHora;
}

export function calcularImporte(tarifaExternaPorHora, horas, correo) {
  return tarifaAplicable(tarifaExternaPorHora, correo) * horas.length;
}

export function etiquetaTarifa(tarifaExternaPorHora, correo) {
  return esComunidadURP(correo) ? 'Gratis URP' : `S/ ${tarifaExternaPorHora}`;
}

// Las reservas nuevas conservan su clasificación e importe originales.
// Los comprobantes antiguos sin clasificación usan la cuenta que los tiene guardados.
export function importeReserva(reserva, correoActual) {
  if (reserva.tipoTarifa === 'urp') return 0;
  if (reserva.tipoTarifa === 'externo') return reserva.monto;
  return esComunidadURP(correoActual) ? 0 : reserva.monto;
}

export function etiquetaImporteReserva(reserva, correoActual) {
  const esURP = reserva.tipoTarifa === 'urp' ||
    (!reserva.tipoTarifa && esComunidadURP(correoActual));
  return esURP ? 'Gratis URP · S/ 0' : `S/ ${importeReserva(reserva, correoActual)}`;
}
