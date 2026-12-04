import React from 'react';
import { useController } from 'react-hook-form';
import CampoSeleccion from './CampoSeleccion';
import { FACULTADES, obtenerCarrerasPorFacultad } from '../data/academicos';

const opcionesFacultad = FACULTADES.map((item) => ({ valor: item.nombre, etiqueta: item.nombre }));

export default function DatosAcademicosFields({ control, setValue, clearErrors, trigger, facultadRef }) {
  const { field: facultad, fieldState: estadoFacultad, formState: { isSubmitting } } = useController({ control, name: 'facultad' });
  const { field: carrera, fieldState: estadoCarrera } = useController({ control, name: 'carrera' });
  const carreras = obtenerCarrerasPorFacultad(facultad.value);
  return (
    <>
      <CampoSeleccion etiqueta="Facultad" valor={facultad.value} opciones={opcionesFacultad}
        ref={(input) => { facultad.ref(input); if (facultadRef) facultadRef.current = input; }}
        placeholder="Selecciona tu facultad" ayuda="Si no perteneces a la URP, estos datos son opcionales."
        error={estadoFacultad.error?.message} deshabilitado={isSubmitting} onBlur={facultad.onBlur}
        onChange={(valor) => {
          if (valor !== facultad.value) {
            setValue('carrera', '', { shouldDirty: true });
            clearErrors('carrera');
          }
          facultad.onChange(valor);
          if (estadoFacultad.error) void trigger('facultad');
        }} />
      <CampoSeleccion etiqueta="Carrera" valor={carrera.value} ref={carrera.ref}
        opciones={carreras.map((item) => ({ valor: item.nombre, etiqueta: `${item.codigo} - ${item.nombre}` }))}
        placeholder={facultad.value ? 'Selecciona tu carrera o programa' : 'Primero selecciona tu facultad'}
        ayuda={carreras.some((item) => item.codigo === '500') ? 'Estudios Básicos es compartido por las carreras de pregrado.' : undefined}
        deshabilitado={isSubmitting || !carreras.length} error={estadoCarrera.error?.message} onBlur={carrera.onBlur}
        onChange={(valor) => { carrera.onChange(valor); if (estadoCarrera.error) void trigger('carrera'); }} />
    </>
  );
}
