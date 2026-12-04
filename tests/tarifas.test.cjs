const { test } = require('node:test');
const assert = require('node:assert/strict');
const { registerHooks } = require('node:module');
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) return nextResolve(`${specifier}.js`, context);
  return nextResolve(specifier, context);
} });
const { esComunidadURP, tarifaAplicable, calcularImporte, etiquetaTarifa,
  importeReserva, etiquetaImporteReserva } = require('../src/utils/tarifas.js');
const { AMBIENTES } = require('../src/data/ambientes.js');
const { agregarReserva, default: reducer } = require('../src/store/reservasSlice.js');
const { mensajeDelAsistente } = require('../src/utils/erroresAsistente.js');

test('tarifas: solo el dominio exacto urp.edu.pe identifica comunidad URP', () => {
  for (const correo of ['2026101234@urp.edu.pe', 'PROFESOR@URP.EDU.PE', ' alumno@urp.edu.pe ']) {
    assert.equal(esComunidadURP(correo), true, correo);
  }
  for (const correo of [undefined, null, '', 'urp.edu.pe', '@urp.edu.pe', 'ana@gmail.com',
    'ana@sub.urp.edu.pe', 'ana@urp.edu.pe.ejemplo.com', 'ana@urp.edu.pe@ejemplo.com', 'a b@urp.edu.pe']) {
    assert.equal(esComunidadURP(correo), false, String(correo));
  }
});

test('tarifas: todas las canchas son gratuitas para URP y conservan la tarifa de visitantes', () => {
  for (const ambiente of AMBIENTES) {
    assert.equal(tarifaAplicable(ambiente.tarifaPorHora, 'alumno@urp.edu.pe'), 0);
    assert.equal(calcularImporte(ambiente.tarifaPorHora, ['08:00', '09:00'], 'alumno@urp.edu.pe'), 0);
    assert.equal(calcularImporte(ambiente.tarifaPorHora, ['08:00', '09:00'], 'visita@gmail.com'), ambiente.tarifaPorHora * 2);
    assert.equal(etiquetaTarifa(ambiente.tarifaPorHora, 'alumno@urp.edu.pe'), 'Gratis URP');
    assert.equal(calcularImporte(ambiente.tarifaPorHora, [], 'visita@gmail.com'), 0);
  }
});

test('reserva: el importe almacenado coincide con el tipo de cuenta y no admite un monto enviado por el formulario', () => {
  const datos = { ambienteId: 'grass-1', fecha: '2026-12-10', horas: ['10:00', '09:00'],
    tarifaPorHora: 40, personas: 5, monto: 9999, tipoTarifa: 'urp' };
  const urp = agregarReserva({ ...datos, correoSolicitante: 'alumno@urp.edu.pe' });
  const externo = agregarReserva({ ...datos, correoSolicitante: 'visita@gmail.com' });
  assert.equal(urp.payload.monto, 0);
  assert.equal(urp.payload.tarifaPorHora, 0);
  assert.equal(urp.payload.tipoTarifa, 'urp');
  assert.equal(externo.payload.monto, 80);
  assert.equal(externo.payload.tarifaPorHora, 40);
  assert.equal(externo.payload.tipoTarifa, 'externo');
  assert.deepEqual(urp.payload.horas, ['09:00', '10:00']);
  assert.equal('correoSolicitante' in urp.payload, false);
  const estado = reducer({ items: [] }, urp);
  assert.equal(estado.items[0].monto, 0);
});

test('comprobantes: las reservas antiguas de URP se muestran gratis y las tarifas guardadas se conservan', () => {
  const antigua = { monto: 80 };
  assert.equal(importeReserva(antigua, 'alumno@urp.edu.pe'), 0);
  assert.equal(importeReserva(antigua, 'visita@gmail.com'), 80);
  assert.equal(etiquetaImporteReserva(antigua, 'alumno@urp.edu.pe'), 'Gratis URP · S/ 0');
  assert.equal(importeReserva({ monto: 0, tipoTarifa: 'urp' }, 'visita@gmail.com'), 0);
  assert.equal(importeReserva({ monto: 80, tipoTarifa: 'externo' }, 'alumno@urp.edu.pe'), 80);
});

test('asistente: diferencia bloqueo de App Check, cuota, tiempo de espera y falta de red', () => {
  const appCheck = mensajeDelAsistente({ code: 'fetch-error', message: '[401] Firebase App Check token is invalid.' });
  assert.match(appCheck, /bloqueando el acceso/);
  assert.doesNotMatch(appCheck, /conexión|token/i);
  assert.match(mensajeDelAsistente({ message: '[429 Too Many Requests]' }), /límite temporal/);
  assert.match(mensajeDelAsistente({ code: 'timeout' }), /tardó demasiado/);
  assert.match(mensajeDelAsistente({ message: 'Network request failed' }), /conexión/);
  assert.match(mensajeDelAsistente({ message: '[404] model not found' }), /modelo/);
});
