import type { BaseDatos, ClienteBaseDatos } from "../tipos/base-datos.ts";

export interface ItemNuevoPedido {
  productoId: number;
  cantidad: number;
}

export interface NuevoPedido {
  cooperativaId: number;
  items: ItemNuevoPedido[];
}

export interface PedidoCreado {
  id: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  estado: "pendiente" | "preparado" | "confirmado" | "cancelado";
  items: ItemNuevoPedido[];
}

export interface ItemPedidoListado extends ItemNuevoPedido {
  nombre: string;
  precio: string;
}

export interface PedidoListado {
  id: number;
  cooperativaId: number;
  estado: Pedido["estado"];
  items: ItemPedidoListado[];
}

export class CooperativaPedidoNoEncontradaError extends Error {}
export class ProductoPedidoNoEncontradoError extends Error {}
export class ProductoDeOtraCooperativaError extends Error {}
export class StockInsuficienteError extends Error {}
export class PedidoNoEncontradoError extends Error {}

function sumarCantidadesPorProducto(items: ItemNuevoPedido[]): Map<number, number> {
  const cantidades = new Map<number, number>();
  for (const item of items) {
    cantidades.set(item.productoId, (cantidades.get(item.productoId) ?? 0) + item.cantidad);
  }
  return cantidades;
}

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function convertirEntero(valor: unknown): number {
  const numero = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isSafeInteger(numero)) {
    throw new Error("Respuesta inválida de la base de datos");
  }
  return numero;
}

function convertirEstado(valor: unknown): Pedido["estado"] {
  if (valor === "pendiente" || valor === "preparado" || valor === "confirmado" || valor === "cancelado") {
    return valor;
  }
  throw new Error("Respuesta inválida de la base de datos");
}

function convertirPrecio(valor: unknown): string {
  const precio = typeof valor === "string" || typeof valor === "number" ? String(valor) : "";
  if (!Number.isFinite(Number(precio)) || Number(precio) < 0) {
    throw new Error("Respuesta inválida de la base de datos");
  }
  return Number(precio).toFixed(2);
}

async function enTransaccion<T>(baseDatos: BaseDatos, operacion: (conexion: BaseDatos | ClienteBaseDatos) => Promise<T>): Promise<T> {
  if (!baseDatos.connect) {
    return operacion(baseDatos);
  }

  const conexion = await baseDatos.connect();
  try {
    await conexion.query("BEGIN", []);
    const resultado = await operacion(conexion);
    await conexion.query("COMMIT", []);
    return resultado;
  } catch (error: unknown) {
    try {
      await conexion.query("ROLLBACK", []);
    } catch {
      // Conserva el error original de la operación.
    }
    throw error;
  } finally {
    conexion.release();
  }
}

