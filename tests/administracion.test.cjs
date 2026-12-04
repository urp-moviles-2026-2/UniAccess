const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { registerHooks } = require('node:module');
registerHooks({ resolve(specifier,context,nextResolve) {
  if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) return nextResolve(`${specifier}.js`,context);
  return nextResolve(specifier,context);
} });
function servicio(archivo, supabase, nombres) {
  const codigo = fs.readFileSync(path.join(__dirname,`../src/services/${archivo}.js`),'utf8')
    .replace(/^import .*;\r?\n/gm,'').replace(/export /g,'');
  return new Function('supabase',codigo+`\nreturn {${nombres}};`)(supabase);
}
const { bloquesDelDia, bloqueDisponible, horarioAtencion } = require('../src/utils/disponibilidad.js');
const { crearReservaSchema } = require('../src/schemas/reservaSchema.js');
const { estadoEfectivo } = require('../src/utils/reservas.js');
const { aISO, sumarDias } = require('../src/utils/fechas.js');

test('reservas remotas: nunca transmite dueño, precio o estado aportados por el cliente y conserva la solicitud al reintentar', async () => {
  const llamadas = [];
  const fila = { id:'r1',codigo:'URP-ABC1234567',ambiente_id:'grass-1',fecha:'2026-12-10',horas:['10:00'],monto:'0.00',tarifa_por_hora:'0.00' };
  const api = servicio('reservas',{ rpc:(nombre,args) => { llamadas.push({nombre,args});
    const respuesta={data:fila,error:null}; return {...respuesta,single:async()=>respuesta}; } },'crearReservaRemota,cancelarReservaRemota,ocultarReservaRemota');
  const datos = { ambienteId:'grass-1',fecha:'2026-12-10',horas:['10:00'],personas:10,nombreGrupo:'Equipo prueba',celular:'987654321',tipoActividad:'recreacion',observaciones:'',user_id:'otra',estado:'confirmada',monto:0 };
  const creada = await api.crearReservaRemota(datos,'misma-solicitud');
  await api.crearReservaRemota(datos,'misma-solicitud');
  assert.equal(creada.ambienteId,'grass-1'); assert.equal(creada.monto,0);
  assert.equal(llamadas[0].args.p_solicitud,llamadas[1].args.p_solicitud);
  for(const clave of ['user_id','estado','monto']) assert.equal(clave in llamadas[0].args.p_datos,false);
  await api.cancelarReservaRemota('r1'); await api.ocultarReservaRemota('r1');
  assert.deepEqual(llamadas.slice(2),[{nombre:'cancelar_mi_reserva',args:{p_id:'r1'}},{nombre:'ocultar_mi_reserva',args:{p_id:'r1'}}]);
});

test('reservas y ocupación: pagina más de 1000 filas y limita la vista personal al dueño, incluso para un administrador', async () => {
  const filtros = []; const rangos = [];
  const cadena = { select:()=>cadena,eq:(clave,valor)=>{filtros.push([clave,valor]); return cadena;},order:()=>cadena,
    range:async(desde,hasta)=>{rangos.push([desde,hasta]);return{data:Array.from({length:desde<1000?500:2},(_,i)=>({id:desde+i,fecha:'2026-12-10',ambiente_id:'grass-1',hora:'10:00'})),error:null};} };
  const api = servicio('reservas',{ from:()=>cadena,rpc:()=>cadena },'obtenerMisReservas,obtenerDisponibilidad');
  const propias = await api.obtenerMisReservas('mi-cuenta');
  assert.equal(propias.length,1002); assert.ok(filtros.some(([clave,valor])=>clave==='user_id'&&valor==='mi-cuenta'));
  assert.ok(filtros.some(([clave,valor])=>clave==='oculta_usuario'&&valor===false));
  rangos.length=0;
  const bloques = await api.obtenerDisponibilidad();
  assert.equal(bloques.length,1002); assert.deepEqual(rangos,[[0,499],[500,999],[1000,1499]]);
});

