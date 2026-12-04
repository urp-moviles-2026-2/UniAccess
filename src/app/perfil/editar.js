import React, { useEffect } from 'react';
import { Redirect, router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSesion } from '../../context/SesionContext';
import { useAlertas } from '../../context/AlertasContext';
import { crearPerfilSchema } from '../../schemas/perfilSchema';
import { mensajeDeAuth } from '../../services/auth';
import FormScreen from '../../components/FormScreen';
import DatosAcademicosFields from '../../components/DatosAcademicosFields';
import { normalizarDatosAcademicos } from '../../data/academicos';
import EncabezadoPantalla from '../../components/EncabezadoPantalla';
import BotonPrincipal from '../../components/BotonPrincipal';
import Aviso from '../../components/Aviso';

export default function EditarPerfil() {
  const { usuario, cargando, actualizarPerfil } = useSesion();
  const { mostrarAlerta } = useAlertas();
  const { control, handleSubmit, reset, trigger, setError, setValue, clearErrors, formState: { isSubmitting, errors } } = useForm({
    resolver: zodResolver(crearPerfilSchema(usuario?.correo)),
    defaultValues: { facultad: '', carrera: '' }, mode: 'onBlur',
  });
  useEffect(() => { reset(normalizarDatosAcademicos({ facultad: usuario?.facultad, carrera: usuario?.carrera })); },
    [usuario?.id, usuario?.facultad, usuario?.carrera, reset]);
  if (cargando) return null;
  if (!usuario) return <Redirect href="/login" />;

  const guardar = handleSubmit(async (datos) => {
    try {
      await actualizarPerfil(datos);
      router.back();
      mostrarAlerta('Perfil actualizado', 'Guardamos tu facultad y carrera.', undefined, 'exito');
    } catch (error) { setError('root', { message: mensajeDeAuth(error) }); }
  });
  return (
    <FormScreen>
      <EncabezadoPantalla titulo="Datos académicos" subtitulo="Actualiza tu facultad y carrera"
        mostrarVolver onVolver={() => router.back()} />
      {Boolean(errors.root) && <Aviso tono="error" texto={errors.root.message} />}
      <DatosAcademicosFields control={control} setValue={setValue} clearErrors={clearErrors} trigger={trigger} />
      <BotonPrincipal texto={isSubmitting ? 'Guardando...' : 'Guardar cambios'} icono="save-outline"
        cargando={isSubmitting} deshabilitado={isSubmitting} onPress={guardar} />
    </FormScreen>
  );
}
