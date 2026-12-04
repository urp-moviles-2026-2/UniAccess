// src/hooks/useCerrarSesion.js - Logout completo que limpia servicio, store y persistencia (LAB-06)
import { useDispatch } from 'react-redux';
import { useSesion } from '../context/SesionContext';
import { reemplazarTodas } from '../store/reservasSlice';

export function useCerrarSesion() {
  const { cerrarSesion } = useSesion();
  const dispatch = useDispatch();

  return async () => {
    // 1. Cierra la sesión en el servicio de identidad (Supabase borra tokens de SecureStore)
    await cerrarSesion();

    // 2. Vacía el store de Redux para que no queden datos en memoria
    dispatch(reemplazarTodas([]));

    // Las reservas remotas quedan en Supabase. No se guardan copias compartidas entre cuentas.
  };
}

export default useCerrarSesion;
