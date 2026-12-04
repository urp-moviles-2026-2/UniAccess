import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import { getMiActividad } from '../services/actividad';

export function useMiActividad() {
  const { usuario } = useSesion();
  const [estado, setEstado] = useState({ cuenta: null, items: [], cargando: true, error: '' });
  const version = useRef(0);
  const cuenta = usuario?.id;
  useEffect(() => () => { version.current += 1; }, []);

  const recargar = useCallback(async () => {
    const solicitud = ++version.current;
    if (!cuenta) { setEstado({ cuenta: null, items: [], cargando: false, error: '' }); return; }
    setEstado((prev) => ({ cuenta, items: prev.cuenta === cuenta ? prev.items : [], cargando: true, error: '' }));
    try {
      const items = await getMiActividad();
      if (solicitud === version.current) setEstado({ cuenta, items, cargando: false, error: '' });
    } catch {
      if (solicitud === version.current) setEstado({ cuenta, items: [], cargando: false,
        error: 'No pudimos cargar tus envíos. Revisa tu conexión e inténtalo otra vez.' });
    }
  }, [cuenta]);

  useFocusEffect(useCallback(() => {
    recargar();
    return () => { version.current += 1; };
  }, [recargar]));

  // No se muestra contenido de la cuenta anterior durante un cambio de sesión.
  const actual = estado.cuenta === cuenta ? estado : { items: [], cargando: Boolean(cuenta), error: '' };
  return { ...actual, recargar };
}
