import { afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import { crearApp } from "../app.ts";
import { crearBaseDatosDemo, type BaseDatosDemo } from "../demoDb.ts";

let baseDatosDemo: BaseDatosDemo | undefined;
const tokensPrueba = new Map([[1, "token-coop-1"], [2, "token-coop-2"]]);

afterEach(async () => {
  await baseDatosDemo?.cerrar();
  baseDatosDemo = undefined;
});

function crearClienteApi() {
  baseDatosDemo = crearBaseDatosDemo();
  return request(crearApp(baseDatosDemo.baseDatos, tokensPrueba));
}

describe("flujo de pedidos con PostgreSQL en memoria", () => {
  it("rechaza una consulta sin identidad autenticada", async () => {
    baseDatosDemo = crearBaseDatosDemo();
    const respuesta = await request(crearApp(baseDatosDemo.baseDatos, tokensPrueba))
      .get("/productos")
      .query({ cooperativaId: 1 });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: "Autenticación requerida" });
  });

  it("limita catálogo y pedidos a la cooperativa autenticada", async () => {
    const api = crearClienteApi();
    const catalogoAjeno = await api.get("/productos").set("Authorization", "Bearer token-coop-2").query({ cooperativaId: 1 });
    expect(catalogoAjeno.status).toBe(403);

    const pedidoAjeno = await api.post("/pedidos").set("Authorization", "Bearer token-coop-2").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad: 1 }],
    });
    expect(pedidoAjeno.status).toBe(403);

    const propio = await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad: 1 }],
    });
    expect(propio.status).toBe(201);
    expect((await api.get("/pedidos/1").set("Authorization", "Bearer token-coop-2")).status).toBe(404);
    expect((await api.patch("/pedidos/1/estado").set("Authorization", "Bearer token-coop-2").send({ estado: "preparado" })).status).toBe(404);
  });

  it("crea un pedido y descuenta el stock real del catálogo", async () => {
    const api = crearClienteApi();
    const creado = await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad: 2 }],
    });

    expect(creado.status).toBe(201);
    expect(creado.body).toEqual({ id: 1 });

    const productos = await api.get("/productos").set("Authorization", "Bearer token-coop-1").query({ cooperativaId: 1 });
    expect(productos.body.find((producto: { id: string }) => producto.id === "1").stock).toBe(10);

    const pedido = await api.get("/pedidos/1").set("Authorization", "Bearer token-coop-1");
    expect(pedido.status).toBe(200);
    expect(pedido.body).toEqual({
      id: 1,
      cooperativaId: 1,
      estado: "pendiente",
      items: [{ productoId: 1, cantidad: 2 }],
    });
  });

  it("devuelve 409 y no crea el pedido si el stock resulta insuficiente", async () => {
    const api = crearClienteApi();
    const respuesta = await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({
      cooperativaId: 1,
      items: [{ productoId: 3, cantidad: 6 }],
    });

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({ error: "Stock insuficiente para el producto solicitado" });
    const productos = await api.get("/productos").set("Authorization", "Bearer token-coop-1").query({ cooperativaId: 1 });
    expect(productos.body.find((producto: { id: string }) => producto.id === "3").stock).toBe(5);
    expect((await api.get("/pedidos/1").set("Authorization", "Bearer token-coop-1")).status).toBe(404);
  });

  it("suma líneas repetidas para comprobar el stock total", async () => {
    const api = crearClienteApi();
    const respuesta = await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({
      cooperativaId: 1,
      items: [
        { productoId: 1, cantidad: 7 },
        { productoId: 1, cantidad: 6 },
      ],
    });

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({ error: "Stock insuficiente para el producto solicitado" });
    const productos = await api.get("/productos").set("Authorization", "Bearer token-coop-1").query({ cooperativaId: 1 });
    expect(productos.body.find((producto: { id: string }) => producto.id === "1").stock).toBe(12);
  });

  it.each([
    { cantidad: 9, estadoEsperado: 201, stockEsperado: 1 },
    { cantidad: 10, estadoEsperado: 201, stockEsperado: 0 },
    { cantidad: 11, estadoEsperado: 409, stockEsperado: 10 },
  ])("valida el límite de stock 10 con cantidad $cantidad", async ({ cantidad, estadoEsperado, stockEsperado }) => {
    const api = crearClienteApi();
    if (!baseDatosDemo) {
      throw new Error("No se inicializó la base de prueba");
    }
    await baseDatosDemo.baseDatos.query("UPDATE productos SET stock = $1 WHERE id = $2", [10, 1]);

    const respuesta = await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad }],
    });
    const productos = await api.get("/productos").set("Authorization", "Bearer token-coop-1").query({ cooperativaId: 1 });

    expect(respuesta.status).toBe(estadoEsperado);
    expect(productos.body.find((producto: { id: string }) => producto.id === "1").stock).toBe(stockEsperado);
  });

  it("rechaza productos de otra cooperativa y cuerpos inválidos", async () => {
    const api = crearClienteApi();
    const cruzado = await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({
      cooperativaId: 1,
      items: [{ productoId: 4, cantidad: 1 }],
    });
    expect(cruzado.status).toBe(400);
    expect(cruzado.body).toEqual({ error: "Todos los productos deben pertenecer a la cooperativa del pedido" });

    const invalido = await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({ cooperativaId: 1, items: [] });
    expect(invalido.status).toBe(400);
    expect(invalido.body).toEqual({ error: "Datos del pedido inválidos" });
  });

  it("marca el pedido como preparado de forma idempotente", async () => {
    const api = crearClienteApi();
    await api.post("/pedidos").set("Authorization", "Bearer token-coop-1").send({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 1 }] });

    const primero = await api.patch("/pedidos/1/estado").set("Authorization", "Bearer token-coop-1").send({ estado: "preparado" });
    const repetido = await api.patch("/pedidos/1/estado").set("Authorization", "Bearer token-coop-1").send({ estado: "preparado" });
    const volverPendiente = await api.patch("/pedidos/1/estado").set("Authorization", "Bearer token-coop-1").send({ estado: "pendiente" });

    expect(primero.status).toBe(200);
    expect(repetido.status).toBe(200);
    expect(repetido.body.estado).toBe("preparado");
    expect(volverPendiente.status).toBe(400);
  });
});
