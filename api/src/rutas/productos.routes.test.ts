import type { BaseDatos } from "../tipos/base-datos";
import { describe, expect, it } from "vitest";
import request from "supertest";
import { crearApp } from "../app";

interface ConsultaRegistrada {
  consulta: string;
  parametros: readonly unknown[];
}

interface OpcionesBaseDatos {
  cooperativaExiste?: boolean;
  error?: Error;
}

function crearBaseDatosDePrueba(opciones: OpcionesBaseDatos = {}) {
  const consultas: ConsultaRegistrada[] = [];
  const baseDatos: BaseDatos = {
    async query(consulta, parametros) {
      consultas.push({ consulta, parametros: [...parametros] });
      if (opciones.error) {
        throw opciones.error;
      }
      if (parametros[0] !== 7) {
        throw new Error("Se esperaba el ID parametrizado de la cooperativa");
      }
      if (consulta.includes("FROM cooperativas")) {
        return { rows: opciones.cooperativaExiste === false ? [] : [{ id: "7" }] };
      }
      return {
        rows: [{ id: "15", cooperativaId: "7", nombre: "Miel", precio: "1250.00", stock: 8 }],
      };
    },
  };
  return { baseDatos, consultas };
}

describe("GET /productos", () => {
  it("devuelve los productos de la cooperativa con la primera página por defecto", async () => {
    const prueba = crearBaseDatosDePrueba();
    const respuesta = await request(crearApp(prueba.baseDatos))
      .get("/productos")
      .query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      { id: "15", cooperativaId: "7", nombre: "Miel", precio: "1250.00", stock: 8 },
    ]);
    expect(prueba.consultas[1].parametros).toEqual([7, 20, 0]);
  });

  it("usa el límite de 20 y el offset de la página solicitada", async () => {
    const prueba = crearBaseDatosDePrueba();
    const respuesta = await request(crearApp(prueba.baseDatos))
      .get("/productos")
      .query({ cooperativaId: 7, pagina: 2 });

    expect(respuesta.status).toBe(200);
    expect(prueba.consultas[1].consulta).toContain("LIMIT $2 OFFSET $3");
    expect(prueba.consultas[1].parametros).toEqual([7, 20, 20]);
  });

  it("devuelve 400 si cooperativaId no es un entero positivo", async () => {
    const respuesta = await request(crearApp(crearBaseDatosDePrueba().baseDatos))
      .get("/productos")
      .query({ cooperativaId: "abc" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "cooperativaId debe ser un entero positivo" });
  });

  it.each(["0", "1.5", "9007199254740992"])("devuelve 400 si pagina=%s no es válida", async (pagina) => {
    const respuesta = await request(crearApp(crearBaseDatosDePrueba().baseDatos))
      .get("/productos")
      .query({ cooperativaId: 7, pagina });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "pagina debe ser un entero positivo" });
  });

  it("devuelve 404 cuando la cooperativa no existe", async () => {
    const respuesta = await request(crearApp(crearBaseDatosDePrueba({ cooperativaExiste: false }).baseDatos))
      .get("/productos")
      .query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: "Cooperativa no encontrada" });
  });

  it("no expone errores internos de PostgreSQL", async () => {
    const respuesta = await request(
      crearApp(crearBaseDatosDePrueba({ error: new Error("detalle interno de PostgreSQL") }).baseDatos),
    )
      .get("/productos")
      .query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(500);
    expect(respuesta.body).toEqual({ error: "Error interno del servidor" });
  });
});
