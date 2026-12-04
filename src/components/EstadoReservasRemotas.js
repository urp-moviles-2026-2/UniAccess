import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useReservasRemotas } from '../context/ReservasContext';
import ContenedorPantalla from './ContenedorPantalla';
import BotonPrincipal from './BotonPrincipal';
import { colors, spacing } from '../theme';

export default function EstadoReservasRemotas({ children }) {
  const { listo, error, refrescar, actualizando } = useReservasRemotas();
  if (listo) return children;
  return <ContenedorPantalla edges={['top','bottom']}>
    <View style={{ paddingVertical: spacing.xxxl, gap: spacing.lg, alignItems: 'center' }}>
      {actualizando || !error ? <ActivityIndicator color={colors.primary} size="large" /> : null}
      <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>{error || 'Cargando tus reservas…'}</Text>
      {!!error && <BotonPrincipal texto="Reintentar" onPress={refrescar} cargando={actualizando} />}
    </View>
  </ContenedorPantalla>;
}
