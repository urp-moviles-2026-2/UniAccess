const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { registerHooks } = require('node:module');
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) return nextResolve(`${specifier}.js`, context);
  return nextResolve(specifier, context);
} });
const { registroSchema } = require('../src/schemas/authSchema.js');
const { crearPerfilSchema } = require('../src/schemas/perfilSchema.js');
const { contactoSchema } = require('../src/schemas/contactoSchema.js');

function servicio(archivo, dependencias, nombres) {
  const codigo = fs.readFileSync(path.join(__dirname, `../src/services/${archivo}.js`), 'utf8')
    .replace(/^import .*;\r?\n/gm, '').replace(/export /g, '');
  return new Function(...Object.keys(dependencias), codigo + `\nreturn {${nombres}};`)(...Object.values(dependencias));
}

const academicos = { facultad: 'FACULTAD DE INGENIERÍA INFORMÁTICA', carrera: 'Ingeniería Informática' };

test('registro y perfil: facultad y carrera obligatorias para URP, opcionales para visitantes', () => {
  const base = { nombre: 'Ana Pérez', correo: 'ana@urp.edu.pe', clave: 'claveSegura2026', confirmarClave: 'claveSegura2026' };
  assert.equal(registroSchema.safeParse(base).success, false);
  assert.equal(registroSchema.safeParse({ ...base, ...academicos }).success, true);
  assert.equal(registroSchema.safeParse({ ...base, correo: 'ana@gmail.com' }).success, true);
  const urp = crearPerfilSchema('ANA@URP.EDU.PE');
  assert.equal(urp.safeParse({ facultad: '', carrera: '' }).success, false);
  assert.deepEqual(urp.parse({ facultad: `  ${academicos.facultad} `, carrera: academicos.carrera }), academicos);
  assert.equal(urp.safeParse({ ...academicos, carrera: 'x'.repeat(121) }).success, false);
  assert.deepEqual(crearPerfilSchema('visita@gmail.com').parse({ facultad: '', carrera: '' }), { facultad: '', carrera: '' });
});

test('auth: registra los datos académicos y los recupera de cuentas actuales y anteriores', async () => {
  let solicitud;
  const auth = servicio('auth', { crearPerfilSchema, supabase: { auth: { signUp: async (datos) => {
    solicitud = datos;
    return { data: { user: { id: 'u1', email: datos.email, user_metadata: datos.options.data }, session: {} }, error: null };
  } } } }, 'registrar, aUsuario');
  const usuario = await auth.registrar({ nombre: 'Ana Pérez', correo: 'ana@urp.edu.pe', clave: 'claveSegura2026', ...academicos });
  assert.equal(solicitud.options.data.facultad, academicos.facultad);
  assert.equal(usuario.carrera, academicos.carrera);
  assert.equal(usuario.escuela, academicos.carrera);
  const anterior = auth.aUsuario({ id: 'anterior', email: 'anterior@urp.edu.pe', user_metadata: { escuela: 'Ingeniería Civil' } });
  assert.equal(anterior.carrera, 'Ingeniería Civil');
  assert.equal(anterior.facultad, '');
});

test('auth: actualizar perfil solo escribe metadatos académicos de la cuenta autenticada', async () => {
  let escrito;
  const auth = servicio('auth', { crearPerfilSchema, supabase: { auth: {
    getUser: async () => ({ data: { user: { id: 'dueno', email: 'dueno@urp.edu.pe' } }, error: null }),
    updateUser: async (datos) => {
      escrito = datos;
      return { data: { user: { id: 'dueno', email: 'dueno@urp.edu.pe', user_metadata: datos.data } }, error: null };
    },
  } } }, 'actualizarPerfil');
  const usuario = await auth.actualizarPerfil({ ...academicos, id: 'otro', role: 'admin', email: 'otro@example.invalid' });
  assert.deepEqual(escrito, { data: { ...academicos, escuela: academicos.carrera } });
  assert.equal(usuario.id, 'dueno');
  await assert.rejects(auth.actualizarPerfil({ facultad: '', carrera: '' }));
});

test('feedback: valida el consentimiento y no acepta un dueño enviado por el formulario', async () => {
  let insertado;
  const cadena = {
    insert: (datos) => { insertado = datos[0]; return cadena; },
    select: () => cadena,
    single: async () => ({ data: { id: 1, ...insertado, creado_en: '2026-12-03T12:00:00Z' }, error: null }),
  };
  const feedback = servicio('feedback', { contactoSchema, supabase: { from: (tabla) => { assert.equal(tabla, 'feedback'); return cadena; } } }, 'crearFeedback');
  const datos = { nombre: 'Ana Pérez', correo: 'ana@urp.edu.pe', celular: '987654321', tipo: 'sugerencia',
    calificacion: 4, mensaje: 'Más horarios para entrenar.', aceptaTerminos: true, user_id: 'otra-cuenta' };
  const creado = await feedback.crearFeedback(datos);
  assert.equal('user_id' in insertado, false);
  assert.equal(insertado.acepta_terminos, true);
  assert.equal(creado.descripcion, datos.mensaje);
  assert.equal(creado.calificacion, 4);
  await assert.rejects(feedback.crearFeedback({ ...datos, aceptaTerminos: false }));
  await assert.rejects(feedback.crearFeedback({ ...datos, calificacion: 6 }));
});

test('actividad: une incidencias y feedback sin colisiones de id y ordena los más recientes primero', async () => {
  const actividad = servicio('actividad', {
    getMisReportes: async () => [{ id: 1, titulo: 'Red rota', creadoEn: '2026-12-02T10:00:00Z' }],
    getMisFeedbacks: async () => [{ id: 1, titulo: 'Sugerencia', creadoEn: '2026-12-03T10:00:00Z' }],
  }, 'getMiActividad');
  const items = await actividad.getMiActividad();
  assert.deepEqual(items.map((i) => i.clave), ['feedback-1', 'incidencia-1']);
  const fallo = servicio('actividad', { getMisReportes: async () => [], getMisFeedbacks: async () => { throw new Error('Sin conexión'); } }, 'getMiActividad');
  await assert.rejects(fallo.getMiActividad(), /Sin conexión/);
});
