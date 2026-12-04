// src/app/(tabs)/_layout.js
// Navegación inferior principal: Inicio, Explorar, Mis reservas y Perfil
import React from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useSelector } from 'react-redux';

import { colors, fontSize, fontWeight } from '../../theme';
import { useSesion } from '../../context/SesionContext';
import { selectReservasActivas } from '../../store/reservasSlice';
import EstadoReservasRemotas from '../../components/EstadoReservasRemotas';

export default function LayoutTabs() {
  const { usuario, cargando } = useSesion();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const espacioInferior = Math.max(insets.bottom, 12);
  const altoContenido = 68 + Math.ceil(Math.max(0, fontScale - 1) * 20);
  const reservasActivas = useSelector(selectReservasActivas).length;

  if (cargando) return null;
  if (!usuario) return <Redirect href="/login" />;

  return (
    <EstadoReservasRemotas><Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelPosition: 'below-icon',
        tabBarAllowFontScaling: true,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: altoContenido + espacioInferior,
          paddingTop: 8,
          paddingBottom: espacioInferior,
        },
        tabBarItemStyle: { paddingVertical: 4 },
        tabBarIconStyle: { height: 26, marginBottom: 2 },
        tabBarLabelStyle: {
          fontSize: 12,
          lineHeight: 18,
          includeFontPadding: false,
          textAlignVertical: 'center',
          fontWeight: fontWeight.semibold,
        },
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explorar"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reservas"
        options={{
          title: 'Mis reservas',
          tabBarLabel: 'Reservas',
          tabBarBadge: reservasActivas > 0 ? reservasActivas : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.textInverted,
            fontSize: fontSize.xs - 2,
          },
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs></EstadoReservasRemotas>
  );
}
