import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { useSesion } from './SesionContext';
import DialogoAlerta from '../components/DialogoAlerta';

const AlertasContext = createContext(null);

export function AlertasProvider({ children }) {
  const { usuario } = useSesion();
  const [cola, setCola] = useState([]);
  const [procesando, setProcesando] = useState(false);
  const ocupado = useRef(false);
  const secuencia = useRef(0);
  const cuenta = useRef(usuario?.id);

  useEffect(() => {
    cuenta.current = usuario?.id;
    setCola([]);
  }, [usuario?.id]);

  const mostrarAlerta = useCallback((titulo, mensaje, botones, tono) => {
    Keyboard.dismiss();
    const acciones = botones?.length ? botones : [{ text: 'Aceptar' }];
    setCola((prev) => [...prev, {
      id: ++secuencia.current, titulo, mensaje, botones: acciones,
      tono: tono || (acciones.some((b) => b.style === 'destructive') ? 'alerta' : 'info'),
    }]);
  }, []);

  const actual = cola[0];
  const cerrar = () => {
    if (!ocupado.current && actual) setCola((prev) => prev.filter((a) => a.id !== actual.id));
  };

  const elegir = async (boton) => {
    if (!actual || ocupado.current) return;
    ocupado.current = true;
    setProcesando(true);
    const cuentaInicial = cuenta.current;
    try {
      await boton.onPress?.();
      setCola((prev) => prev.filter((a) => a.id !== actual.id));
    } catch {
      setCola((prev) => prev.filter((a) => a.id !== actual.id));
      if (cuenta.current === cuentaInicial) {
        mostrarAlerta('No se pudo completar', 'Inténtalo otra vez. Si el problema continúa, revisa tu conexión.', undefined, 'error');
      }
    } finally {
      ocupado.current = false;
      setProcesando(false);
    }
  };

  return (
    <AlertasContext.Provider value={{ mostrarAlerta }}>
      {children}
      <DialogoAlerta alerta={actual} procesando={procesando} onElegir={elegir} onCerrar={cerrar} />
    </AlertasContext.Provider>
  );
}

export function useAlertas() {
  const valor = useContext(AlertasContext);
  if (!valor) throw new Error('useAlertas requiere AlertasProvider');
  return valor;
}
