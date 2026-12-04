import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSesion } from '../context/SesionContext';
import { usePermisoAdmin } from '../hooks/usePermisoAdmin';
import { useAlertas } from '../context/AlertasContext';
import { SECCIONES_ADMIN, ESTADOS_ADMIN, etiquetaEstado, obtenerResumenAdmin, listarAdmin,
  gestionarReservaAdmin, atenderAdmin } from '../services/admin';
import { mensajeDeDatos } from '../services/reservas';
import { colors, radius, spacing } from '../theme';
import BotonPrincipal from '../components/BotonPrincipal';
import Aviso from '../components/Aviso';
import EstadoVacio from '../components/EstadoVacio';
import CampoBusqueda from '../components/CampoBusqueda';
import { formatearFechaLarga, rangoHorario } from '../utils/fechas';

function useConsulta(consultar) {
  const [valor, setValor] = useState({ datos: null, error: '', cargando: true, fecha: null });
  const vivo = useRef(false);
  const version = useRef(0);
  const cargar = useCallback(async () => {
    const turno = ++version.current;
    setValor((v) => ({ ...v, cargando: true, error: '' }));
    try {
      const datos = await consultar();
      if (vivo.current && turno === version.current) setValor({ datos, error: '', cargando: false, fecha: new Date() });
    } catch (error) {
      // Una revocación o un fallo de red no deja datos privados antiguos en pantalla.
      if (vivo.current && turno === version.current) setValor({ datos: null, error: mensajeDeDatos(error), cargando: false, fecha: null });
    }
  }, [consultar]);
  useFocusEffect(useCallback(() => {
    vivo.current = true; cargar();
    return () => { vivo.current = false; version.current += 1; };
  }, [cargar]));
  return { ...valor, cargar };
}

export default function PantallaAdmin() {
  const { usuario, cargando } = useSesion();
  const permiso = usePermisoAdmin();
  if (cargando) return <Cargando />;
  if (!usuario) return <Redirect href="/login" />;
  if (permiso.cargando) return <Cargando texto="Verificando acceso…" />;
  if (!permiso.permitido) return <SafeAreaView style={s.area}>
    <View style={s.bloqueAcceso}>
      <EstadoVacio icono="shield-checkmark-outline" titulo={permiso.error ? 'No pudimos verificar el acceso' : 'Acceso restringido'}
        texto={permiso.error ? 'Revisa tu conexión e inténtalo nuevamente.' : 'El panel está disponible únicamente para cuentas autorizadas por la administración.'} />
      {permiso.error && <BotonPrincipal texto="Reintentar" onPress={permiso.reintentar} />}
      <BotonPrincipal texto="Volver a mi perfil" variante="borde" onPress={() => router.replace('/perfil')} />
    </View>
  </SafeAreaView>;
  return <PanelAdmin key={usuario.id} usuario={usuario} />;
}

