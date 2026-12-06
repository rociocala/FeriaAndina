import { afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import { crearApp } from "../app.ts";
import { crearBaseDatosDemo, type BaseDatosDemo } from "../demoDb.ts";

let baseDatosDemo: BaseDatosDemo | undefined;
const clavesPrueba = new Map([[1, "clave-prueba-que-1"], [2, "clave-prueba-puna-2"]]);

afterEach(async () => {
  await baseDatosDemo?.cerrar();
  baseDatosDemo = undefined;
});

async function crearClienteApi(cooperativaId = 1) {
  baseDatosDemo ??= crearBaseDatosDemo();
  const api = request.agent(crearApp(baseDatosDemo.baseDatos, clavesPrueba));
  const contrasena = clavesPrueba.get(cooperativaId);
  if (!contrasena) {
    throw new Error("No hay contraseña de prueba para la cooperativa");
  }
  const sesion = await api.post("/auth/sesion").send({ cooperativaId, contrasena });
  if (sesion.status !== 200) {
    throw new Error("No se pudo iniciar la sesión de prueba");
  }
  return api;
}

describe("flujo de pedidos con PostgreSQL en memoria", () => {
  it("rechaza una consulta sin sesión autenticada", async () => {
    baseDatosDemo = crearBaseDatosDemo();
    const respuesta = await request(crearApp(baseDatosDemo.baseDatos, clavesPrueba))
      .get("/productos")
      .query({ cooperativaId: 1 });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: "Iniciá sesión para continuar" });
  });

  it("limita catálogo y pedidos a la cooperativa de la sesión", async () => {
    const clientePropio = await crearClienteApi(1);
    const clienteAjeno = await crearClienteApi(2);
    const catalogoAjeno = await clienteAjeno.get("/productos").query({ cooperativaId: 1 });
    expect(catalogoAjeno.status).toBe(403);

    const pedidoAjeno = await clienteAjeno.post("/pedidos").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad: 1 }],
    });
    expect(pedidoAjeno.status).toBe(403);

    const propio = await clientePropio.post("/pedidos").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad: 1 }],
    });
    expect(propio.status).toBe(201);
    expect((await clienteAjeno.get("/pedidos")).body).toEqual([]);
    expect((await clienteAjeno.get("/pedidos/1")).status).toBe(404);
    expect((await clienteAjeno.patch("/pedidos/1/estado").send({ estado: "preparado" })).status).toBe(404);
  });

  it("crea un pedido, descuenta stock y lo incluye en los pedidos recibidos", async () => {
    const api = await crearClienteApi();
    const creado = await api.post("/pedidos").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad: 2 }],
    });

    expect(creado.status).toBe(201);
    expect(creado.body).toEqual({ id: 1 });

    const productos = await api.get("/productos").query({ cooperativaId: 1 });
    expect(productos.body.find((producto: { id: string }) => producto.id === "1").stock).toBe(10);

    const pedido = await api.get("/pedidos/1");
    expect(pedido.status).toBe(200);
    expect(pedido.body).toEqual({
      id: 1,
      cooperativaId: 1,
      estado: "pendiente",
      items: [{ productoId: 1, cantidad: 2 }],
    });

    const recibidos = await api.get("/pedidos");
    expect(recibidos.status).toBe(200);
    expect(recibidos.body).toEqual([{
      id: 1,
      cooperativaId: 1,
      estado: "pendiente",
      items: [{ productoId: 1, cantidad: 2, nombre: "Miel de la Quebrada", precio: "2500.00" }],
    }]);
  });

  it("devuelve 409 y no crea el pedido si el stock resulta insuficiente", async () => {
    const api = await crearClienteApi();
    const respuesta = await api.post("/pedidos").send({
      cooperativaId: 1,
      items: [{ productoId: 3, cantidad: 6 }],
    });

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({ error: "Stock insuficiente para el producto solicitado" });
    const productos = await api.get("/productos").query({ cooperativaId: 1 });
    expect(productos.body.find((producto: { id: string }) => producto.id === "3").stock).toBe(5);
    expect((await api.get("/pedidos/1")).status).toBe(404);
  });

  it("suma líneas repetidas para comprobar el stock total", async () => {
    const api = await crearClienteApi();
    const respuesta = await api.post("/pedidos").send({
      cooperativaId: 1,
      items: [
        { productoId: 1, cantidad: 7 },
        { productoId: 1, cantidad: 6 },
      ],
    });

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({ error: "Stock insuficiente para el producto solicitado" });
    const productos = await api.get("/productos").query({ cooperativaId: 1 });
    expect(productos.body.find((producto: { id: string }) => producto.id === "1").stock).toBe(12);
  });

  it.each([
    { cantidad: 9, estadoEsperado: 201, stockEsperado: 1 },
    { cantidad: 10, estadoEsperado: 201, stockEsperado: 0 },
    { cantidad: 11, estadoEsperado: 409, stockEsperado: 10 },
  ])("valida el límite de stock 10 con cantidad $cantidad", async ({ cantidad, estadoEsperado, stockEsperado }) => {
    const api = await crearClienteApi();
    if (!baseDatosDemo) {
      throw new Error("No se inicializó la base de prueba");
    }
    await baseDatosDemo.baseDatos.query("UPDATE productos SET stock = $1 WHERE id = $2", [10, 1]);

    const respuesta = await api.post("/pedidos").send({
      cooperativaId: 1,
      items: [{ productoId: 1, cantidad }],
    });
    const productos = await api.get("/productos").query({ cooperativaId: 1 });

    expect(respuesta.status).toBe(estadoEsperado);
    expect(productos.body.find((producto: { id: string }) => producto.id === "1").stock).toBe(stockEsperado);
  });

  it("rechaza productos de otra cooperativa y cuerpos inválidos", async () => {
    const api = await crearClienteApi();
    const cruzado = await api.post("/pedidos").send({
      cooperativaId: 1,
      items: [{ productoId: 4, cantidad: 1 }],
    });
    expect(cruzado.status).toBe(400);
    expect(cruzado.body).toEqual({ error: "Todos los productos deben pertenecer a la cooperativa del pedido" });

    const invalido = await api.post("/pedidos").send({ cooperativaId: 1, items: [] });
    expect(invalido.status).toBe(400);
    expect(invalido.body).toEqual({ error: "Datos del pedido inválidos" });
  });

  it("marca el pedido como preparado de forma idempotente", async () => {
    const api = await crearClienteApi();
    await api.post("/pedidos").send({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 1 }] });

    const primero = await api.patch("/pedidos/1/estado").send({ estado: "preparado" });
    const repetido = await api.patch("/pedidos/1/estado").send({ estado: "preparado" });
    const volverPendiente = await api.patch("/pedidos/1/estado").send({ estado: "pendiente" });

    expect(primero.status).toBe(200);
    expect(repetido.status).toBe(200);
    expect(repetido.body.estado).toBe("preparado");
    expect(volverPendiente.status).toBe(400);
  });
});
