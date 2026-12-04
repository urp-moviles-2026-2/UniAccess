import { getMisReportes } from './reportes';
import { getMisFeedbacks } from './feedback';

export function combinarActividad(reportes, feedbacks) {
  return [
    ...reportes.map((item) => ({ ...item, tipoRegistro: 'incidencia', clave: `incidencia-${item.id}` })),
    ...feedbacks.map((item) => ({ ...item, tipoRegistro: 'feedback', clave: `feedback-${item.id}` })),
  ].sort((a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime());
}

export async function getMiActividad() {
  // Ambas tablas aplican auth.uid() en el servidor, sin aceptar un dueño desde la UI.
  const [reportes, feedbacks] = await Promise.all([getMisReportes(), getMisFeedbacks()]);
  return combinarActividad(reportes, feedbacks);
}
