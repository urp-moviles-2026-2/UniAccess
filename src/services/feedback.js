import { supabase } from '../lib/supabase';
import { contactoSchema } from '../schemas/contactoSchema';

export const aFeedback = (fila) => ({
  id: fila.id, tipoRegistro: 'feedback', tipo: fila.tipo,
  titulo: fila.tipo === 'sugerencia' ? 'Sugerencia' : fila.tipo === 'error' ? 'Error de la app' : 'Consulta',
  descripcion: fila.mensaje, calificacion: fila.calificacion, creadoEn: fila.creado_en,
  estado: fila.estado, respuesta: fila.respuesta, actualizadoEn: fila.actualizado_en,
});

export async function crearFeedback(datos) {
  const validos = contactoSchema.parse(datos);
  const { aceptaTerminos, ...campos } = validos;
  const { data, error } = await supabase.from('feedback')
    .insert([{ ...campos, acepta_terminos: aceptaTerminos }]).select('*').single();
  if (error) throw error;
  return aFeedback(data);
}

export async function getMisFeedbacks() {
  const { data: { user }, error: sesionError } = await supabase.auth.getUser();
  if (sesionError) throw sesionError;
  if (!user) throw new Error('Inicia sesión');
  const { data, error } = await supabase.from('feedback').select('*').eq('user_id', user.id).order('creado_en', { ascending: false });
  if (error) throw error;
  return (data || []).map(aFeedback);
}
