import type { BaseDatos } from "./tipos/base-datos.ts";

const tablas = [
  `CREATE TABLE IF NOT EXISTS cooperativas (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    "cooperativaId" INTEGER NOT NULL REFERENCES cooperativas(id),
    nombre TEXT NOT NULL,
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL CHECK (stock >= 0)
  )`,
  `CREATE TABLE IF NOT EXISTS pedidos (
    id SERIAL PRIMARY KEY,
    "cooperativaId" INTEGER NOT NULL REFERENCES cooperativas(id),
    estado TEXT NOT NULL CHECK (estado IN ('pendiente', 'preparado', 'confirmado', 'cancelado'))
  )`,
  `CREATE TABLE IF NOT EXISTS items_pedido (
    id SERIAL PRIMARY KEY,
    "pedidoId" INTEGER NOT NULL REFERENCES pedidos(id),
    "productoId" INTEGER NOT NULL REFERENCES productos(id),
    cantidad INTEGER NOT NULL CHECK (cantidad > 0)
  )`,
];

const cooperativas = [
  { id: 1, nombre: "Quebrada" },
  { id: 2, nombre: "Puna" },
  { id: 3, nombre: "Valles" },
];

const productos = [
  { id: 1, cooperativaId: 1, nombre: "Miel de la Quebrada", precio: 2500, stock: 12 },
  { id: 2, cooperativaId: 1, nombre: "Quinoa real", precio: 1800, stock: 0 },
  { id: 3, cooperativaId: 1, nombre: "Dulce de cayote", precio: 3200, stock: 5 },
  { id: 4, cooperativaId: 2, nombre: "Sal de altura", precio: 900, stock: 18 },
  { id: 5, cooperativaId: 2, nombre: "Harina de maíz morado", precio: 1400, stock: 7 },
  { id: 6, cooperativaId: 3, nombre: "Nueces de los Valles", precio: 2100, stock: 9 },
];

/** Prepara el esquema mínimo y carga datos de ejemplo sin sobrescribir datos existentes. */
export async function inicializarBasePostgres(baseDatos: BaseDatos): Promise<void> {
  for (const declaracion of tablas) {
    await baseDatos.query(declaracion, []);
  }
  for (const cooperativa of cooperativas) {
    await baseDatos.query(
      "INSERT INTO cooperativas (id, nombre) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING",
      [cooperativa.id, cooperativa.nombre],
    );
  }
  for (const producto of productos) {
    await baseDatos.query(
      'INSERT INTO productos (id, "cooperativaId", nombre, precio, stock) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
      [producto.id, producto.cooperativaId, producto.nombre, producto.precio, producto.stock],
    );
  }
}
