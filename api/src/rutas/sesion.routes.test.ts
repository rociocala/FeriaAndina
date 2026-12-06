import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { crearApp } from "../app.ts";
import { crearGestorSesiones, DURACION_SESION_MS } from "../middleware/autenticacion.ts";
import type { BaseDatos } from "../tipos/base-datos.ts";

const clavesPrueba = new Map([[1, "clave-prueba-que-1"], [2, "clave-prueba-puna-2"]]);

function crearCliente() {
  const baseDatos: BaseDatos = { async query() { return { rows: [] }; } };
  return request.agent(crearApp(baseDatos, clavesPrueba));
}

describe("sesiones de cooperativa", () => {
  it("valida la contraseña y crea una cookie HttpOnly sin devolver la sesión", async () => {
    const cliente = crearCliente();
    const respuesta = await cliente.post("/auth/sesion").send({ cooperativaId: 1, contrasena: "clave-prueba-que-1" });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ cooperativaId: 1, expiraEn: expect.any(String) });
    expect(respuesta.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(respuesta.headers["set-cookie"][0]).toContain("SameSite=Strict");
    expect(JSON.stringify(respuesta.body)).not.toContain("feria_sesion");

    const sesion = await cliente.get("/auth/sesion");
    expect(sesion.status).toBe(200);
    expect(sesion.body).toEqual({ cooperativaId: 1 });
  });

  it("rechaza credenciales incorrectas sin revelar si existe la cooperativa", async () => {
    const respuesta = await crearCliente().post("/auth/sesion").send({ cooperativaId: 1, contrasena: "clave-incorrecta" });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: "Credenciales inválidas" });
    expect(respuesta.headers["set-cookie"]).toBeUndefined();
  });

  it("valida el formato del inicio de sesión", async () => {
    const respuesta = await crearCliente().post("/auth/sesion").send({ cooperativaId: "1", contrasena: "corta" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: "Datos de inicio de sesión inválidos" });
  });

  it("revoca la sesión al cerrar sesión", async () => {
    const cliente = crearCliente();
    await cliente.post("/auth/sesion").send({ cooperativaId: 2, contrasena: "clave-prueba-puna-2" });

    const cierre = await cliente.delete("/auth/sesion");
    const consulta = await cliente.get("/auth/sesion");

    expect(cierre.status).toBe(204);
    expect(consulta.status).toBe(401);
  });

  it("invalida una sesión vencida", () => {
    vi.useFakeTimers();
    try {
      const gestor = crearGestorSesiones(clavesPrueba);
      const sesion = gestor.iniciar(1, "clave-prueba-que-1");
      if (!sesion) {
        throw new Error("No se pudo iniciar la sesión de prueba");
      }
      vi.setSystemTime(Date.now() + DURACION_SESION_MS + 1);
      expect(gestor.obtenerCooperativa(sesion.id)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
