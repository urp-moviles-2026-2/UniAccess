import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import { consultarPermisoAdmin } from '../services/admin';

export function usePermisoAdmin() {
  const { usuario } = useSesion();
  const uid = usuario?.id;
  const [valor, setValor] = useState({ uid: null, cargando: true, permitido: false, error: false });
  const turno = useRef(0);
  const cargar = useCallback(async () => {
    const version = ++turno.current;
    setValor({ uid, cargando: true, permitido: false, error: false });
    if (!uid) { setValor({ uid, cargando: false, permitido: false, error: false }); return; }
    try {
      const permitido = await consultarPermisoAdmin();
      if (version === turno.current) setValor({ uid, cargando: false, permitido: permitido === true, error: false });
    } catch { if (version === turno.current) setValor({ uid, cargando: false, permitido: false, error: true }); }
  }, [uid]);
  useFocusEffect(useCallback(() => {
    cargar();
    const evento = AppState.addEventListener('change', (estado) => { if (estado === 'active') cargar(); });
    return () => { turno.current += 1; evento.remove(); };
  }, [cargar]));
  return { permitido: valor.uid === uid && valor.permitido,
    cargando: valor.uid !== uid || valor.cargando, error: valor.uid === uid && valor.error, reintentar: cargar };
}