export function crearPedidosServicio(baseDatos: BaseDatos) {
  return {
    async crear(entrada: NuevoPedido): Promise<PedidoCreado> {
      return enTransaccion(baseDatos, async (conexion) => {
        const cooperativa = await conexion.query(
          "SELECT id FROM cooperativas WHERE id = $1",
          [entrada.cooperativaId],
        );
        if (cooperativa.rows.length === 0) {
          throw new CooperativaPedidoNoEncontradaError();
        }

        const cantidades = sumarCantidadesPorProducto(entrada.items);
        const stocks = new Map<number, number>();

        for (const productoId of cantidades.keys()) {
          const producto = await conexion.query(
            'SELECT id, "cooperativaId", stock FROM productos WHERE id = $1',
            [productoId],
          );
          if (producto.rows.length === 0) {
            throw new ProductoPedidoNoEncontradoError();
          }
          const fila = producto.rows[0];
          if (!esRegistro(fila) || convertirEntero(fila.cooperativaId) !== entrada.cooperativaId) {
            throw new ProductoDeOtraCooperativaError();
          }
          stocks.set(productoId, convertirEntero(fila.stock));
        }

        for (const [productoId, cantidad] of cantidades) {
          const stock = stocks.get(productoId);
          if (stock === undefined) {
            throw new ProductoPedidoNoEncontradoError();
          }
          if (stock < cantidad) {
            throw new StockInsuficienteError();
          }
          const actualizacion = await conexion.query(
            "UPDATE productos SET stock = CAST(stock AS INTEGER) - CAST($1 AS INTEGER) WHERE id = $2 AND stock >= CAST($1 AS INTEGER) RETURNING id",
            [cantidad, productoId],
          );
          if (actualizacion.rows.length === 0) {
            throw new StockInsuficienteError();
          }
        }

        const resultadoPedido = await conexion.query(
          'INSERT INTO pedidos ("cooperativaId", estado) VALUES ($1, $2) RETURNING id',
          [entrada.cooperativaId, "pendiente"],
        );
        const filaPedido = resultadoPedido.rows[0];
        if (!esRegistro(filaPedido)) {
          throw new Error("No se pudo crear el pedido");
        }
        const pedidoId = convertirEntero(filaPedido.id);

        for (const item of entrada.items) {
          await conexion.query(
            'INSERT INTO items_pedido ("pedidoId", "productoId", cantidad) VALUES ($1, $2, $3)',
            [pedidoId, item.productoId, item.cantidad],
          );
        }

        return { id: pedidoId };
      });
    },

    async listar(cooperativaId: number): Promise<PedidoListado[]> {
      const resultado = await baseDatos.query(
        'SELECT p.id AS "pedidoId", p."cooperativaId", p.estado, i."productoId", i.cantidad, pr.nombre, pr.precio FROM pedidos p INNER JOIN items_pedido i ON i."pedidoId" = p.id INNER JOIN productos pr ON pr.id = i."productoId" WHERE p."cooperativaId" = $1 ORDER BY p.id DESC, i.id ASC',
        [cooperativaId],
      );
      const pedidos = new Map<number, PedidoListado>();

      for (const fila of resultado.rows) {
        if (!esRegistro(fila) || typeof fila.nombre !== "string") {
          throw new Error("Respuesta inválida de la base de datos");
        }
        const id = convertirEntero(fila.pedidoId);
        let pedido = pedidos.get(id);
        if (!pedido) {
          pedido = {
            id,
            cooperativaId: convertirEntero(fila.cooperativaId),
            estado: convertirEstado(fila.estado),
            items: [],
          };
          pedidos.set(id, pedido);
        }
        pedido.items.push({
          productoId: convertirEntero(fila.productoId),
          cantidad: convertirEntero(fila.cantidad),
          nombre: fila.nombre,
          precio: convertirPrecio(fila.precio),
        });
      }

      return [...pedidos.values()];
    },

    async obtener(id: number, cooperativaId: number): Promise<Pedido> {
      const resultado = await baseDatos.query(
        'SELECT id, "cooperativaId", estado FROM pedidos WHERE id = $1 AND "cooperativaId" = $2',
        [id, cooperativaId],
      );
      const fila = resultado.rows[0];
      if (!esRegistro(fila)) {
        throw new PedidoNoEncontradoError();
      }
      const resultadoItems = await baseDatos.query(
        'SELECT "productoId", cantidad FROM items_pedido WHERE "pedidoId" = $1 ORDER BY id',
        [id],
      );
      return {
        id: convertirEntero(fila.id),
        cooperativaId: convertirEntero(fila.cooperativaId),
        estado: convertirEstado(fila.estado),
        items: resultadoItems.rows.map((item) => {
          if (!esRegistro(item)) {
            throw new Error("Respuesta inválida de la base de datos");
          }
          return {
            productoId: convertirEntero(item.productoId),
            cantidad: convertirEntero(item.cantidad),
          };
        }),
      };
    },

    async preparar(id: number, cooperativaId: number): Promise<Pedido> {
      const resultado = await baseDatos.query(
        'UPDATE pedidos SET estado = $1 WHERE id = $2 AND "cooperativaId" = $3 RETURNING id',
        ["preparado", id, cooperativaId],
      );
      if (resultado.rows.length === 0) {
        throw new PedidoNoEncontradoError();
      }
      return this.obtener(id, cooperativaId);
    },
  };
}