function PanelAdmin({ usuario }) {
  const { width } = useWindowDimensions();
  const amplio = width >= 900;
  const [seccion, setSeccion] = useState('resumen');
  const [filtroUsuario, setFiltroUsuario] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [revision, setRevision] = useState(0);
  const navegar = (id) => { setSeccion(id); setFiltroUsuario(null); };
  const verUsuario = (tipo, persona) => { setDetalle(null); setFiltroUsuario(persona); setSeccion(tipo); };
  const navegarResumen = (id) => { navegar(id); };
  return <SafeAreaView style={s.area} edges={['top','bottom']}>
    <View style={s.cabecera}>
      <View style={s.marcaIcono}><Ionicons name="shield-checkmark-outline" color={colors.primaryDark} size={24} /></View>
      <View style={s.flex}><Text style={s.marca}>UniAccess URP</Text><Text style={s.secundario}>Administración CESPAR</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Volver a mi perfil" onPress={() => router.replace('/perfil')} style={s.iconoBoton}>
        <Ionicons name="exit-outline" color={colors.textSecondary} size={24} />
      </Pressable>
    </View>
    <View style={[s.estructura, amplio && s.estructuraAmplia]}>
      <View style={amplio ? s.sidebar : s.navMovil}>
        <ScrollView horizontal={!amplio} showsHorizontalScrollIndicator={false} contentContainerStyle={amplio ? s.navVertical : s.navHorizontal}>
          {SECCIONES_ADMIN.map((item) => <Pressable key={item.id} accessibilityRole="button"
            accessibilityState={{ selected: item.id === seccion }} onPress={() => navegar(item.id)}
            style={[s.navItem, item.id === seccion && s.navActivo]}>
            <Ionicons name={item.icono} size={19} color={item.id === seccion ? colors.primaryDark : colors.textSecondary} />
            <Text style={[s.navTexto, item.id === seccion && s.textoActivo]}>{item.titulo}</Text>
          </Pressable>)}
        </ScrollView>
        {amplio && <View style={s.cuenta}><Text style={s.nombreCuenta}>{usuario.nombre}</Text><Text style={s.secundario}>{usuario.correo}</Text></View>}
      </View>
      <View style={s.contenido}>
        {seccion === 'resumen' ? <Resumen key={revision} navegar={navegarResumen} />
          : <Listado key={`${seccion}-${filtroUsuario?.id || ''}-${revision}`} tipo={seccion}
            usuario={filtroUsuario} limpiarUsuario={() => setFiltroUsuario(null)}
            onDetalle={(fila) => setDetalle({ tipo: seccion, id: String(fila.id) })} />}
      </View>
    </View>
    {!!detalle && <Detalle key={`${detalle.tipo}-${detalle.id}`} {...detalle}
      cerrar={() => setDetalle(null)} onGuardado={() => setRevision((v) => v+1)} verUsuario={verUsuario} />}
  </SafeAreaView>;
}

function Resumen({ navegar }) {
  const consulta = useConsulta(useCallback(() => obtenerResumenAdmin(), []));
  const datos = consulta.datos;
  const metricas = datos ? [
    { titulo: 'Reservas activas', valor: datos.activas, detalle: `${datos.hoy} para hoy`, tipo: 'reservas', icono: 'calendar-outline' },
    { titulo: 'Por aprobar', valor: datos.pendientes, detalle: 'Solicitudes de reserva', tipo: 'reservas', icono: 'time-outline' },
    { titulo: 'Incidencias abiertas', valor: datos.incidencias, detalle: 'Pendientes o en revisión', tipo: 'reportes', icono: 'construct-outline' },
    { titulo: 'Feedback por atender', valor: datos.feedback, detalle: 'Consultas y sugerencias', tipo: 'feedback', icono: 'chatbubbles-outline' },
  ] : [];
  return <ScrollView contentContainerStyle={s.pagina}>
    <Titulo titulo="Actividad del campus" descripcion="Reservas y atención a la comunidad, en un solo lugar." />
    <BarraConsulta consulta={consulta} />
    <View style={s.metricas}>
      {metricas.map((m) => <Pressable key={m.titulo} style={s.metrica} accessibilityRole="button" onPress={() => navegar(m.tipo)}>
        <Ionicons name={m.icono} size={22} color={colors.primaryDark} />
        <Text style={s.numero}>{m.valor}</Text><Text style={s.tituloMetrica}>{m.titulo}</Text><Text style={s.secundario}>{m.detalle}</Text>
      </Pressable>)}
    </View>
    {!!datos && <>
      <View style={s.resumenLinea}><Text style={s.tituloFila}>Comunidad UniAccess</Text>
        <Text style={s.secundario}>{datos.usuarios} usuarios registrados · {datos.reservas} reservas en total</Text>
        <Text style={s.secundario}>Calificación de la app: {datos.calificacion == null ? 'Sin valoraciones' : `${datos.calificacion}/5`}</Text>
        <BotonPrincipal texto="Ver usuarios" icono="people-outline" variante="fantasma" onPress={() => navegar('usuarios')} />
      </View>
      <Aviso tono="info" titulo="Atención a los usuarios" texto="Los cambios de estado y tus respuestas se muestran en Mis reservas y en Mis reportes y feedback de cada usuario." />
    </>}
  </ScrollView>;
}

