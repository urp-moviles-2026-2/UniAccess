import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSelector } from 'react-redux';
import { nanoid } from '@reduxjs/toolkit';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, fontWeight, radius, spacing } from '../../theme';
import { useSesion } from '../../context/SesionContext';
import { useAlertas } from '../../context/AlertasContext';
import { selectProximaReserva, selectEstadisticas } from '../../store/reservasSlice';
import { AMBIENTES, CATEGORIAS, obtenerAmbiente } from '../../data/ambientes';
import { HORARIO_ATENCION_CESPAR } from '../../data/usuario';
import { estadoAmbiente } from '../../utils/disponibilidad';
import { selectBloquesOcupados } from '../../store/disponibilidadSlice';
import { formatearFechaCorta, rangoHorario } from '../../utils/fechas';
import { estadoEfectivo } from '../../utils/reservas';
import { esComunidadURP, etiquetaTarifa } from '../../utils/tarifas';
import ContenedorPantalla from '../../components/ContenedorPantalla';
import TarjetaDestacada from '../../components/TarjetaDestacada';
import BotonIcono from '../../components/BotonIcono';
import InsigniaEstado from '../../components/InsigniaEstado';
import AsistenteFlotante from '../../components/AsistenteFlotante';

const NOMBRES_DEPORTES = {
  'futbol-grass': 'Grass', 'futbol-losa': 'Futsal', basquet: 'Básquet', voley: 'Vóley', multideporte: 'Multiuso',
};
const PASOS = [
  'Elige una cancha en Explorar y abre su detalle.',
  'Selecciona la fecha y los bloques disponibles. Completa los datos para confirmar tu reserva.',
  'Abre el comprobante en Mis reservas y presenta tu QR al ingresar.',
];

function abrirExplorar(categoria = 'todos') {
  router.push({ pathname: '/explorar', params: { categoria, reiniciar: nanoid() } });
}

