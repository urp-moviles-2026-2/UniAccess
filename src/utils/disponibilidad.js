// src/utils/disponibilidad.js
// Disponibilidad real, sin datos de identidad de otros solicitantes.

import { esHoy, horaAMinutos, horaActualEnMinutos } from './fechas';

export const BLOQUES_HORARIOS = [
  '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00',
];

export function horarioAtencion(fechaISO) {
  const dia = new Date(`${fechaISO}T12:00:00`).getDay();
  return { inicio: dia === 0 ? 8 : 7, cierre: dia === 0 ? 14 : dia === 6 ? 18 : 22 };
}

export function bloqueDisponible(ambienteId, fechaISO, hora, ocupados = []) {
  const numero = horaAMinutos(hora) / 60;
  const { inicio, cierre } = horarioAtencion(fechaISO);
  if (!BLOQUES_HORARIOS.includes(hora) || numero < inicio || numero >= cierre) return false;
  if (esHoy(fechaISO) && horaAMinutos(hora) <= horaActualEnMinutos()) return false;
  return !ocupados.some((b) => b.ambienteId === ambienteId && b.fecha === fechaISO && b.hora === hora);
}

export function bloquesDelDia(ambienteId, fechaISO, ocupados = []) {
  const { inicio, cierre } = horarioAtencion(fechaISO);
  return BLOQUES_HORARIOS.filter((hora) => Number(hora.slice(0,2)) >= inicio && Number(hora.slice(0,2)) < cierre).map((hora) => ({
    hora,
    disponible: bloqueDisponible(ambienteId, fechaISO, hora, ocupados),
  }));
}

export function resumenDelDia(ambienteId, fechaISO, ocupados = []) {
  const bloques = bloquesDelDia(ambienteId, fechaISO, ocupados);
  const libres = bloques.filter((bloque) => bloque.disponible).length;
  return { total: bloques.length, libres, ocupados: bloques.length - libres };
}

// Se usa en las tarjetas del listado para mostrar "x horarios libres"
export function libresEnProximosDias(ambienteId, dias = 3, ocupados = []) {
  const hoy = new Date();
  let total = 0;
  for (let i = 0; i < dias; i += 1) {
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() + i);
    const iso = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
    total += resumenDelDia(ambienteId, iso, ocupados).libres;
  }
  return total;
}

// Estado que se muestra en la tarjeta del ambiente
export function estadoAmbiente(ambiente, ocupados = []) {
  if (ambiente.mantenimiento) return 'mantenimiento';
  const hoy = new Date();
  const iso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  return resumenDelDia(ambiente.id, iso, ocupados).libres > 0 ? 'disponible' : 'ocupado';
}
