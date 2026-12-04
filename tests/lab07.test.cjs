const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function crearServicio(respuesta = 'Puedes explorar los ambientes.') {
  const llamadas = [];
  const catalogo = fs.readFileSync(path.join(__dirname, '../src/ai/funcionalidades.js'), 'utf8');
  const servicio = fs.readFileSync(path.join(__dirname, '../src/services/asistente.js'), 'utf8');
  const codigo = catalogo.replace('export const', 'const') + '\n' +
    servicio.replace(/^import .*;\r?\n/gm, '').replace('export async function', 'async function');
  const preguntar = new Function('getAI', 'getGenerativeModel', 'GoogleAIBackend', 'obtenerAppFirebase',
    codigo + '\nreturn preguntar;')(
    () => ({}),
    (_, opciones) => { llamadas.push(opciones); return { generateContent: async (solicitud) => {
      llamadas.push(solicitud);
      if (respuesta instanceof Error) throw respuesta;
      return { response: { text: () => respuesta } };
    } }; },
    class {}, () => ({}),
  );
  return { preguntar, llamadas };
}

test('asistente: transmite el catálogo real y conserva el contexto con roles válidos', async () => {
  const { preguntar, llamadas } = crearServicio();
  const resultado = await preguntar([
    { rol: 'asistente', texto: 'Bienvenida' },
    { rol: 'usuario', texto: '¿Qué puedo hacer?' },
    { rol: 'asistente', texto: 'Explorar ambientes.' },
    { rol: 'usuario', texto: '¿Cómo?' },
  ]);
  assert.equal(resultado, 'Puedes explorar los ambientes.');
  assert.match(llamadas[0].systemInstruction, /Nunca inventes/);
  assert.match(llamadas[0].systemInstruction, /Eres Urpito/);
  assert.match(llamadas[0].systemInstruction, /Ver comprobante QR/);
  assert.deepEqual(llamadas[1].contents.map((m) => m.role), ['user', 'model', 'user']);
  assert.equal(llamadas[1].contents[0].parts[0].text, '¿Qué puedo hacer?');
});

test('asistente: recorta historial, descarta errores y agrupa preguntas tras fallos', async () => {
  const { preguntar, llamadas } = crearServicio();
  const historial = Array.from({ length: 20 }, (_, i) => ({ rol: i % 2 ? 'asistente' : 'usuario', texto: `Turno ${i}` }));
  historial.push({ rol: 'usuario', texto: 'Pregunta fallida' },
    { rol: 'asistente', texto: 'Error privado', esError: true },
    { rol: 'usuario', texto: 'Reintento' });
  await preguntar(historial);
  const contents = llamadas[1].contents;
  assert.equal(contents[0].role, 'user');
  assert.ok(contents.length <= 10);
  assert.ok(!JSON.stringify(contents).includes('Error privado'));
  assert.deepEqual(contents.at(-1).parts.map((p) => p.text), ['Pregunta fallida', 'Reintento']);
});

test('asistente: rechaza historial vacío, respuesta vacía y propaga errores del proveedor', async () => {
  await assert.rejects(crearServicio().preguntar([]), /pregunta del usuario/);
  const historial = [{ rol: 'usuario', texto: 'Hola' }];
  await assert.rejects(crearServicio('  ').preguntar(historial), /no devolvió/);
  await assert.rejects(crearServicio(new Error('Sin red')).preguntar(historial), /Sin red/);
});
