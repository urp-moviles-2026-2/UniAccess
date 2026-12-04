import React, { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { preguntar } from '../services/asistente';
import { mensajeDelAsistente } from '../utils/erroresAsistente';
import { colors, radius, spacing } from '../theme';
import EncabezadoPantalla from '../components/EncabezadoPantalla';
import CampoTexto from '../components/CampoTexto';
import BotonPrincipal from '../components/BotonPrincipal';

const BIENVENIDA = { id: 'bienvenida', rol: 'asistente', texto: '¡Hola! Soy el asistente de UniAccess. Puedo orientarte sobre los ambientes deportivos, tus reservas y las funciones de la app.' };
const SUGERENCIAS = ['¿Qué puedo hacer en esta app?', '¿Cómo reservo un ambiente?', '¿Dónde veo mi comprobante QR?'];

export default function ChatScreen() {
  const [mensajes, setMensajes] = useState([BIENVENIDA]);
  const [texto, setTexto] = useState('');
  const [escribiendo, setEscribiendo] = useState(false);
  const [preguntaFallida, setPreguntaFallida] = useState('');
  const lista = useRef(null);
  const ocupado = useRef(false);
  const montado = useRef(true);
  const secuencia = useRef(0);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);

  async function enviar(contenido) {
    const pregunta = contenido.trim();
    // El ref bloquea también dos pulsaciones en el mismo render.
    if (!pregunta || ocupado.current) return;
    ocupado.current = true;
    const historial = [...mensajes, { id: `u-${++secuencia.current}`, rol: 'usuario', texto: pregunta }];
    setMensajes(historial);
    setTexto('');
    setEscribiendo(true);
    setPreguntaFallida('');
    try {
      const respuesta = await preguntar(historial.filter((m) => m.id !== 'bienvenida' && !m.esError));
      if (montado.current) setMensajes((prev) => [...prev, { id: `a-${++secuencia.current}`, rol: 'asistente', texto: respuesta }]);
    } catch (error) {
      const aviso = mensajeDelAsistente(error);
      if (montado.current) {
        setPreguntaFallida(pregunta);
        setMensajes((prev) => [...prev, { id: `e-${++secuencia.current}`, rol: 'asistente', texto: aviso, esError: true }]);
      }
    } finally {
      ocupado.current = false;
      if (montado.current) setEscribiendo(false);
    }
  }

  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'bottom']}>
      <EncabezadoPantalla titulo="Asistente IA" subtitulo="Tu guía de UniAccess" mostrarVolver
        onVolver={() => router.canGoBack() ? router.back() : router.replace('/inicio')} />
      <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <FlatList ref={lista} data={mensajes} keyExtractor={(m) => m.id}
          keyboardShouldPersistTaps="handled" contentContainerStyle={styles.lista}
          onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
          onLayout={() => lista.current?.scrollToEnd({ animated: false })}
          renderItem={({ item }) => (
            <View style={[styles.burbuja, item.rol === 'usuario' ? styles.mia : styles.suya, item.esError && styles.error]}>
              <Text style={[styles.autor, item.rol === 'usuario' && styles.invertido]}>{item.rol === 'usuario' ? 'Tú' : 'UniAccess'}</Text>
              <Text selectable accessibilityRole={item.esError ? 'alert' : undefined}
                style={[styles.texto, item.rol === 'usuario' && styles.invertido]}>{item.texto}</Text>
            </View>
          )}
          ListFooterComponent={<View style={styles.sugerencias}>
            {escribiendo && <Text accessibilityLiveRegion="polite" style={styles.estado}>Escribiendo...</Text>}
            {preguntaFallida && !escribiendo && <BotonPrincipal texto="Reintentar pregunta" variante="borde"
              tamano="sm" icono="refresh-outline" onPress={() => enviar(preguntaFallida)} />}
            {mensajes.length === 1 && SUGERENCIAS.map((s) => <BotonPrincipal key={s} texto={s}
              variante="borde" tamano="sm" deshabilitado={escribiendo} onPress={() => enviar(s)} />)}
          </View>}
        />
        <View style={styles.barra}>
          <CampoTexto valor={texto} onChangeText={setTexto} placeholder="Escribe tu pregunta"
            accessibilityLabel="Pregunta para el asistente" maxLength={500} multiline style={styles.campo} />
          <BotonPrincipal texto="Enviar" icono="send-outline" onPress={() => enviar(texto)}
            deshabilitado={!texto.trim() || escribiendo} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  lista: { padding: spacing.lg, gap: spacing.sm, flexGrow: 1 },
  burbuja: { maxWidth: '88%', padding: spacing.md, borderRadius: radius.lg },
  mia: { alignSelf: 'flex-end', backgroundColor: colors.primaryDark },
  suya: { alignSelf: 'flex-start', backgroundColor: colors.surfaceSubtle },
  error: { backgroundColor: colors.occupiedBg, borderWidth: 1, borderColor: colors.occupied },
  autor: { color: colors.textSecondary, fontWeight: '600', marginBottom: spacing.xs },
  texto: { color: colors.text, lineHeight: 22 },
  invertido: { color: colors.textInverted },
  estado: { color: colors.textSecondary },
  sugerencias: { gap: spacing.sm, alignItems: 'flex-start', marginTop: spacing.sm },
  barra: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.surface },
  campo: { flex: 1, marginBottom: 0, maxHeight: 120 },
});
