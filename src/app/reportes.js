import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import { useMiActividad } from '../hooks/useMiActividad';
import { colors, spacing } from '../theme';
import ContenedorPantalla from '../components/ContenedorPantalla';
import EncabezadoPantalla from '../components/EncabezadoPantalla';
import BotonPrincipal from '../components/BotonPrincipal';
import ChipCategoria from '../components/ChipCategoria';
import TarjetaActividad from '../components/TarjetaActividad';
import EstadoVacio from '../components/EstadoVacio';
import Aviso from '../components/Aviso';

const FILTROS = [
  { id: 'todos', etiqueta: 'Todos' },
  { id: 'incidencia', etiqueta: 'Incidencias' },
  { id: 'feedback', etiqueta: 'Feedback' },
];

export default function PantallaReportes() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const { tipo } = useLocalSearchParams();
  const [filtro, setFiltro] = useState('todos');
  const { items, cargando, error, recargar } = useMiActividad();
  useEffect(() => { if (FILTROS.some((f) => f.id === tipo)) setFiltro(tipo); }, [tipo]);
  if (cargandoSesion) return null;
  if (!usuario) return <Redirect href="/login" />;
  const visibles = filtro === 'todos' ? items : items.filter((item) => item.tipoRegistro === filtro);

  return (
    <ContenedorPantalla edges={['top', 'bottom']}>
      <EncabezadoPantalla titulo="Mis envíos" subtitulo="Tus incidencias, consultas y sugerencias"
        mostrarVolver onVolver={() => router.canGoBack() ? router.back() : router.replace('/perfil')} />
      <View style={styles.acciones}>
        <BotonPrincipal texto="Nueva incidencia" icono="add-outline" onPress={() => router.push('/reporte/nuevo')} />
        <BotonPrincipal texto="Enviar feedback" icono="chatbubble-outline" variante="borde" onPress={() => router.push('/contacto')} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
        {FILTROS.map((f) => <ChipCategoria key={f.id} etiqueta={f.etiqueta} activo={filtro === f.id}
          conteo={f.id === 'todos' ? items.length : items.filter((i) => i.tipoRegistro === f.id).length}
          onPress={() => setFiltro(f.id)} />)}
      </ScrollView>
      {cargando ? <ActivityIndicator color={colors.primary} accessibilityLabel="Cargando tus envíos" />
        : error ? <View><Aviso tono="error" texto={error} /><BotonPrincipal texto="Reintentar" variante="borde" onPress={recargar} /></View>
          : visibles.length ? visibles.map((item) => <TarjetaActividad key={item.clave} item={item} />)
            : <EstadoVacio icono="chatbubbles-outline" titulo="Todavía no hay envíos"
              texto="Los reportes y feedback que registres aparecerán aquí, asociados a tu cuenta." />}
      {!cargando && !error && <BotonPrincipal texto="Actualizar" icono="refresh-outline" variante="fantasma" onPress={recargar} />}
    </ContenedorPantalla>
  );
}

const styles = StyleSheet.create({
  acciones: { gap: spacing.sm, marginVertical: spacing.lg },
  filtros: { gap: spacing.sm, paddingBottom: spacing.lg },
});
