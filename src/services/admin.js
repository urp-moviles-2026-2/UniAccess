import { supabase } from '../lib/supabase';

export const SECCIONES_ADMIN = [
  { id: 'resumen', titulo: 'Resumen', icono: 'grid-outline' },
  { id: 'reservas', titulo: 'Reservas', icono: 'calendar-outline' },
  { id: 'reportes', titulo: 'Incidencias', icono: 'construct-outline' },
  { id: 'feedback', titulo: 'Feedback', icono: 'chatbubbles-outline' },
  { id: 'usuarios', titulo: 'Usuarios', icono: 'people-outline' },
];
export const ESTADOS_ADMIN = {
  reservas: ['pendiente', 'confirmada', 'finalizada', 'cancelada', 'rechazada'],
  reportes: ['abierto', 'en_revision', 'resuelto', 'rechazado'],
  feedback: ['nuevo', 'en_revision', 'atendido'], usuarios: [],
};
export const etiquetaEstado = (estado) => ({ en_revision: 'En revisión', abierto: 'Abierto', nuevo: 'Nuevo',
  resuelto: 'Resuelto', rechazado: 'Rechazado', atendido: 'Atendido', pendiente: 'Pendiente',
  confirmada: 'Confirmada', finalizada: 'Finalizada', cancelada: 'Cancelada', rechazada: 'Rechazada',
}[estado] || estado);

async function llamar(nombre, parametros) {
  const { data, error } = await supabase.rpc(nombre, parametros);
  if (error) throw error;
  return data;
}
export const consultarPermisoAdmin = () => llamar('es_administrador');
export const obtenerResumenAdmin = () => llamar('admin_resumen');
export const listarAdmin = (tipo, { buscar = '', estado = '', pagina = 0, usuario = null, id = null } = {}) =>
  llamar('admin_listar', { p_tipo: tipo, p_buscar: buscar.trim().slice(0,120), p_estado: estado,
    p_pagina: pagina, p_usuario: usuario, p_id: id });
export const gestionarReservaAdmin = (id, estado, motivo = '') => llamar('admin_gestionar_reserva', {
  p_id: id, p_estado: estado, p_motivo: motivo.trim(),
});
export const atenderAdmin = (tipo, id, estado, respuesta) => llamar('admin_atender', {
  p_tipo: tipo, p_id: id, p_estado: estado, p_respuesta: respuesta.trim(),
});