function Listado({ tipo, usuario, limpiarUsuario, onDetalle }) {
  const [texto, setTexto] = useState('');
  const [buscar, setBuscar] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(0);
  useEffect(() => { const timer = setTimeout(() => { setBuscar(texto); setPagina(0); }, 350); return () => clearTimeout(timer); }, [texto]);
  const titulo = SECCIONES_ADMIN.find((sec) => sec.id === tipo).titulo;
  return <View style={s.flex}>
    <View style={s.filtros}>
      <Titulo titulo={titulo} descripcion={tipo === 'usuarios' ? 'Consulta los datos de las cuentas registradas.' : 'Consulta el detalle y gestiona cada solicitud.'} />
      {!!usuario && <View style={s.filtroUsuario}><Text style={[s.secundario,s.flex]}>Usuario: {usuario.nombre || usuario.correo}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Quitar filtro de usuario" onPress={limpiarUsuario} style={s.iconoBoton}>
          <Ionicons name="close" size={22} color={colors.primaryDark} />
        </Pressable></View>}
      <CampoBusqueda valor={texto} onChangeText={setTexto} placeholder={tipo === 'usuarios' ? 'Buscar por nombre, correo o carrera' : 'Buscar por usuario o contenido'} />
      {!!ESTADOS_ADMIN[tipo].length && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {['',...ESTADOS_ADMIN[tipo]].map((valor) => <Pestana key={valor} texto={valor ? etiquetaEstado(valor) : 'Todos'} activo={estado === valor}
          onPress={() => { setEstado(valor); setPagina(0); }} />)}
      </ScrollView>}
    </View>
    <Resultados key={`${tipo}-${buscar}-${estado}-${pagina}-${usuario?.id || ''}`} tipo={tipo}
      buscar={buscar} estado={estado} pagina={pagina} usuario={usuario?.id || null} onPagina={setPagina} onDetalle={onDetalle} />
  </View>;
}

function Resultados({ tipo, buscar, estado, pagina, usuario, onPagina, onDetalle }) {
  const consulta = useConsulta(useCallback(() => listarAdmin(tipo, { buscar, estado, pagina, usuario }), [tipo,buscar,estado,pagina,usuario]));
  const { items = [], total = 0 } = consulta.datos || {};
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.resultados}>
    <BarraConsulta consulta={consulta} total={consulta.datos ? total : null} />
    {!consulta.cargando && !consulta.error && !items.length && <EstadoVacio icono="search-outline" titulo="Sin resultados"
      texto="No hay registros para estos filtros. Prueba otra búsqueda o selecciona Todos." />}
    {items.map((item) => <Pressable key={item.id} accessibilityRole="button"
      accessibilityLabel={`Ver detalle: ${tipo === 'usuarios' ? item.nombre || item.correo : item.titulo || item.ambiente || item.tipo}`}
      onPress={() => onDetalle(item)} style={({ pressed }) => [s.fila, pressed && s.presionado]}>
      <View style={s.flex}>
        <View style={s.filaCabecera}><Text style={[s.tituloFila,s.flex]}>{tipo === 'usuarios' ? item.nombre || 'Sin nombre' : item.ambiente || item.titulo || etiquetaTipo(item.tipo)}</Text>
          {tipo !== 'usuarios' && <Estado estado={item.estado_actual || item.estado} />}</View>
        <Text style={s.secundario}>{tipo === 'usuarios' ? item.correo : item.usuario?.nombre || item.usuario?.correo}</Text>
        {tipo === 'reservas' ? <>
          <Text style={s.texto}>{formatearFechaLarga(item.fecha)} · {rangoHorario(item.horas)}</Text>
          <Text style={s.secundario}>{item.codigo} · {item.tipo_tarifa === 'urp' ? 'Gratis URP' : `S/ ${Number(item.monto).toFixed(2)}`}</Text>
        </> : tipo === 'usuarios' ? <>
          {!!item.carrera && <Text style={s.secundario}>{item.carrera}</Text>}
          <Text style={[s.pequeno, { color: item.correo_verificado ? colors.primaryDark : colors.maintenanceText }]}>
            {item.correo_verificado ? 'Correo verificado' : 'Correo por verificar'}</Text>
        </> : <>
          <Text numberOfLines={2} style={s.texto}>{item.descripcion || item.mensaje || 'Sin descripción adicional'}</Text>
          <Text style={s.secundario}>{fechaCorta(item.creado_en)}{tipo === 'feedback' ? ` · ${item.calificacion}/5` : ` · ${item.categoria}`}</Text>
        </>}
      </View>
      <Ionicons name="chevron-forward" color={colors.textSecondary} size={19} />
    </Pressable>)}
    {!!consulta.datos && total > 0 && <View style={s.paginacion}>
      <BotonPrincipal texto="Anterior" tamano="sm" variante="borde" deshabilitado={pagina === 0 || consulta.cargando} onPress={() => onPagina(pagina-1)} />
      <Text style={s.secundario}>{pagina+1} / {Math.ceil(total/25)}</Text>
      <BotonPrincipal texto="Siguiente" tamano="sm" variante="borde" deshabilitado={(pagina+1)*25 >= total || consulta.cargando} onPress={() => onPagina(pagina+1)} />
    </View>}
  </ScrollView>;
}

