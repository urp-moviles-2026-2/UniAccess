import React, { useRef } from 'react';
import { Redirect, router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSesion } from '../../context/SesionContext';
import { useAlertas } from '../../context/AlertasContext';
import { reporteSchema, CATEGORIAS_REPORTE } from '../../schemas/reporteSchema';
import { crearReporte } from '../../services/reportes';
import FormScreen from '../../components/FormScreen';
import FormField from '../../components/FormField';
import ChipSelectField from '../../components/ChipSelectField';
import EncabezadoPantalla from '../../components/EncabezadoPantalla';
import BotonPrincipal from '../../components/BotonPrincipal';
import Aviso from '../../components/Aviso';

export default function NuevoReporte() {
  const { usuario, cargando } = useSesion();
  const { mostrarAlerta } = useAlertas();
  const descripcionRef = useRef(null);
  const ocupado = useRef(false);
  const { control, handleSubmit, trigger, setError, formState: { isSubmitting, errors } } = useForm({
    resolver: zodResolver(reporteSchema), defaultValues: { titulo: '', descripcion: '', categoria: 'infraestructura' }, mode: 'onBlur',
  });
  if (cargando) return null;
  if (!usuario) return <Redirect href="/login" />;
  const enviar = handleSubmit(async (datos) => {
    if (ocupado.current) return;
    ocupado.current = true;
    try {
      await crearReporte(datos);
      router.replace('/reportes?tipo=incidencia');
      mostrarAlerta('Incidencia registrada', 'Puedes consultar tu reporte desde Mi perfil.', undefined, 'exito');
    } catch { setError('root', { message: 'No pudimos guardar el reporte. Revisa tu conexión e inténtalo otra vez.' }); }
    finally { ocupado.current = false; }
  });
  return (
    <FormScreen>
      <EncabezadoPantalla titulo="Nueva incidencia" subtitulo="Cuéntanos qué ocurrió en el CESPAR"
        mostrarVolver onVolver={() => router.back()} />
      {Boolean(errors.root) && <Aviso tono="error" texto={errors.root.message} />}
      <FormField control={control} trigger={trigger} name="titulo" label="Título"
        placeholder="Ej. Red deteriorada en cancha" maxLength={120} returnKeyType="next"
        onSubmitEditing={() => descripcionRef.current?.focus()} />
      <ChipSelectField control={control} trigger={trigger} name="categoria" label="Categoría" opciones={CATEGORIAS_REPORTE} />
      <FormField ref={descripcionRef} control={control} trigger={trigger} name="descripcion" label="Descripción"
        placeholder="Describe la situación" multiline maxLength={1000} />
      <BotonPrincipal texto={isSubmitting ? 'Guardando...' : 'Enviar reporte'} icono="send-outline"
        cargando={isSubmitting} deshabilitado={isSubmitting} onPress={enviar} />
    </FormScreen>
  );
}
