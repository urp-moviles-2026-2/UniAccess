import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AvatarUrpito from './AvatarUrpito';
import BotonIcono from './BotonIcono';
import { colors, fontSize, fontWeight, spacing } from '../theme';

export default function EncabezadoUrpito({ onCerrar, flotante = false }) {
  return (
    <View style={styles.cabecera}>
      <AvatarUrpito tamano={42} />
      <View style={styles.textos}>
        <Text accessibilityRole="header" style={styles.titulo}>Urpito</Text>
        <Text style={styles.subtitulo}>Asistente IA de UniAccess</Text>
      </View>
      <BotonIcono icono={flotante ? 'chevron-down' : 'arrow-back'} onPress={onCerrar}
        accessibilityLabel={flotante ? 'Minimizar chat de Urpito' : 'Volver'} />
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  textos: { flex: 1 },
  titulo: { color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold },
  subtitulo: { color: colors.textSecondary, fontSize: fontSize.xs, marginTop: 2 },
});