function Detalle({ tipo, id, cerrar, onGuardado, verUsuario }) {
  const { mostrarAlerta } = useAlertas();
  const consulta = useConsulta(useCallback(() => listarAdmin(tipo, { id }), [tipo,id]));
  const item = consulta.datos?.items?.[0];
  const [estado, setEstado] = useState('');
  const [respuesta, setRespuesta] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const ocupado = useRef(false);
  useEffect(() => { if (item) { setEstado(item.estado); setRespuesta(item.respuesta || ''); } }, [item]);
  const guardarAtencion = async () => {
    if (ocupado.current) return;
    if (['resuelto','rechazado','atendido'].includes(estado) && respuesta.trim().length < 5) {
      setError('Escribe una respuesta de al menos 5 caracteres antes de cerrar la atención.'); return;
    }
    ocupado.current = true; setGuardando(true); setError('');
    try {
      await atenderAdmin(tipo, item.id, estado, respuesta);
      onGuardado(); cerrar();
      mostrarAlerta('Atención guardada', 'El usuario podrá consultar el estado y tu respuesta en su perfil.', undefined, 'exito');
    } catch (e) { setError(mensajeDeDatos(e)); }
    finally { ocupado.current = false; setGuardando(false); }
  };
  const cambiarReserva = (nuevo) => {
    if (nuevo !== 'confirmada' && respuesta.trim().length < 5) { setError('Escribe un motivo de al menos 5 caracteres.'); return; }
    mostrarAlerta(nuevo === 'confirmada' ? 'Aprobar reserva' : nuevo === 'rechazada' ? 'Rechazar solicitud' : 'Cancelar reserva',
      nuevo === 'confirmada' ? 'Se habilitará el comprobante de ingreso para el solicitante.' : 'El motivo aparecerá en Mis reservas y el horario quedará libre.', [
        { text: 'Volver', style: 'cancel' },
        { text: 'Confirmar', style: nuevo === 'confirmada' ? 'default' : 'destructive', onPress: async () => {
          if (ocupado.current) return;
          ocupado.current = true; setGuardando(true); setError('');
          try {
            await gestionarReservaAdmin(item.id, nuevo, respuesta);
            onGuardado(); cerrar();
            mostrarAlerta('Reserva actualizada', 'El cambio ya está guardado y se mostrará en la cuenta del solicitante.', undefined, 'exito');
          } catch (e) { setError(mensajeDeDatos(e)); }
          finally { ocupado.current = false; setGuardando(false); }
        } },
      ]);
  };
  return <Modal visible transparent animationType="fade" onRequestClose={() => { if (!guardando) cerrar(); }}>
    <KeyboardAvoidingView style={s.modalFondo} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView edges={['top','bottom']} style={s.modalArea}>
        <View style={s.modalPanel}>
          <View style={s.modalCabecera}>
            <Text accessibilityRole="header" style={[s.tituloFila,s.flex]}>{tipo === 'usuarios' ? 'Detalle del usuario' : tipo === 'reservas' ? 'Detalle de la reserva' : 'Atender solicitud'}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Cerrar detalle" disabled={guardando} style={s.iconoBoton} onPress={cerrar}>
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.modalContenido}>
            {consulta.cargando && <ActivityIndicator color={colors.primary} />}
            {!!consulta.error && <><Aviso tono="error" texto={consulta.error} /><BotonPrincipal texto="Reintentar" onPress={consulta.cargar} /></>}
            {!consulta.cargando && !consulta.error && !item && <EstadoVacio titulo="Registro no encontrado" texto="El registro ya no está disponible." />}
            {!!item && <>
              {tipo === 'usuarios' ? <>
                <Text style={s.titulo}>{item.nombre || 'Sin nombre'}</Text>
                <Dato etiqueta="Correo" valor={item.correo} /><Dato etiqueta="Código" valor={item.codigo} />
                <Dato etiqueta="Facultad" valor={item.facultad} /><Dato etiqueta="Carrera" valor={item.carrera} />
                <Dato etiqueta="Verificación de correo" valor={item.correo_verificado ? 'Verificado' : 'Por verificar'} />
                <Dato etiqueta="Registro" valor={fechaCorta(item.creado_en)} /><Dato etiqueta="Último ingreso" valor={item.ultimo_acceso ? fechaCorta(item.ultimo_acceso) : 'Sin ingresos registrados'} />
                <Text style={s.tituloFila}>Actividad de esta cuenta</Text>
                {['reservas','reportes','feedback'].map((sec) => <BotonPrincipal key={sec} texto={`Ver ${sec === 'reportes' ? 'incidencias' : sec}`}
                  variante="fantasma" onPress={() => verUsuario(sec,item)} />)}
              </> : <>
                <Estado estado={item.estado_actual || item.estado} />
                <Text style={s.titulo}>{item.ambiente || item.titulo || etiquetaTipo(item.tipo)}</Text>
                <Dato etiqueta="Solicitante" valor={item.usuario?.nombre} /><Dato etiqueta="Cuenta" valor={item.usuario?.correo} />
                {tipo === 'reservas' ? <>
                  <Dato etiqueta="Código" valor={item.codigo} /><Dato etiqueta="Fecha" valor={formatearFechaLarga(item.fecha)} />
                  <Dato etiqueta="Horario" valor={rangoHorario(item.horas)} /><Dato etiqueta="Jugadores" valor={String(item.personas)} />
                  <Dato etiqueta="Grupo" valor={item.nombre_grupo} /><Dato etiqueta="Celular" valor={item.celular} />
                  <Dato etiqueta="Actividad" valor={item.tipo_actividad} /><Dato etiqueta="Observaciones" valor={item.observaciones} />
                  <Dato etiqueta="Importe de la reserva" valor={item.tipo_tarifa === 'urp' ? 'Gratis · Comunidad URP' : `S/ ${Number(item.monto).toFixed(2)} · Visitante`} />
                  <Dato etiqueta="Creación" valor={fechaCorta(item.creada_en)} />
                  {!!item.motivo_cancelacion && <Aviso tono="alerta" texto={item.motivo_cancelacion} />}
                  {['pendiente','confirmada'].includes(item.estado_actual) && <>
                    <Text style={s.tituloFila}>Gestionar reserva</Text>
                    {item.estado_actual === 'pendiente' && <BotonPrincipal texto="Aprobar reserva" icono="checkmark-circle-outline"
                      cargando={guardando} onPress={() => cambiarReserva('confirmada')} />}
                    <Text style={s.secundario}>Motivo de rechazo o cancelación</Text>
                    <TextInput accessibilityLabel="Motivo de rechazo o cancelación" value={respuesta} onChangeText={setRespuesta} maxLength={500}
                      multiline style={s.entrada} placeholder="Explica el motivo al solicitante" placeholderTextColor={colors.textSecondary} editable={!guardando} />
                    <BotonPrincipal texto={item.estado_actual === 'pendiente' ? 'Rechazar solicitud' : 'Cancelar reserva'} variante="peligro"
                      cargando={guardando} onPress={() => cambiarReserva(item.estado_actual === 'pendiente' ? 'rechazada' : 'cancelada')} />
                  </>}
                </> : <>
                  {tipo === 'feedback' ? <>
                    <Dato etiqueta="Nombre de contacto" valor={item.nombre} /><Dato etiqueta="Correo de contacto" valor={item.correo} />
                    <Dato etiqueta="Celular" valor={item.celular} /><Dato etiqueta="Calificación" valor={`${item.calificacion}/5`} />
                  </> : <Dato etiqueta="Categoría" valor={item.categoria} />}
                  <Dato etiqueta="Mensaje" valor={item.descripcion || item.mensaje} />
                  <Dato etiqueta="Enviado" valor={fechaCorta(item.creado_en)} />
                  <Text style={s.tituloFila}>Estado de atención</Text>
                  <View style={s.estados}>{ESTADOS_ADMIN[tipo].map((valor) => <Pestana key={valor} texto={etiquetaEstado(valor)}
                    activo={estado === valor} onPress={() => { if (!guardando) setEstado(valor); }} />)}</View>
                  <Text style={s.secundario}>Respuesta para el usuario</Text>
                  <TextInput accessibilityLabel="Respuesta para el usuario" value={respuesta} onChangeText={setRespuesta} maxLength={2000}
                    multiline style={s.entrada} placeholder="Escribe una respuesta clara y útil" placeholderTextColor={colors.textSecondary} editable={!guardando} />
                  <Text style={s.pequeno}>{respuesta.length}/2000 · La respuesta será visible en su perfil.</Text>
                  <BotonPrincipal texto="Guardar atención" icono="checkmark-outline" cargando={guardando} onPress={guardarAtencion} />
                </>}
              </>}
            </>}
            {!!error && <Aviso tono="error" texto={error} />}
          </ScrollView>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  </Modal>;
}

