import { z } from 'zod';
import { esComunidadURP } from '../utils/tarifas';

const campoAcademico = z.string().trim().max(120, 'Máximo 120 caracteres')
  .refine((valor) => !valor || valor.length >= 2, 'Escribe al menos 2 caracteres').default('');

export const datosAcademicos = { facultad: campoAcademico, carrera: campoAcademico };

export function validarAcademicos(datos, ctx, correo) {
  if (!esComunidadURP(correo)) return;
  for (const campo of ['facultad', 'carrera']) {
    if (!datos[campo]) ctx.addIssue({ code: 'custom', path: [campo],
      message: campo === 'facultad' ? 'Ingresa tu facultad' : 'Ingresa tu carrera' });
  }
}

export const crearPerfilSchema = (correo) => z.object(datosAcademicos)
  .superRefine((datos, ctx) => validarAcademicos(datos, ctx, correo));
