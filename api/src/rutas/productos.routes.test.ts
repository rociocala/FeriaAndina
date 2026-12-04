import type { BaseDatos } from "../tipos/base-datos";
import { describe, expect, it } from "vitest";
import request from "supertest";
import { crearApp } from "../app";

function crearBaseDatosDePrueba(opciones?: { cooperativaExiste?: boolean; error?: Error }): BaseDatos {
  return {
    async query(consulta, parametros) {
      if (opciones?.error) {
        throw opciones.error;
      }

      if (parametros[0] !== 7) {
        throw new Error("Se esperaba el ID parametrizado de la cooperativa");
      }

      if (consulta.includes("FROM cooperativas")) {
        return {
          rows: opciones?.cooperativaExiste === false ? [] : [{ id: "7" }],
        };
      }

      return {
        rows: [{ id: "15", cooperativaId: "7", nombre: "Miel", precio: "1250.00", stock: 8 }],
      };
    },
  };
}

describe("GET /productos", () => {
  it("devuelve los productos de la cooperativa", async () => {
    const respuesta = await request(crearApp(crearBaseDatosDePrueba()))
      .get("/productos")
      .query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      { id: "15", cooperativaId: "7", nombre: "Miel", precio: "1250.00", stock: 8 },
    ]);
  });

  it("devuelve 400 cuando cooperativaId es inválido", async () => {
    const respuesta = await request(crearApp(crearBaseDatosDePrueba()))
      .get("/productos")
      .query({ cooperativaId: "abc" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "cooperativaId debe ser un entero positivo" });
  });

  it("devuelve 404 cuando la cooperativa no existe", async () => {
    const respuesta = await request(
      crearApp(crearBaseDatosDePrueba({ cooperativaExiste: false })),
    )
      .get("/productos")
      .query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: "Cooperativa no encontrada" });
  });

  it("no expone errores internos de PostgreSQL", async () => {
    const respuesta = await request(
      crearApp(crearBaseDatosDePrueba({ error: new Error("detalle interno de PostgreSQL") })),
    )
      .get("/productos")
      .query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(500);
    expect(respuesta.body).toEqual({ error: "Error interno del servidor" });
  });
});