function Titulo({ titulo, descripcion }) {
  return <View style={s.titular}><Text accessibilityRole="header" style={s.titulo}>{titulo}</Text><Text style={s.secundario}>{descripcion}</Text></View>;
}
function BarraConsulta({ consulta, total = null }) {
  return <View style={s.barraConsulta}>
    {!!consulta.error && <View style={s.anchoCompleto}><Aviso tono="error" texto={consulta.error} /></View>}
    <View style={s.flex}><Text style={s.secundario}>{total == null ? 'Datos de UniAccess' : `${total} ${total === 1 ? 'registro' : 'registros'}`}</Text>
      {consulta.fecha && <Text style={s.pequeno}>Actualizado {consulta.fecha.toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit'})}</Text>}</View>
    <BotonPrincipal texto={consulta.cargando ? 'Cargando…' : 'Actualizar'} icono="refresh-outline" variante="fantasma" tamano="sm"
      cargando={consulta.cargando} onPress={consulta.cargar} />
  </View>;
}
function Cargando({ texto = 'Cargando…' }) { return <SafeAreaView style={s.bloqueAcceso}><ActivityIndicator color={colors.primary} size="large" /><Text style={s.secundario}>{texto}</Text></SafeAreaView>; }
function Pestana({ texto, activo, onPress }) { return <Pressable accessibilityRole="button" accessibilityState={{selected:activo}} onPress={onPress}
  style={[s.chip,activo && s.navActivo]}><Text style={[s.navTexto,activo && s.textoActivo]}>{texto}</Text></Pressable>; }
function Estado({ estado }) { const cerrado = ['resuelto','atendido','confirmada'].includes(estado);
  const anulado = ['cancelada','rechazada','rechazado'].includes(estado);
  return <View style={[s.estado, { backgroundColor: anulado ? colors.occupiedBg : cerrado ? colors.primaryLight : colors.surfaceSubtle }]}>
    <Text style={[s.estadoTexto,{ color: anulado ? colors.occupiedText : cerrado ? colors.primaryDark : colors.textSecondary }]}>{etiquetaEstado(estado)}</Text></View>; }
function Dato({ etiqueta, valor }) { return <View style={s.dato}><Text style={s.pequeno}>{etiqueta}</Text><Text selectable style={s.texto}>{valor || 'Sin especificar'}</Text></View>; }
const etiquetaTipo = (tipo) => ({ sugerencia:'Sugerencia',error:'Error de la app',consulta:'Consulta' }[tipo] || 'Feedback');
const fechaCorta = (valor) => new Date(valor).toLocaleString('es-PE', { timeZone: 'America/Lima',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit' });

const s = StyleSheet.create({
  area: { flex:1,backgroundColor:colors.background }, flex:{flex:1,minWidth:0},
  cabecera:{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:20,paddingVertical:14,backgroundColor:colors.surface,borderBottomWidth:1,borderBottomColor:colors.border},
  marcaIcono:{width:46,height:46,borderRadius:14,backgroundColor:colors.primaryLight,alignItems:'center',justifyContent:'center'},
  marca:{fontSize:18,fontWeight:'800',color:colors.text}, secundario:{fontSize:13,lineHeight:20,color:colors.textSecondary},
  pequeno:{fontSize:12,lineHeight:18,color:colors.textSecondary}, texto:{fontSize:14,lineHeight:22,color:colors.text},
  iconoBoton:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:12},
  estructura:{flex:1},estructuraAmplia:{flexDirection:'row'},
  sidebar:{width:210,backgroundColor:colors.surface,borderRightWidth:1,borderRightColor:colors.border,padding:14},
  navMovil:{backgroundColor:colors.surface,borderBottomWidth:1,borderBottomColor:colors.border},
  navVertical:{gap:6},navHorizontal:{gap:6,padding:12},navItem:{minHeight:46,flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:14,paddingVertical:12,borderRadius:12},
  navTexto:{fontSize:13,fontWeight:'600',color:colors.textSecondary},navActivo:{backgroundColor:colors.primaryLight},textoActivo:{color:colors.primaryDark},
  cuenta:{borderTopWidth:1,borderTopColor:colors.border,paddingTop:16,gap:4},nombreCuenta:{fontSize:14,fontWeight:'700',color:colors.text},
  contenido:{flex:1,minWidth:0},pagina:{padding:20,gap:20,maxWidth:1180,width:'100%',alignSelf:'center',paddingBottom:40},
  titular:{gap:6},titulo:{fontSize:24,fontWeight:'800',color:colors.text,lineHeight:32},tituloFila:{fontSize:15,lineHeight:22,fontWeight:'700',color:colors.text},
  filtros:{padding:20,paddingBottom:8,gap:16},chips:{gap:8,paddingBottom:8},chip:{paddingHorizontal:14,paddingVertical:12,minHeight:44,borderRadius:22,backgroundColor:colors.surfaceSubtle},
  metricas:{flexDirection:'row',flexWrap:'wrap',gap:12},metrica:{flexGrow:1,flexBasis:180,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:18,padding:20,gap:8},
  numero:{fontSize:34,lineHeight:42,fontWeight:'800',color:colors.primaryDark},tituloMetrica:{fontSize:14,fontWeight:'700',color:colors.text},
  resumenLinea:{padding:20,borderWidth:1,borderColor:colors.border,borderRadius:18,backgroundColor:colors.surface,gap:12},
  barraConsulta:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:10,marginBottom:4},anchoCompleto:{width:'100%'},
  resultados:{padding:20,paddingTop:8,gap:12,paddingBottom:36},fila:{flexDirection:'row',alignItems:'center',gap:12,padding:18,borderWidth:1,borderColor:colors.border,borderRadius:16,backgroundColor:colors.surface},
  filaCabecera:{flexDirection:'row',alignItems:'flex-start',gap:8,marginBottom:5,flexWrap:'wrap'},presionado:{backgroundColor:colors.surfaceHighlight},
  estado:{alignSelf:'flex-start',paddingVertical:5,paddingHorizontal:10,borderRadius:16},estadoTexto:{fontSize:11,fontWeight:'700'},
  paginacion:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,marginTop:8},
  filtroUsuario:{flexDirection:'row',alignItems:'center',gap:8,paddingLeft:14,backgroundColor:colors.primaryLight,borderRadius:12},
  bloqueAcceso:{flex:1,padding:24,justifyContent:'center',gap:20,backgroundColor:colors.background},
  modalFondo:{flex:1,backgroundColor:colors.overlay,alignItems:'center',justifyContent:'center',padding:12},
  modalArea:{width:'100%',maxWidth:680,maxHeight:'100%',flexShrink:1},modalPanel:{backgroundColor:colors.surface,borderRadius:22,overflow:'hidden',flexShrink:1},
  modalCabecera:{flexDirection:'row',alignItems:'center',paddingHorizontal:20,paddingVertical:10,borderBottomWidth:1,borderBottomColor:colors.border},
  modalContenido:{padding:20,gap:16,paddingBottom:28},dato:{gap:4},entrada:{borderWidth:1,borderColor:colors.border,borderRadius:12,padding:14,minHeight:120,textAlignVertical:'top',color:colors.text,fontSize:14,lineHeight:22,backgroundColor:colors.background},
  estados:{flexDirection:'row',flexWrap:'wrap',gap:8},
});
