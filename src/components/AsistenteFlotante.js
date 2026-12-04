import React, { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConversacionAsistente } from '../hooks/useConversacionAsistente';
import { colors, radius, shadows, spacing } from '../theme';
import AvatarUrpito from './AvatarUrpito';
import EncabezadoUrpito from './EncabezadoUrpito';
import ConversacionAsistente from './ConversacionAsistente';

export default function AsistenteFlotante() {
  const [abierto, setAbierto] = useState(false);
  const { height } = useWindowDimensions();
  const conversacion = useConversacionAsistente();
  const minimizar = () => { Keyboard.dismiss(); setAbierto(false); };
  return (
    <>
      {!abierto && <Pressable accessibilityRole="button" accessibilityLabel="Abrir chat con Urpito, asistente IA"
        accessibilityHint="Ayuda para usar UniAccess" onPress={() => setAbierto(true)}
        style={({ pressed }) => [styles.boton, shadows.lg, pressed && styles.presionado]}>
        <AvatarUrpito tamano={58} />
      </Pressable>}
      <Modal visible={abierto} transparent animationType="fade" statusBarTranslucent onRequestClose={minimizar}>
        <SafeAreaView style={styles.modal} edges={['top', 'bottom']}>
          <KeyboardAvoidingView style={styles.contenedor} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <Pressable accessibilityRole="button" accessibilityLabel="Minimizar chat de Urpito tocando fuera"
              style={StyleSheet.absoluteFill} onPress={minimizar} />
            <View style={[styles.panel, shadows.lg, { height: Math.min(height * 0.78, 640) }]} accessibilityViewIsModal>
              <EncabezadoUrpito flotante onCerrar={minimizar} />
              <ConversacionAsistente {...conversacion} />
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  boton: { position: 'absolute', right: spacing.lg, bottom: spacing.md, width: 64, height: 64,
    borderRadius: radius.full, borderWidth: 2, borderColor: colors.primary,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  presionado: { opacity: 0.8, transform: [{ scale: 0.95 }] },
  modal: { flex: 1, backgroundColor: colors.overlay },
  contenedor: { flex: 1, alignItems: 'flex-end', justifyContent: 'flex-end', padding: spacing.sm },
  panel: { width: '100%', maxWidth: 420, maxHeight: '100%', flexShrink: 1, backgroundColor: colors.background,
    borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
});
