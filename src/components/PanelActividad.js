import React from 'react';
import { ActivityIndicator, Text, View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useMiActividad } from '../hooks/useMiActividad';
import { colors, fontSize, spacing } from '../theme';
import Aviso from './Aviso';
import BotonPrincipal from './BotonPrincipal';
import EncabezadoSeccion from './EncabezadoSeccion';
import TarjetaActividad from './TarjetaActividad';

export default function PanelActividad() {
  const { items, cargando, error, recargar } = useMiActividad();
  const incidencias = items.filter((item) => item.tipoRegistro === 'incidencia').length;
  return (
    <View style={styles.panel}>
      <EncabezadoSeccion titulo="Mis reportes y feedback" accionTexto="Ver todos"
        onAccion={() => router.push('/reportes')} />
      {cargando ? <ActivityIndicator color={colors.primary} accessibilityLabel="Cargando tus envíos" />
        : error ? <View><Aviso tono="error" texto={error} /><BotonPrincipal texto="Reintentar" variante="fantasma" onPress={recargar} /></View>
          : <>
            <Text style={styles.resumen}>{incidencias} incidencias · {items.length - incidencias} feedbacks</Text>
            {items.length ? items.slice(0, 3).map((item) => <TarjetaActividad key={item.clave} item={item} resumida />)
              : <Aviso tono="info" texto="Todavía no has enviado reportes ni feedback. Tus próximos envíos aparecerán aquí." />}
          </>}
    </View>
  );
}
const styles = StyleSheet.create({
  panel: { marginBottom: spacing.xl },
  resumen: { color: colors.textSecondary, fontSize: fontSize.sm, marginBottom: spacing.md },
});
