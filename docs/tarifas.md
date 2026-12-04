# Tarifas de reservas

Regla solicitada para UniAccess: el correo de la cuenta autenticada determina la tarifa del solicitante.

| Correo de la sesión | Tarifa |
| --- | --- |
| Dominio exacto `urp.edu.pe` | Gratis, S/ 0 por cualquier cantidad válida de horas |
| Cualquier otro dominio | Tarifa por hora del ambiente × horas reservadas |

La comparación no distingue mayúsculas y recorta espacios. No se aceptan como URP subdominios ni direcciones como `alumno@urp.edu.pe.ejemplo.com`. El correo se toma de `SesionContext`, no de los campos ni parámetros del formulario de reserva.

La función común está en `src/utils/tarifas.js`. La misma regla se usa en Inicio, Explorar, detalle del ambiente, resumen de horarios, confirmación, tarjetas de reservas y comprobantes QR. Los importes base de `src/data/ambientes.js` siguen siendo las tarifas para visitantes.

Las reservas nuevas guardan `tipoTarifa` (`urp` o `externo`), `tarifaPorHora` aplicada y `monto` calculado en la acción Redux. No se persiste el correo en la reserva. Una reserva ya clasificada conserva la tarifa que se aplicó al crearla; los comprobantes antiguos sin clasificación se muestran según la cuenta que los tiene guardados. No se borra el historial ni se simulan cobros o devoluciones.

La persistencia de reservas sigue siendo local, como en los laboratorios previos. Esta regla no constituye un sistema de cobro del servidor ni incorpora una pasarela de pago.

## Verificación

Las pruebas cubren dominio exacto, mayúsculas, correos inválidos y dominios parecidos, gratuidad en todos los ambientes, totales de visitantes, importes guardados en Redux y compatibilidad de comprobantes anteriores. En teléfono, comprobar con una cuenta URP y otra externa: listas → elegir horario → confirmar → abrir comprobante.
