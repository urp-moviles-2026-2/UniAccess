// src/store/index.js
// Configuración centralizada del Store de Redux Toolkit
import { configureStore } from '@reduxjs/toolkit';
import reservasReducer from './reservasSlice';
import disponibilidadReducer from './disponibilidadSlice';

export const store = configureStore({
  reducer: {
    reservas: reservasReducer,
    disponibilidad: disponibilidadReducer,
  },
});

export default store;

