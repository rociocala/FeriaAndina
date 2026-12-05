import { Pool, type PoolClient, type QueryResultRow } from "pg";
import type { BaseDatos, ClienteBaseDatos } from "./tipos/base-datos.ts";

export interface BaseDatosPostgres {
  baseDatos: BaseDatos;
  cerrar(): Promise<void>;
}

function adaptarCliente(cliente: Pool | PoolClient): ClienteBaseDatos {
  return {
    async query(consulta, parametros) {
      const resultado = await cliente.query<QueryResultRow>(consulta, [...parametros]);
      return { rows: resultado.rows };
    },
    release() {
      if ("release" in cliente) {
        cliente.release();
      }
    },
  };
}

/** Conecta con PostgreSQL leyendo configuración solo del entorno del proceso. */
export function conectarPostgres(): BaseDatosPostgres {
  const pool = new Pool({
    host: process.env.PGHOST,
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
  });

  return {
    baseDatos: {
      async query(consulta, parametros) {
        const resultado = await pool.query<QueryResultRow>(consulta, [...parametros]);
        return { rows: resultado.rows };
      },
      async connect() {
        return adaptarCliente(await pool.connect());
      },
    },
    async cerrar() {
      await pool.end();
    },
  };
}
