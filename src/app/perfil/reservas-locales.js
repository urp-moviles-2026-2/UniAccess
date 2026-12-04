import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useSesion } from '../../context/SesionContext';
import { cargarReservas } from '../../store/persistencia';
import ContenedorPantalla from '../../components/ContenedorPantalla';
import EncabezadoPantalla from '../../components/EncabezadoPantalla';
import BotonPrincipal from '../../components/BotonPrincipal';
import EstadoVacio from '../../components/EstadoVacio';
import Aviso from '../../components/Aviso';
import { obtenerAmbiente } from '../../data/ambientes';
import { colors, radius, spacing } from '../../theme';
import { hoyISO, rangoHorario } from '../../utils/fechas';

// El almacenamiento anterior no identificaba al dueño. No se atribuye a una cuenta automáticamente.
export default function ReservasLocales() {
  const { usuario, cargando } = useSesion();
  const [items, setItems] = useState(null);
  const [mostrar, setMostrar] = useState(false);
  useEffect(() => { let vivo = true;
    cargarReservas().then((datos) => { if (vivo) setItems((Array.isArray(datos) ? datos : []).filter((r) =>
      r && typeof r.id === 'string' && !r.id.startsWith('res-demo-') && typeof r.fecha === 'string' && Array.isArray(r.horas))); });
    return () => { vivo = false; };
  }, []);
  if (cargando) return null;
  if (!usuario) return <Redirect href="/login" />;
  return <ContenedorPantalla edges={['top','bottom']}>
    <EncabezadoPantalla titulo="Reservas anteriores" mostrarVolver onVolver={() => router.back()} />
    <Aviso tono="info" titulo="Actualizamos las reservas" texto="Las nuevas reservas se guardan en tu cuenta y se pueden consultar entre dispositivos. Los registros antiguos de este celular se conservan como referencia; no son comprobantes válidos en el nuevo sistema." />
    {!mostrar ? <View style={{marginTop:spacing.lg,gap:spacing.md}}>
      <Text style={{color:colors.textSecondary,lineHeight:22}}>La versión anterior guardaba reservas sin identificar la cuenta. Ábrelas únicamente si este es tu dispositivo personal.</Text>
      <BotonPrincipal texto="Ver registros de este dispositivo" variante="borde" onPress={() => setMostrar(true)} />
    </View> : items == null ? <ActivityIndicator color={colors.primary} /> : !items.length ? <EstadoVacio titulo="Sin registros anteriores" texto="Tus reservas actuales están en Mis reservas." />
      : items.map((r) => <View key={r.id} style={{padding:spacing.md,borderRadius:radius.lg,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface,marginTop:spacing.md,gap:spacing.sm}}>
        <Text style={{fontWeight:'700',color:colors.text}}>{obtenerAmbiente(r.ambienteId)?.nombre || 'Ambiente anterior'}</Text>
        <Text style={{color:colors.textSecondary}}>{r.fecha} · {rangoHorario(r.horas || [])}</Text>
        <Text style={{color:colors.textSecondary}}>Registro local · {r.codigo}</Text>
        {r.fecha >= hoyISO() && obtenerAmbiente(r.ambienteId) && <BotonPrincipal texto="Consultar horarios y volver a reservar"
          variante="fantasma" onPress={() => router.push(`/ambiente/${r.ambienteId}`)} />}
      </View>)}
  </ContenedorPantalla>;
}
