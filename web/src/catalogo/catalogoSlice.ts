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
  pagina: number;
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

function esProducto(valor: unknown): valor is Producto {
  if (typeof valor !== "object" || valor === null) {
    return false;
  }
  return (
    "id" in valor && typeof valor.id === "string" &&
    "cooperativaId" in valor && typeof valor.cooperativaId === "string" &&
    "nombre" in valor && typeof valor.nombre === "string" &&
    "precio" in valor && typeof valor.precio === "string" &&
    "stock" in valor && typeof valor.stock === "number" && Number.isInteger(valor.stock) && valor.stock >= 0
  );
}

export const cargarProductos = createAsyncThunk<
  Producto[],
  CargarProductosArgs,
  { rejectValue: string }
>("catalogo/cargarProductos", async ({ cooperativaId, pagina }, { rejectWithValue }) => {
  try {
    const respuesta = await fetch(
      `/productos?cooperativaId=${encodeURIComponent(String(cooperativaId))}&pagina=${encodeURIComponent(String(pagina))}`,
      { credentials: "same-origin" },
    );
    const datos: unknown = await respuesta.json();

    if (!respuesta.ok) {
      return rejectWithValue(obtenerMensajeError(datos) ?? "No se pudieron cargar los productos");
    }

    if (!Array.isArray(datos) || !datos.every(esProducto)) {
      return rejectWithValue("La API devolvió una lista de productos inválida");
    }

    return datos;
  } catch {
    return rejectWithValue("No se pudieron cargar los productos");
  }
});

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {
    limpiarCatalogo() {
      return estadoInicial;
    },
  },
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

export const { limpiarCatalogo } = catalogoSlice.actions;
export default catalogoSlice.reducer;

