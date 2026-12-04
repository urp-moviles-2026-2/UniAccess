import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, fontWeight, radius, spacing, shadows } from '../theme';
import BotonPrincipal from './BotonPrincipal';

const TONOS = {
  info: { icono: 'information-circle-outline', color: colors.primary, fondo: colors.primaryLight },
  exito: { icono: 'checkmark-circle-outline', color: colors.availableText, fondo: colors.availableBg },
  alerta: { icono: 'alert-circle-outline', color: colors.maintenanceText, fondo: colors.maintenanceBg },
  error: { icono: 'close-circle-outline', color: colors.occupiedText, fondo: colors.occupiedBg },
};

export default function DialogoAlerta({ alerta, procesando, onElegir, onCerrar }) {
  if (!alerta) return null;
  const tono = TONOS[alerta.tono] || TONOS.info;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCerrar} statusBarTranslucent>
      <View style={styles.fondo}>
        <View style={[styles.tarjeta, shadows.lg]} accessibilityViewIsModal>
          <View style={[styles.icono, { backgroundColor: tono.fondo }]}>
            <Ionicons name={tono.icono} size={32} color={tono.color} />
          </View>
          <Text accessibilityRole="header" style={styles.titulo}>{alerta.titulo}</Text>
          <ScrollView style={styles.cuerpo} contentContainerStyle={styles.contenido}>
            <Text style={styles.mensaje}>{alerta.mensaje}</Text>
          </ScrollView>
          <View style={styles.acciones}>
            {alerta.botones.map((boton, index) => (
              <BotonPrincipal key={`${alerta.id}-${index}`} texto={boton.text || 'Aceptar'}
                variante={boton.style === 'destructive' ? 'peligro'
                  : boton.style === 'cancel' || index < alerta.botones.length - 1 ? 'borde' : 'primario'}
                deshabilitado={procesando} onPress={() => onElegir(boton)} />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  tarjeta: { width: '100%', maxWidth: 400, maxHeight: '85%', backgroundColor: colors.surface,
    borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  icono: { width: 60, height: 60, borderRadius: radius.full, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginBottom: spacing.md },
  titulo: { color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold, textAlign: 'center', marginBottom: spacing.sm },
  cuerpo: { flexGrow: 0, flexShrink: 1 },
  contenido: { paddingVertical: spacing.xs },
  mensaje: { color: colors.textSecondary, fontSize: fontSize.sm, lineHeight: 22, textAlign: 'center' },
  acciones: { gap: spacing.sm, marginTop: spacing.lg },
});
