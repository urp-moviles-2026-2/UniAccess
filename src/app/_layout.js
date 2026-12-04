// src/app/_layout.js
// Layout raíz: Redux Store Provider, Context de Sesión y navegación de pila (LAB-06)
import React from 'react';
import { Provider } from 'react-redux';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '../theme';
import { store } from '../store';
import { SesionProvider } from '../context/SesionContext';
import { AlertasProvider } from '../context/AlertasContext';
import { ReservasProvider } from '../context/ReservasContext';

export default function LayoutRaiz() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <SesionProvider>
          <AlertasProvider>
          <ReservasProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="registro" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="ambiente/[id]" />
            <Stack.Screen name="reserva/nueva" />
            <Stack.Screen name="reserva/[id]" />
            <Stack.Screen name="catalogo" />
            <Stack.Screen name="contacto" />
            <Stack.Screen name="reportes" />
            <Stack.Screen name="chat" />
            <Stack.Screen name="perfil/editar" />
            <Stack.Screen name="reporte/nuevo" />
            <Stack.Screen name="admin" />
            <Stack.Screen name="perfil/reservas-locales" />
          </Stack>
          </ReservasProvider>
          </AlertasProvider>
        </SesionProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
