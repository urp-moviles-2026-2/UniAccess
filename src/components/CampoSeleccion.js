import React, { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { normalizarBusqueda } from '../data/academicos';
import { colors, fontSize, fontWeight, radius, shadows, spacing } from '../theme';

// Selector sin dependencias nativas adicionales: también funciona en Expo Go.
const CampoSeleccion = forwardRef(function CampoSeleccion({
  etiqueta, valor, opciones, onChange, onBlur, error, ayuda,
  placeholder = 'Selecciona una opción', deshabilitado = false,
}, ref) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const seleccionada = opciones.find((item) => item.valor === valor);
  const abrir = useCallback(() => {
    if (deshabilitado) return;
    Keyboard.dismiss();
    setBusqueda('');
    setAbierto(true);
  }, [deshabilitado]);
  const cerrar = () => { Keyboard.dismiss(); setAbierto(false); onBlur?.(); };
  useImperativeHandle(ref, () => ({ focus: abrir }), [abrir]);
  const elegir = (nuevoValor) => { onChange(nuevoValor); cerrar(); };
  const visibles = opciones.filter((item) => normalizarBusqueda(item.etiqueta).includes(normalizarBusqueda(busqueda)));

  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${etiqueta}: ${seleccionada?.etiqueta || placeholder}`}
        accessibilityState={{ disabled: deshabilitado, expanded: abierto }} disabled={deshabilitado} onPress={abrir}
        style={({ pressed }) => [styles.selector, error && styles.selectorError,
          deshabilitado && styles.deshabilitado, pressed && !deshabilitado && styles.presionado]}>
        <Text style={[styles.valor, !seleccionada && styles.placeholder]}>{seleccionada?.etiqueta || placeholder}</Text>
        <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
      </Pressable>
      {Boolean(error) && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {Boolean(ayuda) && !error && <Text style={styles.ayuda}>{ayuda}</Text>}

      <Modal visible={abierto && !deshabilitado} transparent animationType="fade" onRequestClose={cerrar} statusBarTranslucent>
        <SafeAreaView style={styles.fondo} edges={['top', 'bottom']}>
          <KeyboardAvoidingView style={styles.centrado} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={[styles.dialogo, shadows.lg]} accessibilityViewIsModal>
              <View style={styles.cabecera}>
                <Text accessibilityRole="header" style={styles.titulo}>Seleccionar {etiqueta.toLowerCase()}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={`Cerrar selector de ${etiqueta.toLowerCase()}`}
                  onPress={cerrar} style={styles.cerrar} hitSlop={spacing.sm}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </Pressable>
              </View>
              <View style={styles.buscador}>
                <Ionicons name="search-outline" size={20} color={colors.textMuted} />
                <TextInput accessibilityLabel={`Buscar ${etiqueta.toLowerCase()}`}
                  placeholder={etiqueta === 'Carrera' ? 'Buscar por nombre o código' : `Buscar ${etiqueta.toLowerCase()}`}
                  value={busqueda} onChangeText={setBusqueda} autoCapitalize="none" autoCorrect={false}
                  placeholderTextColor={colors.textMuted} style={styles.input} />
              </View>
              {Boolean(valor) && <Pressable accessibilityRole="button" accessibilityLabel={`Quitar selección de ${etiqueta.toLowerCase()}`}
                onPress={() => elegir('')} style={styles.limpiar}>
                <Text style={styles.textoLimpiar}>Quitar selección</Text>
              </Pressable>}
              <FlatList data={visibles} keyExtractor={(item) => item.valor} style={styles.lista}
                keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
                renderItem={({ item }) => (
                  <Pressable accessibilityRole="button" accessibilityLabel={item.etiqueta}
                    accessibilityState={{ selected: item.valor === valor }} onPress={() => elegir(item.valor)}
                    style={({ pressed }) => [styles.opcion, item.valor === valor && styles.opcionActiva, pressed && styles.presionado]}>
                    <Text style={[styles.textoOpcion, item.valor === valor && styles.textoActivo]}>{item.etiqueta}</Text>
                    {item.valor === valor && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
                  </Pressable>
                )}
                ListEmptyComponent={<Text style={styles.vacio}>No encontramos opciones con esa búsqueda.</Text>} />
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
});

export default CampoSeleccion;

const styles = StyleSheet.create({
  campo: { marginBottom: spacing.md },
  etiqueta: { fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.text, marginBottom: spacing.xs + 2 },
  selector: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.lg },
  selectorError: { borderColor: colors.occupied },
  deshabilitado: { backgroundColor: colors.surfaceSubtle, opacity: 0.7 },
  presionado: { backgroundColor: colors.primaryLight },
  valor: { flex: 1, color: colors.text, fontSize: fontSize.md, lineHeight: 22 },
  placeholder: { color: colors.textMuted },
  error: { marginTop: spacing.xs, color: colors.occupiedText, fontSize: fontSize.xs, fontWeight: fontWeight.medium },
  ayuda: { marginTop: spacing.xs, color: colors.textMuted, fontSize: fontSize.xs },
  fondo: { flex: 1, backgroundColor: colors.overlay },
  centrado: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  dialogo: { width: '100%', maxWidth: 520, maxHeight: '90%', backgroundColor: colors.surface,
    borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginBottom: spacing.md },
  titulo: { flex: 1, color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold },
  cerrar: { padding: spacing.xs },
  buscador: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg, paddingHorizontal: spacing.md, minHeight: 48, marginBottom: spacing.sm },
  input: { flex: 1, color: colors.text, fontSize: fontSize.sm, minHeight: 46, paddingVertical: spacing.sm },
  limpiar: { alignSelf: 'flex-start', paddingVertical: spacing.sm },
  textoLimpiar: { color: colors.primary, fontSize: fontSize.sm, fontWeight: fontWeight.semibold },
  lista: { flexGrow: 0, flexShrink: 1 },
  opcion: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border, borderRadius: radius.md },
  opcionActiva: { backgroundColor: colors.primaryLight },
  textoOpcion: { flex: 1, color: colors.text, fontSize: fontSize.sm, lineHeight: 21 },
  textoActivo: { color: colors.primaryDark, fontWeight: fontWeight.semibold },
  vacio: { color: colors.textSecondary, textAlign: 'center', fontSize: fontSize.sm, paddingVertical: spacing.lg },
});
