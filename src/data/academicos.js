// Categorías solicitadas para UniAccess. Los códigos y programas provienen de las
// capturas del registro URP; la relación académica se documenta en docs/catalogo-academico.md.
export const FACULTADES = [
  { id: 'arquitectura', nombre: 'FACULTAD DE ARQUITECTURA' },
  { id: 'psicologia', nombre: 'FACULTAD DE PSICOLOGÍA' },
  { id: 'humanidades', nombre: 'FACULTAD DE HUMANIDADES Y LENGUAS MODERNAS' },
  { id: 'mecatronica', nombre: 'FACULTAD DE INGENIERÍA MECATRÓNICA' },
  { id: 'informatica', nombre: 'FACULTAD DE INGENIERÍA INFORMÁTICA' },
  { id: 'industrial', nombre: 'FACULTAD DE INGENIERÍA INDUSTRIAL' },
  { id: 'electronica', nombre: 'FACULTAD DE INGENIERÍA ELECTRÓNICA' },
  { id: 'civil', nombre: 'FACULTAD DE INGENIERÍA CIVIL' },
  { id: 'turismo', nombre: 'TURISMO, HOTELERÍA Y GASTRONOMÍA' },
  { id: 'negocios-globales', nombre: 'ADMINISTRACIÓN DE NEGOCIOS GLOBALES' },
  { id: 'contabilidad', nombre: 'CONTABILIDAD Y FINANZAS' },
  { id: 'administracion', nombre: 'ADMINISTRACIÓN Y GERENCIA' },
  { id: 'marketing', nombre: 'MARKETING GLOBAL Y ADMINISTRACIÓN COMERCIAL' },
  { id: 'economia', nombre: 'ECONOMÍA' },
  { id: 'derecho', nombre: 'FACULTAD DE DERECHO' },
  { id: 'medicina', nombre: 'MEDICINA HUMANA' },
  { id: 'veterinaria', nombre: 'VETERINARIA' },
  { id: 'biologia', nombre: 'BIOLOGÍA' },
  { id: 'epel', nombre: 'EPEL' },
  { id: 'posgrado', nombre: 'POSGRADO' },
];

