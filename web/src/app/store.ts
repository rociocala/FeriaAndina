import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "../catalogo/catalogoSlice";
import carritoReducer from "../carrito/carritoSlice";

export const store = configureStore({
  reducer: {
    catalogo: catalogoReducer,
    carrito: carritoReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
