import { z } from 'zod';
export const CATEGORIAS_REPORTE = [
  { valor: 'infraestructura', etiqueta: 'Infraestructura' },
  { valor: 'limpieza', etiqueta: 'Limpieza' },
  { valor: 'iluminacion', etiqueta: 'Iluminación' },
  { valor: 'otro', etiqueta: 'Otro' },
];
export const reporteSchema = z.object({
  titulo: z.string().trim().min(3, 'Escribe al menos 3 caracteres').max(120, 'Máximo 120 caracteres'),
  descripcion: z.string().trim().max(1000, 'Máximo 1000 caracteres').default(''),
  categoria: z.enum(['infraestructura', 'limpieza', 'iluminacion', 'otro']),
});
