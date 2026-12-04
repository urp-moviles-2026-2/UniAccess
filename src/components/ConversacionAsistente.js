import React, { useRef } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, fontWeight, radius, spacing } from '../theme';

const SUGERENCIAS = [
  { titulo: 'Reservar', pregunta: '¿Cómo reservo un ambiente?' },
  { titulo: 'Ver mi QR', pregunta: '¿Dónde veo mi comprobante QR?' },
  { titulo: 'Ayuda con la app', pregunta: '¿Qué puedo hacer en esta app?' },
];

export default function ConversacionAsistente({ mensajes, texto, setTexto, escribiendo, preguntaFallida, enviar }) {
  const lista = useRef(null);
  const enviarDeshabilitado = !texto.trim() || escribiendo;
  return (
    <View style={styles.conversacion}>
      <FlatList ref={lista} data={mensajes} keyExtractor={(m) => m.id} style={styles.conversacion}
        keyboardShouldPersistTaps="handled" contentContainerStyle={styles.lista}
        onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
        onLayout={() => lista.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => (
          <View style={[styles.burbuja, item.rol === 'usuario' ? styles.mia : styles.suya, item.esError && styles.error]}>
            <Text style={[styles.autor, item.rol === 'usuario' && styles.invertido]}>{item.rol === 'usuario' ? 'Tú' : 'Urpito'}</Text>
            <Text selectable accessibilityRole={item.esError ? 'alert' : undefined}
              style={[styles.texto, item.rol === 'usuario' && styles.invertido]}>{item.texto}</Text>
          </View>
        )}
        ListFooterComponent={<View style={styles.pieLista}>
          {escribiendo && <Text accessibilityLiveRegion="polite" style={styles.estado}>Urpito está escribiendo...</Text>}
          {Boolean(preguntaFallida) && !escribiendo && <Pressable accessibilityRole="button" accessibilityLabel="Reintentar pregunta"
            style={styles.sugerencia} onPress={() => enviar(preguntaFallida)}>
            <Ionicons name="refresh-outline" size={16} color={colors.primaryDark} /><Text style={styles.textoSugerencia}>Reintentar</Text>
          </Pressable>}
          {mensajes.length === 1 && <View style={styles.sugerencias}>
            {SUGERENCIAS.map((s) => <Pressable key={s.titulo} accessibilityRole="button" accessibilityLabel={s.pregunta}
              style={({ pressed }) => [styles.sugerencia, pressed && styles.presionado]} onPress={() => enviar(s.pregunta)}>
              <Text style={styles.textoSugerencia}>{s.titulo}</Text>
            </Pressable>)}
          </View>}
        </View>} />
      <View style={styles.barra}>
        <TextInput value={texto} onChangeText={setTexto} placeholder="Pregúntale a Urpito..."
          accessibilityLabel="Pregunta para Urpito" placeholderTextColor={colors.textMuted}
          maxLength={500} multiline returnKeyType="send" submitBehavior="submit"
          onSubmitEditing={() => enviar(texto)} style={styles.campo} />
        <Pressable accessibilityRole="button" accessibilityLabel="Enviar pregunta"
          accessibilityState={{ disabled: enviarDeshabilitado, busy: escribiendo }} disabled={enviarDeshabilitado}
          onPress={() => enviar(texto)} style={({ pressed }) => [styles.enviar, enviarDeshabilitado && styles.enviarInactivo,
            pressed && !enviarDeshabilitado && styles.presionado]}>
          {escribiendo ? <ActivityIndicator color={colors.textInverted} size="small" />
            : <Ionicons name="send" size={19} color={colors.textInverted} />}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conversacion: { flex: 1 },
  lista: { padding: spacing.md, gap: spacing.sm, flexGrow: 1 },
  burbuja: { maxWidth: '90%', padding: spacing.md, borderRadius: radius.lg },
  mia: { alignSelf: 'flex-end', backgroundColor: colors.primaryDark },
  suya: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  error: { backgroundColor: colors.occupiedBg, borderColor: colors.occupied },
  autor: { color: colors.textSecondary, fontSize: fontSize.xs, fontWeight: fontWeight.semibold, marginBottom: spacing.xs },
  texto: { color: colors.text, fontSize: fontSize.sm, lineHeight: 21 },
  invertido: { color: colors.textInverted },
  estado: { color: colors.textSecondary, fontSize: fontSize.xs },
  pieLista: { gap: spacing.sm, alignItems: 'flex-start', marginTop: spacing.xs },
  sugerencias: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sugerencia: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1, borderColor: colors.borderFocus, backgroundColor: colors.surface },
  textoSugerencia: { color: colors.primaryDark, fontSize: fontSize.xs, fontWeight: fontWeight.medium },
  presionado: { opacity: 0.75 },
  barra: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.sm,
    backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  campo: { flex: 1, minHeight: 44, maxHeight: 96, paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    color: colors.text, fontSize: fontSize.sm, lineHeight: 20, borderRadius: radius.lg,
    backgroundColor: colors.surfaceSubtle, borderWidth: 1, borderColor: colors.border },
  enviar: { width: 44, height: 44, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  enviarInactivo: { backgroundColor: colors.disabled },
});
