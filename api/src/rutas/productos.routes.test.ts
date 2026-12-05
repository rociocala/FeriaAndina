import type { BaseDatos } from "../tipos/base-datos.ts";
import { afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import { crearApp } from "../app.ts";
import { crearBaseDatosDemo, type BaseDatosDemo } from "../demoDb.ts";

interface ConsultaRegistrada {
  consulta: string;
  parametros: readonly unknown[];
}

const tokensPrueba = new Map([
  [1, "token-coop-1"],
  [2, "token-coop-2"],
  [7, "token-coop-7"],
  [77, "token-coop-77"],
]);

let baseDatosDemo: BaseDatosDemo | undefined;

afterEach(async () => {
  await baseDatosDemo?.cerrar();
  baseDatosDemo = undefined;
});

function crearClienteApi() {
  baseDatosDemo = crearBaseDatosDemo();
  return request(crearApp(baseDatosDemo.baseDatos, tokensPrueba));
}

async function insertarProductosParaPaginacion(): Promise<void> {
  if (!baseDatosDemo) {
    throw new Error("No se inicializó la base de prueba");
  }

  for (let indice = 0; indice < 21; indice += 1) {
    const id = 100 + indice;
    await baseDatosDemo.baseDatos.query(
      'INSERT INTO productos (id, "cooperativaId", nombre, precio, stock) VALUES ($1, $2, $3, $4, $5)',
      [id, 1, `Producto de prueba ${indice}`, "100.00", 5],
    );
  }
}

describe("GET /productos", () => {
  it("devuelve productos de la cooperativa en la primera página por defecto", async () => {
    const respuesta = await crearClienteApi()
      .get("/productos")
      .set("Authorization", "Bearer token-coop-1")
      .query({ cooperativaId: 1 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toHaveLength(3);
    expect(respuesta.body[0]).toEqual({
      id: "1",
      cooperativaId: "1",
      nombre: "Miel de la Quebrada",
      precio: "2500.00",
      stock: 12,
    });
  });

  it("pagina los resultados de a 20 usando la base de prueba", async () => {
    const api = crearClienteApi();
    await insertarProductosParaPaginacion();

    const primeraPagina = await api
      .get("/productos")
      .set("Authorization", "Bearer token-coop-1")
      .query({ cooperativaId: 1, pagina: 1 });
    const segundaPagina = await api
      .get("/productos")
      .set("Authorization", "Bearer token-coop-1")
      .query({ cooperativaId: 1, pagina: 2 });

    expect(primeraPagina.status).toBe(200);
    expect(primeraPagina.body).toHaveLength(20);
    expect(segundaPagina.status).toBe(200);
    expect(segundaPagina.body).toHaveLength(4);
    expect(segundaPagina.body[0].id).toBe("117");
  });

  it("devuelve 400 si cooperativaId no es un entero positivo", async () => {
    const respuesta = await crearClienteApi()
      .get("/productos")
      .set("Authorization", "Bearer token-coop-1")
      .query({ cooperativaId: "abc" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "cooperativaId debe ser un entero positivo" });
  });

  it.each(["0", "1.5", "9007199254740992"])("devuelve 400 si pagina=%s no es válida", async (pagina) => {
    const respuesta = await crearClienteApi()
      .get("/productos")
      .set("Authorization", "Bearer token-coop-1")
      .query({ cooperativaId: 1, pagina });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "pagina debe ser un entero positivo" });
  });

  it("devuelve 403 si la cooperativa autenticada solicita otra cooperativa", async () => {
    const respuesta = await crearClienteApi()
      .get("/productos")
      .set("Authorization", "Bearer token-coop-1")
      .query({ cooperativaId: 2 });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body).toEqual({ error: "No tenés acceso a esta cooperativa" });
  });

  it("devuelve 404 cuando la cooperativa no existe", async () => {
    const respuesta = await crearClienteApi()
      .get("/productos")
      .set("Authorization", "Bearer token-coop-77")
      .query({ cooperativaId: 77 });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: "Cooperativa no encontrada" });
  });

  it("usa parámetros en la consulta SQL", async () => {
    const consultas: ConsultaRegistrada[] = [];
    const baseDatos: BaseDatos = {
      async query(consulta, parametros) {
        consultas.push({ consulta, parametros: [...parametros] });
        if (consulta.includes("FROM cooperativas")) {
          return { rows: [{ id: "7" }] };
        }
        return {
          rows: [{ id: "15", cooperativaId: "7", nombre: "Miel", precio: "1250.00", stock: 8 }],
        };
      },
    };
    const respuesta = await request(crearApp(baseDatos, tokensPrueba))
      .get("/productos")
      .set("Authorization", "Bearer token-coop-7")
      .query({ cooperativaId: 7, pagina: 2 });

    expect(respuesta.status).toBe(200);
    expect(consultas[1].consulta).toContain("LIMIT $2 OFFSET $3");
    expect(consultas[1].parametros).toEqual([7, 20, 20]);
  });

  it("no expone errores internos de PostgreSQL", async () => {
    const baseDatos: BaseDatos = {
      async query() {
        throw new Error("detalle interno de PostgreSQL");
      },
    };
    const respuesta = await request(crearApp(baseDatos, tokensPrueba))
      .get("/productos")
      .set("Authorization", "Bearer token-coop-7")
      .query({ cooperativaId: 7 });

    expect(respuesta.status).toBe(500);
    expect(respuesta.body).toEqual({ error: "Error interno del servidor" });
  });
});
