# Facultades y carreras de UniAccess

El registro y **Mi perfil → Editar datos académicos** comparten el catálogo de `src/data/academicos.js`. Se mantienen las 20 opciones de facultad solicitadas y los 46 programas, con sus códigos, de las cuatro capturas recibidas. Varias opciones corresponden a escuelas o programas dentro de una facultad oficial; sus nombres en la app conservan la organización solicitada para UniAccess.

Los nombres abreviados de las maestrías de Ingeniería Industrial e Ingeniería Vial se muestran completos. Las variantes EPEL y EPEL 05 AÑOS siguen separadas y conservan sus códigos. No se incorporan otros programas de la web que no estén en las capturas.

## Relación utilizada

| Opción del selector | Códigos de carrera o programa |
| --- | --- |
| FACULTAD DE ARQUITECTURA | 11 Arquitectura; 141 Segunda Especialidad Profesional en Urbanismo Sostenible |
| FACULTAD DE PSICOLOGÍA | 41 Psicología; 92 Segunda Especialidad en Psicopedagogía |
| FACULTAD DE HUMANIDADES Y LENGUAS MODERNAS | 51 Traducción e Interpretación |
| FACULTAD DE INGENIERÍA MECATRÓNICA | 68 Ingeniería Mecatrónica |
| FACULTAD DE INGENIERÍA INFORMÁTICA | 66 Ingeniería Informática |
| FACULTAD DE INGENIERÍA INDUSTRIAL | 63 Ingeniería Industrial |
| FACULTAD DE INGENIERÍA ELECTRÓNICA | 62 Ingeniería Electrónica |
| FACULTAD DE INGENIERÍA CIVIL | 61 Ingeniería Civil |
| TURISMO, HOTELERÍA Y GASTRONOMÍA | 35 Turismo, Hotelería y Gastronomía |
| ADMINISTRACIÓN DE NEGOCIOS GLOBALES | 34 Administración de Negocios Globales |
| CONTABILIDAD Y FINANZAS | 33 Contabilidad y Finanzas |
| ADMINISTRACIÓN Y GERENCIA | 32 Administración y Gerencia |
| MARKETING GLOBAL Y ADMINISTRACIÓN COMERCIAL | 38 Marketing Global y Administración Comercial |
| ECONOMÍA | 31 Economía |
| FACULTAD DE DERECHO | 46 Derecho |
| MEDICINA HUMANA | 25 Medicina Humana |
| VETERINARIA | 27 Medicina Veterinaria |
| BIOLOGÍA | 21 Biología; 124 Segunda Especialidad en Microbiología y Parasitología en Salud |
| EPEL | 36, 136 Administración y Gerencia; 37, 137 Contabilidad y Finanzas; 152 Traducción e Interpretación |
| POSGRADO | 77, 76 Doctorados; 89, 144, 91, 123, 130, 146, 95, 81, 85, 87, 86, 129, 115, 88, 94, 80, 126 Maestrías |

El código **500 Programa de Estudios Básicos** está disponible en las 18 opciones de pregrado. Es una decisión de presentación para incluir el programa de las capturas sin asignarlo exclusivamente a una facultad: la URP lo describe como formación inicial integrada en los planes de distintas carreras. No se ofrece bajo EPEL ni Posgrado.

## Comportamiento y persistencia

- Carrera permanece deshabilitada hasta seleccionar una facultad. Al cambiarla se borra la carrera anterior y se cargan únicamente los programas compatibles.
- Ambos selectores permiten buscar sin distinguir mayúsculas ni tildes; Carrera también permite buscar por código. Los textos extensos se ajustan a varias líneas y la lista se desplaza dentro del selector.
- Los visitantes pueden dejar ambos campos vacíos usando **Quitar selección**. Para cuentas URP son obligatorios. Si un visitante completa estos datos, también debe elegir una combinación válida.
- El mismo esquema valida el registro, la edición y las llamadas del servicio, impidiendo guardar texto libre o asociaciones incompatibles.
- Supabase sigue guardando los nombres canónicos en los metadatos `facultad` y `carrera`, además del alias anterior `escuela`. No se necesita cambiar las tablas.
- Al abrir la edición se reconocen nombres anteriores, diferencias de tildes y carreras con código. Un antiguo valor genérico como Facultad de Ingeniería se convierte en la opción específica si se conoce la carrera. Una facultad válida con una carrera incompatible conserva la facultad y pide seleccionar de nuevo la carrera. Estos ajustes se persisten al guardar.

## Referencias URP consultadas el 4 de diciembre de 2026

- [Facultades y carreras de pregrado](https://www.urp.edu.pe/pregrado/): relación entre las facultades oficiales y sus escuelas.
- [Humanidades y Lenguas Modernas](https://www.urp.edu.pe/pregrado/facultad-de-humanidades-y-lenguas-modernas/): Traducción e Interpretación.
- [EPEL](https://www.urp.edu.pe/epel/): programas de estudios por experiencia laboral.
- [Escuela de Posgrado](https://www.urp.edu.pe/posgrado/): maestrías y doctorados.
- [Segundas especialidades](https://www.urp.edu.pe/segunda-especialidad/): Psicopedagogía organizada por Psicología, Microbiología y Parasitología por Ciencias Biológicas, y Urbanismo Sostenible por Arquitectura y Urbanismo.
- [Programa de Estudios Básicos](https://www.urp.edu.pe/pregrado/programa-de-estudios-basicos/): formación de los primeros ciclos y articulación con las distintas carreras.

Las pruebas `tests/academicos.test.cjs` comprueban la cobertura de los 46 códigos, los filtros por facultad, la separación de EPEL y Posgrado, el rechazo de combinaciones incorrectas y la compatibilidad de perfiles anteriores.

Verificación: 37 pruebas aprobadas y exportación de Expo para Android, iOS y web. En la interfaz web se comprobó Carrera deshabilitada sin facultad, búsqueda sin tildes, opciones de Biología, selección de carrera, limpieza al cambiar a Humanidades y búsqueda por código. La consola no registró errores ni advertencias durante esa revisión.
