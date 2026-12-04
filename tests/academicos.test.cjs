const { test } = require('node:test');
const assert = require('node:assert/strict');
const { registerHooks } = require('node:module');
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) return nextResolve(`${specifier}.js`, context);
  return nextResolve(specifier, context);
} });
const { FACULTADES, CARRERAS, obtenerCarrerasPorFacultad, normalizarDatosAcademicos, normalizarBusqueda } = require('../src/data/academicos.js');
const { crearPerfilSchema } = require('../src/schemas/perfilSchema.js');
const { registroSchema } = require('../src/schemas/authSchema.js');
const facultad = (id) => FACULTADES.find((item) => item.id === id).nombre;
const codigos = (id) => obtenerCarrerasPorFacultad(facultad(id)).map((item) => item.codigo).sort();

test('catálogo: conserva las 20 categorías y los 46 códigos de las capturas, sin duplicados', () => {
  assert.equal(FACULTADES.length, 20);
  assert.equal(new Set(FACULTADES.map((item) => item.nombre)).size, 20);
  const esperados = ['34', '32', '36', '136', '11', '21', '33', '37', '137', '46', '77', '76', '31', '61',
    '62', '63', '66', '68', '89', '144', '91', '123', '130', '146', '95', '81', '85', '87', '86',
    '129', '115', '88', '94', '80', '126', '38', '25', '27', '500', '41', '124', '92', '141', '51', '152', '35'];
  assert.equal(CARRERAS.length, 46);
  assert.equal(new Set(CARRERAS.map((item) => item.codigo)).size, 46);
  assert.deepEqual(CARRERAS.map((item) => item.codigo).sort(), esperados.sort());
  for (const item of CARRERAS) {
    assert.ok(item.nombre.length <= 120, item.nombre);
    assert.ok(FACULTADES.some((f) => obtenerCarrerasPorFacultad(f.nombre).includes(item)), item.nombre);
  }
  assert.deepEqual(obtenerCarrerasPorFacultad(''), []);
});

test('catálogo: pregrado filtra la carrera correcta y las especialidades por su facultad organizadora', () => {
  assert.deepEqual(codigos('biologia'), ['124', '21', '500']);
  assert.deepEqual(codigos('humanidades'), ['500', '51']);
  assert.deepEqual(codigos('arquitectura'), ['11', '141', '500']);
  assert.deepEqual(codigos('psicologia'), ['41', '500', '92']);
  const ingenierias = { civil: '61', electronica: '62', industrial: '63', informatica: '66', mecatronica: '68' };
  for (const [id, codigo] of Object.entries(ingenierias)) assert.deepEqual(codigos(id), ['500', codigo].sort());
});

test('catálogo: EPEL conserva sus variantes y Posgrado solo incluye las maestrías y doctorados recibidos', () => {
  assert.deepEqual(codigos('epel'), ['136', '137', '152', '36', '37']);
  const posgrado = obtenerCarrerasPorFacultad(facultad('posgrado'));
  assert.equal(posgrado.length, 19);
  assert.ok(posgrado.every((item) => /^(Maestría|Doctorado) /.test(item.nombre)));
  assert.ok(!codigos('epel').includes('500'));
  assert.ok(!codigos('posgrado').includes('500'));
});

test('registro y edición impiden guardar carreras de otra facultad, incluso para visitantes', () => {
  const cuenta = { nombre: 'Ana Pérez', correo: 'ana@urp.edu.pe', clave: 'claveSegura2026', confirmarClave: 'claveSegura2026' };
  const incompatible = { facultad: facultad('biologia'), carrera: 'Traducción e Interpretación' };
  assert.equal(registroSchema.safeParse({ ...cuenta, ...incompatible }).success, false);
  for (const correo of [cuenta.correo, 'visita@example.invalid']) {
    const schema = crearPerfilSchema(correo);
    const resultado = schema.safeParse(incompatible);
    assert.equal(resultado.success, false);
    assert.ok(resultado.error.issues.some((issue) => issue.path[0] === 'carrera'));
    assert.equal(schema.safeParse({ facultad: facultad('biologia'), carrera: 'Biología' }).success, true);
    assert.equal(schema.safeParse({ facultad: facultad('biologia'), carrera: '' }).success, false);
    assert.equal(schema.safeParse({ facultad: 'Facultad inventada', carrera: 'Biología' }).success, false);
    assert.equal(schema.safeParse({ facultad: '', carrera: 'Biología' }).success, false);
  }
  assert.equal(crearPerfilSchema('visita@example.invalid').safeParse({ facultad: '', carrera: '' }).success, true);
});

test('perfiles anteriores: recupera la selección conocida sin mezclar facultades ni inventar programas', () => {
  assert.deepEqual(normalizarDatosAcademicos({ facultad: 'Facultad de Ingeniería', carrera: 'Ingeniería Informática' }),
    { facultad: facultad('informatica'), carrera: 'Ingeniería Informática' });
  assert.deepEqual(normalizarDatosAcademicos({ facultad: 'biologia', carrera: '21 - Biología' }),
    { facultad: facultad('biologia'), carrera: 'Biología' });
  assert.deepEqual(normalizarDatosAcademicos({ facultad: 'Facultad de Humanidades y Lenguas Modernas', carrera: 'Traducción e Interpretación' }),
    { facultad: facultad('humanidades'), carrera: 'Traducción e Interpretación' });
  assert.deepEqual(normalizarDatosAcademicos({ facultad: facultad('biologia'), carrera: 'Traducción e Interpretación' }),
    { facultad: facultad('biologia'), carrera: '' });
  assert.deepEqual(normalizarDatosAcademicos({ facultad: facultad('biologia'), carrera: 'Programa de Estudios Básicos' }),
    { facultad: facultad('biologia'), carrera: 'Programa de Estudios Básicos' });
  assert.deepEqual(normalizarDatosAcademicos({ carrera: 'Programa de Estudios Básicos' }), { facultad: '', carrera: '' });
  assert.deepEqual(normalizarDatosAcademicos({ facultad: 'Otro texto', carrera: 'Carrera desconocida' }), { facultad: '', carrera: '' });
  assert.equal(normalizarBusqueda('  INGENIERÍA  MECATRÓNICA  '), 'ingenieria mecatronica');
});
