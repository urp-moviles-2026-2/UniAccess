import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useDispatch } from 'react-redux';
import { useSesion } from './SesionContext';
import { reemplazarTodas, recibirReserva, eliminarReserva } from '../store/reservasSlice';
import { actualizarBloques } from '../store/disponibilidadSlice';
import { obtenerMisReservas, obtenerDisponibilidad, crearReservaRemota, cancelarReservaRemota,
  ocultarReservaRemota, mensajeDeDatos } from '../services/reservas';

const Contexto = createContext(null);

// Redux es una vista en memoria de los datos de la cuenta. Supabase es la fuente persistente.
export function ReservasProvider({ children }) {
  const { usuario } = useSesion();
  const uid = usuario?.id;
  const actual = useRef(uid);
  actual.current = uid;
  const revision = useRef(0);
  const dispatch = useDispatch();
  const [carga, setCarga] = useState({ uid: null, lista: false, error: '', actualizando: false });

  const refrescar = useCallback(async () => {
    if (!uid || actual.current !== uid) return;
    const turno = ++revision.current;
    setCarga((c) => c.uid === uid ? { ...c, actualizando: true } : { uid, lista: false, error: '', actualizando: true });
    try {
      const [reservas, bloques] = await Promise.all([obtenerMisReservas(uid), obtenerDisponibilidad()]);
      if (actual.current !== uid || turno !== revision.current) return;
      dispatch(reemplazarTodas(reservas));
      dispatch(actualizarBloques(bloques));
      setCarga({ uid, lista: true, error: '', actualizando: false });
    } catch (error) {
      if (actual.current !== uid || turno !== revision.current) return;
      setCarga((c) => ({ uid, lista: c.uid === uid && c.lista, error: mensajeDeDatos(error), actualizando: false }));
    }
  }, [uid, dispatch]);

  useEffect(() => {
    revision.current += 1;
    dispatch(reemplazarTodas([]));
    dispatch(actualizarBloques([]));
    setCarga({ uid, lista: false, error: '', actualizando: false });
    refrescar();
    const evento = AppState.addEventListener('change', (estado) => { if (estado === 'active') refrescar(); });
    const intervalo = setInterval(() => { if (AppState.currentState === 'active') refrescar(); }, 30000);
    return () => { revision.current += 1; evento.remove(); clearInterval(intervalo); };
  }, [uid, refrescar, dispatch]);

  const mutar = useCallback(async (accion, datos, solicitudId) => {
    if (!uid || actual.current !== uid) throw new Error('Sesión finalizada');
    // Invalida consultas anteriores: una respuesta lenta no puede deshacer una creación/cancelación.
    revision.current += 1;
    const resultado = accion === 'crear' ? await crearReservaRemota(datos, solicitudId)
      : accion === 'cancelar' ? await cancelarReservaRemota(datos) : await ocultarReservaRemota(datos);
    if (actual.current !== uid) throw new Error('Sesión finalizada');
    revision.current += 1;
    dispatch(accion === 'ocultar' ? eliminarReserva(datos) : recibirReserva(resultado));
    refrescar();
    return resultado;
  }, [uid, dispatch, refrescar]);

  const valor = useMemo(() => ({
    listo: carga.uid === uid && carga.lista, error: carga.uid === uid ? carga.error : '',
    actualizando: carga.uid === uid && carga.actualizando, refrescar,
    crear: (datos, solicitudId) => mutar('crear', datos, solicitudId),
    cancelar: (id) => mutar('cancelar', id), ocultar: (id) => mutar('ocultar', id),
  }), [uid, carga, refrescar, mutar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
export const useReservasRemotas = () => useContext(Contexto);
