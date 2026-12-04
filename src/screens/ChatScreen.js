import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useConversacionAsistente } from '../hooks/useConversacionAsistente';
import { colors } from '../theme';
import EncabezadoUrpito from '../components/EncabezadoUrpito';
import ConversacionAsistente from '../components/ConversacionAsistente';

export default function ChatScreen() {
  const conversacion = useConversacionAsistente();
  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'bottom']}>
      <EncabezadoUrpito onCerrar={() => router.canGoBack() ? router.back() : router.replace('/inicio')} />
      <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ConversacionAsistente {...conversacion} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ pantalla: { flex: 1, backgroundColor: colors.background } });