export const CARRERAS = [
  { codigo: '34', nombre: 'Administración de Negocios Globales', facultadId: 'negocios-globales' },
  { codigo: '32', nombre: 'Administración y Gerencia', facultadId: 'administracion' },
  { codigo: '36', nombre: 'Administración y Gerencia-EPEL', facultadId: 'epel' },
  { codigo: '136', nombre: 'Administración y Gerencia-EPEL 05 AÑOS', facultadId: 'epel' },
  { codigo: '11', nombre: 'Arquitectura', facultadId: 'arquitectura' },
  { codigo: '21', nombre: 'Biología', facultadId: 'biologia' },
  { codigo: '33', nombre: 'Contabilidad y Finanzas', facultadId: 'contabilidad' },
  { codigo: '37', nombre: 'Contabilidad y Finanzas-EPEL', facultadId: 'epel' },
  { codigo: '137', nombre: 'Contabilidad y Finanzas-EPEL 05 AÑOS', facultadId: 'epel' },
  { codigo: '46', nombre: 'Derecho', facultadId: 'derecho' },
  { codigo: '77', nombre: 'Doctorado en Administración de Negocios Globales', facultadId: 'posgrado' },
  { codigo: '76', nombre: 'Doctorado en Ciencia Política y Relaciones Internacionales', facultadId: 'posgrado' },
  { codigo: '31', nombre: 'Economía', facultadId: 'economia' },
  { codigo: '61', nombre: 'Ingeniería Civil', facultadId: 'civil' },
  { codigo: '62', nombre: 'Ingeniería Electrónica', facultadId: 'electronica' },
  { codigo: '63', nombre: 'Ingeniería Industrial', facultadId: 'industrial' },
  { codigo: '66', nombre: 'Ingeniería Informática', facultadId: 'informatica' },
  { codigo: '68', nombre: 'Ingeniería Mecatrónica', facultadId: 'mecatronica' },
  { codigo: '89', nombre: 'Maestría en Administración de Negocios', facultadId: 'posgrado' },
  { codigo: '144', nombre: 'Maestría en Administración y Crecimiento Empresarial', facultadId: 'posgrado' },
  { codigo: '91', nombre: 'Maestría en Arquitectura con Mención en Gestión Empresarial', facultadId: 'posgrado' },
  { codigo: '123', nombre: 'Maestría en Arquitectura y Sostenibilidad', facultadId: 'posgrado' },
  { codigo: '130', nombre: 'Maestría en Ciencia de los Datos', facultadId: 'posgrado' },
  { codigo: '146', nombre: 'Maestría en Ciencia de los Datos e Inteligencia Artificial', facultadId: 'posgrado' },
  { codigo: '95', nombre: 'Maestría en Comportamiento Organizacional y Recursos Humanos', facultadId: 'posgrado' },
  { codigo: '81', nombre: 'Maestría en Docencia Superior', facultadId: 'posgrado' },
  { codigo: '85', nombre: 'Maestría en Ecología y Gestión Ambiental', facultadId: 'posgrado' },
  { codigo: '87', nombre: 'Maestría en Educación por el Arte', facultadId: 'posgrado' },
  { codigo: '86', nombre: 'Maestría en Ingeniería Industrial con Mención en Planeamiento y Gestión Empresarial', facultadId: 'posgrado' },
  { codigo: '129', nombre: 'Maestría en Ingeniería Vial con Mención en Carreteras, Puentes y Túneles', facultadId: 'posgrado' },
  { codigo: '115', nombre: 'Maestría en Ingeniería Informática', facultadId: 'posgrado' },
  { codigo: '88', nombre: 'Maestría en Museología y Gestión Cultural', facultadId: 'posgrado' },
  { codigo: '94', nombre: 'Maestría en Psicología Clínica y de la Salud', facultadId: 'posgrado' },
  { codigo: '80', nombre: 'Maestría en Salud Pública con Mención en Administración Hospitalaria y de Servicios de Salud', facultadId: 'posgrado' },
  { codigo: '126', nombre: 'Maestría en Traducción', facultadId: 'posgrado' },
  { codigo: '38', nombre: 'Marketing Global y Administración Comercial', facultadId: 'marketing' },
  { codigo: '25', nombre: 'Medicina Humana', facultadId: 'medicina' },
  { codigo: '27', nombre: 'Medicina Veterinaria', facultadId: 'veterinaria' },
  { codigo: '500', nombre: 'Programa de Estudios Básicos', facultadId: 'pregrado' },
  { codigo: '41', nombre: 'Psicología', facultadId: 'psicologia' },
  { codigo: '124', nombre: 'Segunda Especialidad en Microbiología y Parasitología en Salud', facultadId: 'biologia' },
  { codigo: '92', nombre: 'Segunda Especialidad en Psicopedagogía', facultadId: 'psicologia' },
  { codigo: '141', nombre: 'Segunda Especialidad Profesional en Urbanismo Sostenible', facultadId: 'arquitectura' },
  { codigo: '51', nombre: 'Traducción e Interpretación', facultadId: 'humanidades' },
  { codigo: '152', nombre: 'Traducción e Interpretación-EPEL 05 AÑOS', facultadId: 'epel' },
  { codigo: '35', nombre: 'Turismo, Hotelería y Gastronomía', facultadId: 'turismo' },
];

export const normalizarBusqueda = (texto = '') => String(texto).normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');

export function obtenerCarrerasPorFacultad(facultad) {
  const seleccionada = FACULTADES.find((item) => item.nombre === facultad);
  if (!seleccionada) return [];
  return CARRERAS.filter((item) => item.facultadId === seleccionada.id
    || (item.facultadId === 'pregrado' && !['epel', 'posgrado'].includes(seleccionada.id)));
}

export const carreraPerteneceAFacultad = (facultad, carrera) =>
  obtenerCarrerasPorFacultad(facultad).some((item) => item.nombre === carrera);

// Solo adapta la precarga de perfiles anteriores de texto libre. Los formularios
// y el servicio exigen una selección canónica antes de escribir en Supabase.
export function normalizarDatosAcademicos({ facultad = '', carrera = '' } = {}) {
  const seleccionada = FACULTADES.find((item) => normalizarBusqueda(item.nombre) === normalizarBusqueda(facultad));
  const codigo = String(carrera).match(/^(\d+)(?:\s*[-–]|$)/)?.[1];
  const nombre = normalizarBusqueda(carrera).replace(/^\d+\s*[-–]\s*/, '');
  const programa = CARRERAS.find((item) => codigo ? item.codigo === codigo : normalizarBusqueda(item.nombre) === nombre);
  if (seleccionada) return {
    facultad: seleccionada.nombre,
    carrera: programa && carreraPerteneceAFacultad(seleccionada.nombre, programa.nombre) ? programa.nombre : '',
  };
  const inferida = programa && FACULTADES.find((item) => item.id === programa.facultadId);
  return { facultad: inferida?.nombre || '', carrera: inferida ? programa.nombre : '' };
}
