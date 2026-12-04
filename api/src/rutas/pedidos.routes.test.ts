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

describe("flujo de pedidos con PostgreSQL en memoria", () => {
  it("crea un pedido y descuenta el stock real del catálogo", async () => {
    const api = crearClienteApi();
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
  });

  it("devuelve 409 y no crea el pedido si el stock resulta insuficiente", async () => {
    const api = crearClienteApi();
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
    const api = crearClienteApi();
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

  it("rechaza productos de otra cooperativa y cuerpos inválidos", async () => {
    const api = crearClienteApi();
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
    const api = crearClienteApi();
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
