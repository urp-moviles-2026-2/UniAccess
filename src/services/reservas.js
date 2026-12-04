import { supabase } from '../lib/supabase';

export const aReserva = (r) => ({
  id: r.id, codigo: r.codigo, ambienteId: r.ambiente_id, fecha: r.fecha, horas: r.horas,
  personas: r.personas, nombreGrupo: r.nombre_grupo, celular: r.celular,
  tipoActividad: r.tipo_actividad, observaciones: r.observaciones, estado: r.estado,
  creadaEn: r.creada_en, tipoTarifa: r.tipo_tarifa, tarifaPorHora: Number(r.tarifa_por_hora),
  monto: Number(r.monto), motivoCancelacion: r.motivo_cancelacion, canceladaEn: r.cancelada_en,
});

export async function obtenerMisReservas(userId) {
  // Un administrador también ve únicamente sus reservas dentro del área personal.
  const items = [];
  for (let desde = 0; ; desde += 500) {
    const { data, error } = await supabase.from('reservas').select('*').eq('user_id', userId)
      .eq('oculta_usuario', false).order('creada_en', { ascending: false }).order('id')
      .range(desde, desde + 499);
    if (error) throw error;
    items.push(...data.map(aReserva));
    if (data.length < 500) return items;
  }
}

export async function obtenerDisponibilidad() {
  const bloques = [];
  for (let desde = 0; ; desde += 500) {
    const { data, error } = await supabase.rpc('disponibilidad_reservas')
      .order('fecha').order('ambiente_id').order('hora').range(desde, desde+499);
    if (error) throw error;
    bloques.push(...data.map((b) => ({ ambienteId: b.ambiente_id, fecha: b.fecha, hora: b.hora })));
    if (data.length < 500) return bloques;
  }
}

export async function crearReservaRemota(datos, solicitudId) {
  const { ambienteId, fecha, horas, personas, nombreGrupo, celular, tipoActividad, observaciones } = datos;
  const { data, error } = await supabase.rpc('crear_reserva', {
    p_datos: { ambienteId, fecha, horas, personas, nombreGrupo, celular, tipoActividad, observaciones },
    p_solicitud: solicitudId,
  }).single();
  if (error) throw error;
  return aReserva(data);
}

export async function cancelarReservaRemota(id) {
  const { data, error } = await supabase.rpc('cancelar_mi_reserva', { p_id: id }).single();
  if (error) throw error;
  return aReserva(data);
}

export async function ocultarReservaRemota(id) {
  const { error } = await supabase.rpc('ocultar_mi_reserva', { p_id: id });
  if (error) throw error;
}

export function mensajeDeDatos(error) {
  if (error?.code === 'P0001') return error.message;
  if (error?.code === '42501') return 'Tu cuenta no tiene permiso para realizar esta acción. Vuelve a iniciar sesión.';
  if (error?.code === '23505') return 'El horario ya fue reservado. Actualiza los horarios y elige otro bloque.';
  if (/23514|23502|22P02|22007|22008/.test(error?.code || '')) return 'Revisa los datos e inténtalo nuevamente.';
  return 'No pudimos conectar con UniAccess. Revisa tu conexión y vuelve a intentarlo.';
}
