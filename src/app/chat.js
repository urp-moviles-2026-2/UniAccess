import React from 'react';
import { Redirect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import ChatScreen from '../screens/ChatScreen';

export default function ChatProtegido() {
  const { usuario, cargando } = useSesion();
  if (cargando) return null;
  if (!usuario) return <Redirect href="/login" />;
  // Una nueva cuenta siempre obtiene una conversación nueva.
  return <ChatScreen key={usuario.id || usuario.correo} />;
}
