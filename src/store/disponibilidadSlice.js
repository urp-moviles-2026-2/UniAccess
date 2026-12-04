import { createSlice } from '@reduxjs/toolkit';
const slice = createSlice({ name: 'disponibilidad', initialState: { bloques: [] }, reducers: {
  actualizarBloques(state, action) { state.bloques = action.payload; },
} });
export const { actualizarBloques } = slice.actions;
export const selectBloquesOcupados = (state) => state.disponibilidad.bloques;
export default slice.reducer;
