// Traduce los fallos sin mostrar claves, URLs internas ni el mensaje crudo del SDK.
export function mensajeDelAsistente(error) {
  const codigo = error?.code || '';
  const mensaje = (error?.message || '').toLowerCase();
  if (codigo === 'asistente/sin-configuracion') {
    return 'El asistente aún no está configurado. Contacta al administrador de UniAccess.';
  }
  if (mensaje.includes('app check') || mensaje.includes('appcheck')) {
    return 'El servicio está bloqueando el acceso desde esta app. Contacta al administrador de UniAccess para habilitar el asistente.';
  }
  if (mensaje.includes('429') || mensaje.includes('quota') || mensaje.includes('resource_exhausted')) {
    return 'El asistente alcanzó su límite temporal de uso. Espera unos minutos y vuelve a intentarlo.';
  }
  if (codigo === 'timeout' || mensaje.includes('timeout') || mensaje.includes('timed out')) {
    return 'El asistente tardó demasiado en responder. Inténtalo otra vez.';
  }
  if (mensaje.includes('404') || mensaje.includes('model not found')) {
    return 'El modelo del asistente no está disponible. Contacta al administrador de UniAccess.';
  }
  if (mensaje.includes('403') || mensaje.includes('401') || mensaje.includes('permission')) {
    return 'El asistente no tiene acceso al servicio de IA. Contacta al administrador de UniAccess.';
  }
  if (mensaje.includes('fetch') || mensaje.includes('network') || mensaje.includes('sin red')) {
    return 'No pude conectar con el asistente. Revisa tu conexión y vuelve a intentarlo.';
  }
  return 'No pude responder en este momento. Intenta enviar tu pregunta otra vez.';
}