test('operaciones remotas: propaga un rechazo y presenta el motivo del servidor sin anunciar éxito', async () => {
  const fallo = {code:'P0001',message:'Solo puedes cancelar hasta 4 horas antes del inicio'};
  const api = servicio('reservas',{rpc:()=>({single:async()=>({data:null,error:fallo})})},'crearReservaRemota,cancelarReservaRemota,mensajeDeDatos');
  await assert.rejects(api.cancelarReservaRemota('r1'),(e)=>e===fallo);
  await assert.rejects(api.crearReservaRemota({},'solicitud-prueba'),(e)=>e===fallo);
  assert.equal(api.mensajeDeDatos(fallo),fallo.message);
  assert.ok(!api.mensajeDeDatos({code:'42501',message:'Detalles internos'}).includes('Detalles internos'));
});

test('SDK de Supabase: solicita una sola fila al crear o cancelar y convierte la respuesta compuesta en una reserva', async () => {
  const { createClient }=require('@supabase/supabase-js');
  const solicitudes=[];
  const fila={id:'r-servidor',codigo:'URP-1234567890',ambiente_id:'grass-1',fecha:'2026-12-10',horas:['10:00'],monto:'40',tarifa_por_hora:'40'};
  const cliente=createClient('https://prueba.supabase.co','clave-publica-de-prueba',{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:async(url,opciones)=>{
      solicitudes.push({url,headers:new Headers(opciones.headers)});
      const singular=new Headers(opciones.headers).get('Accept')==='application/vnd.pgrst.object+json';
      return new Response(JSON.stringify(singular?fila:[fila]),{status:200,headers:{'Content-Type':'application/json'}});
    }},
  });
  const api=servicio('reservas',cliente,'crearReservaRemota,cancelarReservaRemota');
  assert.equal((await api.crearReservaRemota({},'prueba-solicitud')).id,'r-servidor');
  assert.equal((await api.cancelarReservaRemota('r-servidor')).codigo,fila.codigo);
  assert.ok(solicitudes.every((s)=>s.headers.get('Accept')==='application/vnd.pgrst.object+json'));
});

test('administración: pagina y filtra en servidor; no descarga el directorio completo para buscar', async () => {
  const llamadas = [];
  const api = servicio('admin',{ rpc:async(nombre,args)=>{llamadas.push({nombre,args});return {data:{items:[],total:0},error:null};} },'listarAdmin,atenderAdmin');
  await api.listarAdmin('reservas',{buscar:'  Ana  ',estado:'pendiente',pagina:2,usuario:'u1'});
  assert.deepEqual(llamadas[0],{nombre:'admin_listar',args:{p_tipo:'reservas',p_buscar:'Ana',p_estado:'pendiente',p_pagina:2,p_usuario:'u1',p_id:null}});
  await api.atenderAdmin('reportes',5,'resuelto','  Reparado  ');
  assert.equal(llamadas[1].args.p_respuesta,'Reparado');
});

test('disponibilidad: respeta horario semanal, bloques de otras cuentas y anulación por rechazo', () => {
  assert.deepEqual(horarioAtencion('2099-12-07'),{inicio:7,cierre:22}); // lunes
  assert.deepEqual(horarioAtencion('2099-12-12'),{inicio:7,cierre:18}); // sábado
  assert.deepEqual(horarioAtencion('2099-12-13'),{inicio:8,cierre:14}); // domingo
  const ocupados=[{ambienteId:'grass-1',fecha:'2099-12-07',hora:'10:00'}];
  assert.equal(bloqueDisponible('grass-1','2099-12-07','10:00',ocupados),false);
  assert.equal(bloqueDisponible('grass-2','2099-12-07','10:00',ocupados),true);
  assert.equal(bloquesDelDia('grass-1','2099-12-13').length,6);
  assert.equal(estadoEfectivo({estado:'rechazada',fecha:'2000-01-01',horas:['10:00']}),'rechazada');
});

test('reserva: impide saltos de horas al confirmar y permite volver a reservar un horario rechazado', () => {
  const fecha=aISO(sumarDias(new Date(),1));
  const base={ambienteId:'grass-1',fecha,horas:['10:00'],personas:10,nombreGrupo:'Equipo nuevo',celular:'987654321',tipoActividad:'recreacion',observaciones:''};
  assert.equal(crearReservaSchema().safeParse({...base,horas:['10:00','12:00']}).success,false);
  assert.equal(crearReservaSchema(()=>[{...base,estado:'rechazada'}]).safeParse(base).success,true);
});
