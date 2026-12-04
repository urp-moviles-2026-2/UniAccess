import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, fontWeight, radius, spacing } from '../theme';
import { etiquetaEstado } from '../services/admin';

export default function TarjetaActividad({ item, resumida = false }) {
  const incidencia = item.tipoRegistro === 'incidencia';
  return (
    <View style={styles.tarjeta}>
      <View style={styles.cabecera}>
        <View style={styles.tipo}>
          <Ionicons name={incidencia ? 'construct-outline' : 'chatbubble-ellipses-outline'} size={14} color={colors.primaryDark} />
          <Text style={styles.textoTipo}>{incidencia ? 'Incidencia' : 'Feedback'}</Text>
        </View>
        <Text style={styles.fecha}>{new Date(item.creadoEn).toLocaleDateString('es-PE')}</Text>
      </View>
      <Text style={styles.titulo}>{item.titulo}</Text>
      {Boolean(item.categoria) && <Text style={styles.categoria}>{item.categoria}</Text>}
      <Text numberOfLines={resumida ? 2 : undefined} style={styles.mensaje}>{item.descripcion || 'Sin descripción adicional.'}</Text>
      {Boolean(item.calificacion) && <Text style={styles.calificacion}>Calificación: {item.calificacion}/5</Text>}
      {!!item.estado && <Text style={styles.calificacion}>Estado: {etiquetaEstado(item.estado)}</Text>}
      {!!item.respuesta && <View style={styles.respuesta}>
        <Text style={styles.textoTipo}>Respuesta de administración</Text>
        <Text style={styles.mensaje}>{item.respuesta}</Text>
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  respuesta: { backgroundColor: colors.primaryLight, padding: spacing.md, borderRadius: radius.md, marginTop: spacing.md },
  tarjeta: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm },
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  tipo: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xs, paddingHorizontal: spacing.sm, backgroundColor: colors.primaryLight, borderRadius: radius.full },
  textoTipo: { color: colors.primaryDark, fontSize: fontSize.xs, fontWeight: fontWeight.semibold },
  fecha: { color: colors.textSecondary, fontSize: fontSize.xs },
  titulo: { color: colors.text, fontSize: fontSize.md, fontWeight: fontWeight.bold },
  categoria: { color: colors.textSecondary, textTransform: 'capitalize', fontSize: fontSize.xs, marginTop: spacing.xs },
  mensaje: { color: colors.textSecondary, fontSize: fontSize.sm, lineHeight: 21, marginTop: spacing.sm },
  calificacion: { color: colors.primaryDark, fontSize: fontSize.xs, marginTop: spacing.sm },
});