export default function PantallaInicio() {
  const { usuario } = useSesion();
  const ocupados = useSelector(selectBloquesOcupados);
  const { mostrarAlerta } = useAlertas();
  const { width, fontScale } = useWindowDimensions();
  const proximaReserva = useSelector(selectProximaReserva);
  const estadisticas = useSelector(selectEstadisticas);
  const ambienteProximo = proximaReserva ? obtenerAmbiente(proximaReserva.ambienteId) : null;
  const categorias = CATEGORIAS.filter((categoria) => categoria.id !== 'todos');
  const destacados = AMBIENTES.filter((ambiente) => ambiente.destacado);
  const primerNombre = usuario?.nombre?.trim().split(/\s+/)[0] || 'estudiante';
  const gratuita = esComunidadURP(usuario?.correo);
  const categoriasAmplias = width < 350 || fontScale > 1.2;

  const abrirNotificaciones = () => mostrarAlerta('Tus reservas', estadisticas.activas > 0
    ? `Tienes ${estadisticas.activas} reserva(s) activa(s). Consulta sus detalles y comprobantes en Mis reservas.`
    : 'Todavía no tienes reservas activas. Elige una cancha para organizar tu próximo partido.');

  return (
    <View style={styles.pantalla}>
      <ContenedorPantalla edges={['top']} contentContainerStyle={styles.contenido}>
        <View style={styles.encabezado}>
          <View style={styles.textosEncabezado}>
            <Text style={styles.marca}>UNIACCESS URP</Text>
            <Text style={styles.saludo}>Hola, {primerNombre}</Text>
          </View>
          <BotonIcono icono="notifications-outline" onPress={abrirNotificaciones}
            insignia={estadisticas.activas} accessibilityLabel="Notificaciones" style={styles.botonEncabezado} />
          <Pressable accessibilityRole="button" accessibilityLabel="Ver mi perfil" hitSlop={6}
            onPress={() => router.push('/perfil')} style={({ pressed }) => [styles.avatar, pressed && styles.presionado]}>
            <Text style={styles.textoAvatar}>{usuario?.iniciales}</Text>
          </Pressable>
        </View>

        <View style={styles.principal}>
          <Text accessibilityRole="header" style={styles.titulo}>Reserva tu{'\n'}próxima cancha.</Text>
          <Text style={styles.descripcion}>Elige dónde y cuándo jugar con tu equipo.</Text>
          <Pressable accessibilityRole="button" onPress={() => abrirExplorar()}
            style={({ pressed }) => [styles.reservar, pressed && styles.reservarPresionado]}>
            <Text style={styles.textoReservar}>Reservar una cancha</Text>
            <Ionicons name="arrow-forward" size={22} color={colors.textInverted} />
          </Pressable>
          <View style={styles.beneficio}>
            <Ionicons name={gratuita ? 'shield-checkmark-outline' : 'information-circle-outline'} size={16} color={colors.primary} />
            <Text style={styles.textoBeneficio}>{gratuita ? 'Reservas gratis con tu correo URP.' : 'Consulta la tarifa por hora de cada cancha.'}</Text>
          </View>
        </View>

        {ambienteProximo && <View style={styles.proxima}>
          <View style={styles.cabeceraProxima}>
            <Text style={styles.etiquetaProxima}>Tu próxima reserva</Text>
            <InsigniaEstado estado={estadoEfectivo(proximaReserva)} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Ver reserva en ${ambienteProximo.nombre}`}
            onPress={() => router.push(`/reserva/${proximaReserva.id}`)}
            style={({ pressed }) => [styles.filaProxima, pressed && styles.presionado]}>
            <View style={styles.datosProxima}>
              <Text style={styles.nombreProxima} numberOfLines={2}>{ambienteProximo.nombre}</Text>
              <Text style={styles.fechaProxima}>{formatearFechaCorta(proximaReserva.fecha)} · {rangoHorario(proximaReserva.horas)}</Text>
            </View>
            <View style={styles.accesoQR}>
              <Ionicons name="qr-code-outline" size={24} color={colors.primaryDark} />
              <Text style={styles.textoQR}>{estadoEfectivo(proximaReserva) === 'pendiente' ? 'Ver reserva' : 'Ver QR'}</Text>
            </View>
          </Pressable>
        </View>}

        <View style={styles.seccionDeportes}>
          <Text accessibilityRole="header" style={styles.tituloSeccion}>¿Qué jugamos?</Text>
          <View style={styles.deportes}>
            {categorias.map((categoria) => <Pressable key={categoria.id} accessibilityRole="button"
              accessibilityLabel={`Ver canchas de ${categoria.etiqueta}`}
              onPress={() => abrirExplorar(categoria.id)}
              style={({ pressed }) => [styles.deporte, categoriasAmplias && styles.deporteAmplio, pressed && styles.presionado]}>
              <View style={styles.iconoDeporte}><Ionicons name={categoria.icono} size={22} color={colors.primaryDark} /></View>
              <Text style={styles.nombreDeporte}>{NOMBRES_DEPORTES[categoria.id] || categoria.etiqueta}</Text>
            </Pressable>)}
          </View>
        </View>

        <View style={styles.destacados}>
          <View style={styles.cabeceraDestacados}>
            <Text accessibilityRole="header" style={styles.tituloDestacados}>Ambientes destacados</Text>
            <Pressable accessibilityRole="button" onPress={() => abrirExplorar()}
              style={({ pressed }) => [styles.verTodos, pressed && styles.presionado]}>
              <Text style={styles.textoVerTodos}>Ver todos</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.primaryDark} />
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carrusel}>
            {destacados.map((ambiente) => <TarjetaDestacada key={ambiente.id} titulo={ambiente.nombre}
              categoria={ambiente.deporte} ubicacion={ambiente.ubicacion} urlImagen={ambiente.imagen}
              estado={estadoAmbiente(ambiente, ocupados)} precio={etiquetaTarifa(ambiente.tarifaPorHora, usuario?.correo)}
              unidadPrecio={gratuita ? '' : ' / hora'} onPress={() => router.push(`/ambiente/${ambiente.id}`)} />)}
          </ScrollView>
        </View>

        <View style={styles.ayuda}>
          <AccesoAyuda icono="help-circle-outline" texto="¿Cómo reservar?"
            onPress={() => mostrarAlerta('Tu reserva, paso a paso', PASOS.map((paso, indice) => `${indice + 1}. ${paso}`).join('\n\n'))} />
          <AccesoAyuda icono="time-outline" texto="Horarios del CESPAR"
            onPress={() => mostrarAlerta('Horario de atención', HORARIO_ATENCION_CESPAR.map((fila) => `${fila.dia}: ${fila.horario}`).join('\n'))} />
        </View>
      </ContenedorPantalla>
      <AsistenteFlotante key={usuario?.id || usuario?.correo} />
    </View>
  );
}

function AccesoAyuda({ icono, texto, onPress }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.filaAyuda, pressed && styles.presionado]}>
    <Ionicons name={icono} size={20} color={colors.textSecondary} />
    <Text style={styles.textoAyuda}>{texto}</Text>
    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
  </Pressable>;
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { padding: 0, paddingBottom: 104, width: '100%', maxWidth: 640, alignSelf: 'center' },
  encabezado: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  textosEncabezado: { flex: 1 },
  marca: { color: colors.primary, fontSize: 10, letterSpacing: 1.3, fontWeight: fontWeight.bold, marginBottom: spacing.xs },
  saludo: { color: colors.text, fontSize: fontSize.xl, lineHeight: 27, fontWeight: fontWeight.semibold },
  botonEncabezado: { width: 44, height: 44 },
  avatar: { width: 44, height: 44, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  textoAvatar: { color: colors.primaryDark, fontSize: fontSize.md, fontWeight: fontWeight.bold },
  principal: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.lg },
  titulo: { color: colors.text, fontSize: 30, lineHeight: 36, fontWeight: fontWeight.bold, letterSpacing: -0.5 },
  descripcion: { color: colors.textSecondary, fontSize: fontSize.sm, lineHeight: 20, marginTop: spacing.sm, marginBottom: spacing.lg },
  reservar: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.primaryDark, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  reservarPresionado: { backgroundColor: colors.textPrimary },
  textoReservar: { flex: 1, color: colors.textInverted, fontSize: fontSize.md, lineHeight: 22, fontWeight: fontWeight.bold },
  beneficio: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  textoBeneficio: { flex: 1, color: colors.primaryDark, fontSize: fontSize.xs, lineHeight: 17 },
  proxima: { marginHorizontal: spacing.lg, marginBottom: spacing.xl, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.primaryLight },
  cabeceraProxima: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs, marginBottom: spacing.sm },
  etiquetaProxima: { color: colors.primaryDark, fontSize: fontSize.xs, fontWeight: fontWeight.semibold },
  filaProxima: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56 },
  datosProxima: { flex: 1 },
  nombreProxima: { color: colors.text, fontSize: fontSize.sm, lineHeight: 19, fontWeight: fontWeight.bold },
  fechaProxima: { color: colors.textSecondary, fontSize: fontSize.xs, lineHeight: 17, marginTop: spacing.xs },
  accesoQR: { minWidth: 54, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  textoQR: { color: colors.primaryDark, fontSize: fontSize.xs, fontWeight: fontWeight.semibold, textAlign: 'center' },
  seccionDeportes: { paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  tituloSeccion: { color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold, marginBottom: spacing.md },
  deportes: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm },
  deporte: { flexBasis: '20%', minHeight: 76, alignItems: 'center', paddingHorizontal: 2, gap: spacing.sm },
  deporteAmplio: { flexBasis: '33.333%' },
  iconoDeporte: { width: 42, height: 42, backgroundColor: colors.primaryLight, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  nombreDeporte: { color: colors.textSecondary, fontSize: 12, lineHeight: 17, fontWeight: fontWeight.medium, textAlign: 'center' },
  destacados: { marginBottom: spacing.xl },
  cabeceraDestacados: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginHorizontal: spacing.lg, marginBottom: spacing.sm },
  tituloDestacados: { flex: 1, color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold },
  verTodos: { flexDirection: 'row', alignItems: 'center', minHeight: 44, minWidth: 44 },
  textoVerTodos: { color: colors.primaryDark, fontSize: fontSize.sm, fontWeight: fontWeight.semibold },
  carrusel: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs, gap: spacing.md },
  ayuda: { marginHorizontal: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
  filaAyuda: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  textoAyuda: { flex: 1, color: colors.textSecondary, fontSize: fontSize.sm, lineHeight: 20 },
  presionado: { opacity: 0.65 },
});
