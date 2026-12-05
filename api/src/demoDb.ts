import { newDb } from "pg-mem";
import type { BaseDatos, ClienteBaseDatos, ResultadoConsulta } from "./tipos/base-datos.ts";

export interface BaseDatosDemo {
  baseDatos: BaseDatos;
  cerrar(): Promise<void>;
}

export const cooperativasDemo = [
  { id: 1, nombre: "Quebrada" },
  { id: 2, nombre: "Puna" },
  { id: 3, nombre: "Valles" },
] as const;

/** Crea el esquema y datos de demostración usando PostgreSQL en memoria. */
export function crearBaseDatosDemo(): BaseDatosDemo {
  const memoria = newDb();
  memoria.public.none(`
    CREATE TABLE cooperativas (
      id INTEGER PRIMARY KEY,
      nombre TEXT NOT NULL
    );
    CREATE TABLE productos (
      id INTEGER PRIMARY KEY,
      "cooperativaId" INTEGER NOT NULL REFERENCES cooperativas(id),
      nombre TEXT NOT NULL,
      precio NUMERIC(10, 2) NOT NULL,
      stock INTEGER NOT NULL CHECK (stock >= 0)
    );
    CREATE TABLE pedidos (
      id SERIAL PRIMARY KEY,
      "cooperativaId" INTEGER NOT NULL REFERENCES cooperativas(id),
      estado TEXT NOT NULL CHECK (estado IN ('pendiente', 'preparado', 'confirmado', 'cancelado'))
    );
    CREATE TABLE items_pedido (
      id SERIAL PRIMARY KEY,
      "pedidoId" INTEGER NOT NULL REFERENCES pedidos(id),
      "productoId" INTEGER NOT NULL REFERENCES productos(id),
      cantidad INTEGER NOT NULL CHECK (cantidad > 0)
    );
    INSERT INTO cooperativas (id, nombre) VALUES
      (1, 'Quebrada'), (2, 'Puna'), (3, 'Valles');
    INSERT INTO productos (id, "cooperativaId", nombre, precio, stock) VALUES
      (1, 1, 'Miel de la Quebrada', 2500.00, 12),
      (2, 1, 'Quinoa real', 1800.00, 0),
      (3, 1, 'Dulce de cayote', 3200.00, 5),
      (4, 2, 'Sal de altura', 900.00, 18),
      (5, 2, 'Harina de maíz morado', 1400.00, 7),
      (6, 3, 'Nueces de los Valles', 2100.00, 9);
  `);

  const { Pool } = memoria.adapters.createPg();
  const pool = new Pool();

  function adaptarConsulta(cliente: { query(consulta: string, parametros: unknown[]): Promise<{ rows: unknown[] }> }): ClienteBaseDatos {
    return {
      async query(consulta, parametros): Promise<ResultadoConsulta> {
        const resultado = await cliente.query(consulta, [...parametros]);
        return { rows: resultado.rows };
      },
      release() {
        if ("release" in cliente && typeof cliente.release === "function") {
          cliente.release();
        }
      },
    };
  }

  const baseDatos: BaseDatos = {
    async query(consulta, parametros) {
      const resultado = await pool.query(consulta, [...parametros]);
      return { rows: resultado.rows };
    },
    async connect() {
      return adaptarConsulta(await pool.connect());
    },
  };

  return {
    baseDatos,
    async cerrar() {
      await pool.end();
    },
  };
}
