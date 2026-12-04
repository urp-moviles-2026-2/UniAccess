// src/services/reportes.js - Consumo del recurso protegido con Row Level Security (RLS) en Supabase (LAB-06)
import { supabase } from '../lib/supabase';
import { reporteSchema } from '../schemas/reporteSchema';

const aReporte = (r) => ({
  id: r.id,
  titulo: r.titulo,
  descripcion: r.descripcion ?? '',
  categoria: r.categoria ?? 'infraestructura',
  creadoEn: r.creado_en ?? new Date().toISOString(),
  estado: r.estado, respuesta: r.respuesta, actualizadoEn: r.actualizado_en,
});

/**
 * Obtiene los reportes del usuario actual.
 * El filtro por dueño mantiene privada esta vista personal incluso si la cuenta
 * también es administradora. RLS valida los permisos en el servidor.
 */
export async function getMisReportes() {
  const { data: { user }, error: sesionError } = await supabase.auth.getUser();
  if (sesionError) throw sesionError;
  if (!user) throw new Error('Inicia sesión');
  const { data, error } = await supabase
    .from('reportes')
    .select('*')
    .eq('user_id', user.id)
    .order('creado_en', { ascending: false });

  if (error) throw error;
  return (data || []).map(aReporte);
}

/**
 * Registra un nuevo reporte en la tabla protegida.
 * El campo user_id se asigna automáticamente a auth.uid() en Postgres
 * y es validado por la política RLS 'cada usuario crea sus reportes'.
 */
export async function crearReporte({ titulo, descripcion, categoria }) {
  const validos = reporteSchema.parse({ titulo, descripcion, categoria: categoria || 'infraestructura' });
  const { data, error } = await supabase
    .from('reportes')
    .insert([
      {
        ...validos,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return aReporte(data);
}
