import type { BaseDatos } from "../tipos/base-datos.ts";

export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  precio: string;
  stock: number;
}

export class CooperativaNoEncontradaError extends Error {
  constructor() {
    super("Cooperativa no encontrada");
    this.name = "CooperativaNoEncontradaError";
  }
}

export interface ProductosServicio {
  listarPorCooperativa(cooperativaId: number, pagina: number): Promise<Producto[]>;
}

export const PRODUCTOS_POR_PAGINA = 20;

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function normalizarProducto(fila: unknown): Producto {
  if (!esRegistro(fila)) {
    throw new Error("Formato de producto inválido en la base de datos");
  }

  const { id, cooperativaId, nombre, precio, stock } = fila;
  const idValido = typeof id === "string" || typeof id === "number";
  const cooperativaIdValido = typeof cooperativaId === "string" || typeof cooperativaId === "number";
  const precioValido = typeof precio === "string" || typeof precio === "number";

  if (
    !idValido ||
    !cooperativaIdValido ||
    typeof nombre !== "string" ||
    !precioValido ||
    typeof stock !== "number"
  ) {
    throw new Error("Formato de producto inválido en la base de datos");
  }

  const partesPrecio = String(precio).split(".");
  const precioNormalizado = `${partesPrecio[0]}.${(partesPrecio[1] ?? "").padEnd(2, "0").slice(0, 2)}`;

  return {
    id: String(id),
    cooperativaId: String(cooperativaId),
    nombre,
    precio: precioNormalizado,
    stock,
  };
}

export function crearProductosServicio(baseDatos: BaseDatos): ProductosServicio {
  return {
    async listarPorCooperativa(cooperativaId, pagina) {
      const resultadoCooperativa = await baseDatos.query(
        "SELECT id FROM cooperativas WHERE id = $1",
        [cooperativaId],
      );

      if (resultadoCooperativa.rows.length === 0) {
        throw new CooperativaNoEncontradaError();
      }

      const resultadoProductos = await baseDatos.query(
        'SELECT id, "cooperativaId", nombre, precio, stock FROM productos WHERE "cooperativaId" = $1 ORDER BY id LIMIT $2 OFFSET $3',
        [cooperativaId, PRODUCTOS_POR_PAGINA, (pagina - 1) * PRODUCTOS_POR_PAGINA],
      );

      return resultadoProductos.rows.map(normalizarProducto);
    },
  };
}
