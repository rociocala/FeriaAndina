import type { BaseDatos } from "../tipos/base-datos.ts";
import { afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import { crearApp } from "../app.ts";
import { crearBaseDatosDemo, type BaseDatosDemo } from "../demoDb.ts";

let baseDatosDemo: BaseDatosDemo | undefined;

afterEach(async () => {
  await baseDatosDemo?.cerrar();
  baseDatosDemo = undefined;
});

function crearClienteApi() {
  baseDatosDemo = crearBaseDatosDemo();
  return request(crearApp(baseDatosDemo.baseDatos));
}

describe("GET /productos", () => {
  it("devuelve los productos reales de la cooperativa de prueba", async () => {
    const respuesta = await crearClienteApi().get("/productos").query({ cooperativaId: 1 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      { id: "1", cooperativaId: "1", nombre: "Miel de la Quebrada", precio: "2500.00", stock: 12 },
      { id: "2", cooperativaId: "1", nombre: "Quinoa real", precio: "1800.00", stock: 0 },
      { id: "3", cooperativaId: "1", nombre: "Dulce de cayote", precio: "3200.00", stock: 5 },
    ]);
  });

  it("devuelve 400 cuando cooperativaId es inválido", async () => {
    const respuesta = await crearClienteApi().get("/productos").query({ cooperativaId: "abc" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "cooperativaId debe ser un entero positivo" });
  });

  it("devuelve 404 cuando la cooperativa no existe", async () => {
    const respuesta = await crearClienteApi().get("/productos").query({ cooperativaId: 77 });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: "Cooperativa no encontrada" });
  });

  it("no expone errores internos de PostgreSQL", async () => {
    const baseDatos: BaseDatos = {
      async query() {
        throw new Error("detalle interno de PostgreSQL");
      },
    };
    const respuesta = await request(crearApp(baseDatos)).get("/productos").query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(500);
    expect(respuesta.body).toEqual({ error: "Error interno del servidor" });
  });
});
