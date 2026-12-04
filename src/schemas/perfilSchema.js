import { z } from 'zod';
import { esComunidadURP } from '../utils/tarifas';
import { FACULTADES, carreraPerteneceAFacultad } from '../data/academicos';

const campoAcademico = z.string().trim().max(120, 'Máximo 120 caracteres')
  .refine((valor) => !valor || valor.length >= 2, 'Escribe al menos 2 caracteres').default('');

export const datosAcademicos = { facultad: campoAcademico, carrera: campoAcademico };

export function validarAcademicos(datos, ctx, correo) {
  const obligatorios = esComunidadURP(correo) || Boolean(datos.facultad || datos.carrera);
  const facultadValida = FACULTADES.some((item) => item.nombre === datos.facultad);
  if (obligatorios && !datos.facultad) ctx.addIssue({ code: 'custom', path: ['facultad'], message: 'Selecciona tu facultad' });
  else if (datos.facultad && !facultadValida) ctx.addIssue({ code: 'custom', path: ['facultad'], message: 'Selecciona una facultad de la lista' });
  if (obligatorios && !datos.carrera) ctx.addIssue({ code: 'custom', path: ['carrera'], message: 'Selecciona tu carrera o programa' });
  else if (datos.carrera && facultadValida && !carreraPerteneceAFacultad(datos.facultad, datos.carrera)) {
    ctx.addIssue({ code: 'custom', path: ['carrera'], message: 'Selecciona una carrera que corresponda a tu facultad' });
  }
}

export const crearPerfilSchema = (correo) => z.object(datosAcademicos)
  .superRefine((datos, ctx) => validarAcademicos(datos, ctx, correo));
