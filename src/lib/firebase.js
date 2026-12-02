import { getApps, initializeApp } from 'firebase/app';

// Configuración pública del proyecto Firebase; NO es una clave de Gemini.
const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Inicialización diferida: la falta de Firebase no bloquea el login de Supabase.
export function obtenerAppFirebase() {
  if (Object.values(config).some((valor) => !valor?.trim())) {
    const error = new Error('Falta configurar Firebase AI Logic.');
    error.code = 'asistente/sin-configuracion';
    throw error;
  }
  return getApps().find((app) => app.name === 'UniAccessAI') || initializeApp(config, 'UniAccessAI');
}
