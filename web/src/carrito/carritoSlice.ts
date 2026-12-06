import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Producto } from "../catalogo/producto";

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

interface CarritoState {
  items: ItemCarrito[];
}

const estadoInicial: CarritoState = { items: [] };

const carritoSlice = createSlice({
  name: "carrito",
  initialState: estadoInicial,
  reducers: {
    agregarProducto(state, action: PayloadAction<Producto>) {
      const producto = action.payload;
      const existente = state.items.find((item) => item.producto.id === producto.id);
      if (existente) {
        if (existente.cantidad < producto.stock) {
          existente.cantidad += 1;
        }
      } else if (producto.stock > 0) {
        state.items.push({ producto, cantidad: 1 });
      }
    },
    quitarProducto(state, action: PayloadAction<string>) {
      const existente = state.items.find((item) => item.producto.id === action.payload);
      if (existente && existente.cantidad > 1) {
        existente.cantidad -= 1;
      } else {
        state.items = state.items.filter((item) => item.producto.id !== action.payload);
      }
    },
    vaciarCarrito(state) {
      state.items = [];
    },
  },
});

export const { agregarProducto, quitarProducto, vaciarCarrito } = carritoSlice.actions;
export default carritoSlice.reducer;
