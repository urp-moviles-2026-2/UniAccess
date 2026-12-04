import { useEffect, useRef, useState } from 'react';
import { preguntar } from '../services/asistente';
import { mensajeDelAsistente } from '../utils/erroresAsistente';

const BIENVENIDA = { id: 'bienvenida', rol: 'asistente', texto: '¡Hola! Soy Urpito, tu guía en UniAccess. Pregúntame cómo reservar, ver tu QR o usar la app.' };

// Vive fuera del Modal para conservar la conversación al minimizar el chat.
export function useConversacionAsistente() {
  const [mensajes, setMensajes] = useState([BIENVENIDA]);
  const [texto, setTexto] = useState('');
  const [escribiendo, setEscribiendo] = useState(false);
  const [preguntaFallida, setPreguntaFallida] = useState('');
  const ocupado = useRef(false);
  const montado = useRef(true);
  const secuencia = useRef(0);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);

  async function enviar(contenido) {
    const pregunta = contenido.trim();
    if (!pregunta || ocupado.current || !montado.current) return;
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
      if (montado.current) {
        setPreguntaFallida(pregunta);
        setMensajes((prev) => [...prev, { id: `e-${++secuencia.current}`, rol: 'asistente', texto: mensajeDelAsistente(error), esError: true }]);
      }
    } finally {
      ocupado.current = false;
      if (montado.current) setEscribiendo(false);
    }
  }

  return { mensajes, texto, setTexto, escribiendo, preguntaFallida, enviar };
}
