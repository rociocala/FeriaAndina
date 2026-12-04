import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Producto } from "./producto";

export type EstadoCatalogo = "inicial" | "cargando" | "listo" | "error";

interface CatalogoState {
  productos: Producto[];
  estado: EstadoCatalogo;
  error: string | null;
}

interface CargarProductosArgs {
  cooperativaId: number;
}

const estadoInicial: CatalogoState = {
  productos: [],
  estado: "inicial",
  error: null,
};

function obtenerMensajeError(datos: unknown): string | null {
  if (typeof datos !== "object" || datos === null || !("error" in datos)) {
    return null;
  }

  return typeof datos.error === "string" ? datos.error : null;
}

export const cargarProductos = createAsyncThunk<
  Producto[],
  CargarProductosArgs,
  { rejectValue: string }
>("catalogo/cargarProductos", async ({ cooperativaId }, { rejectWithValue }) => {
  try {
    const respuesta = await fetch(
      `/productos?cooperativaId=${encodeURIComponent(String(cooperativaId))}`,
    );
    const datos: unknown = await respuesta.json();

    if (!respuesta.ok) {
      return rejectWithValue(obtenerMensajeError(datos) ?? "No se pudieron cargar los productos");
    }

    return datos as Producto[];
  } catch {
    return rejectWithValue("No se pudieron cargar los productos");
  }
});

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarProductos.pending, (state) => {
        state.estado = "cargando";
        state.error = null;
      })
      .addCase(cargarProductos.fulfilled, (state, action) => {
        state.estado = "listo";
        state.productos = action.payload;
        state.error = null;
      })
      .addCase(cargarProductos.rejected, (state, action) => {
        state.estado = "error";
        state.error = action.payload ?? "No se pudieron cargar los productos";
      });
  },
});

export default catalogoSlice.reducer;

