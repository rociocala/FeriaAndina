import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "./catalogo/catalogoSlice";
import carritoReducer from "./carrito/carritoSlice";
import { App } from "./App";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderizarApp() {
  const store = configureStore({ reducer: { catalogo: catalogoReducer, carrito: carritoReducer } });
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
}

function respuestaJson(datos: unknown, status = 200): Response {
  return new Response(JSON.stringify(datos), { status });
}

async function iniciarSesionEnPantalla(): Promise<void> {
  fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "clave-demo-prueba" } });
  fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
  await screen.findByText(/Sesión iniciada para Cooperativa/);
}

describe("App de Feria Andina", () => {
  it("inicia sesión, carga el catálogo, arma el carrito y confirma un pedido", async () => {
    const producto = {
      id: "1",
      cooperativaId: "1",
      nombre: "Miel de la Quebrada",
      precio: "2500.00",
      stock: 12,
    };
    const fetchMock = vi.fn(async (entrada: RequestInfo | URL, opciones?: RequestInit) => {
      const ruta = String(entrada);
      const metodo = opciones?.method ?? "GET";
      if (ruta === "/auth/sesion" && metodo === "GET") {
        return respuestaJson({ error: "Iniciá sesión para continuar" }, 401);
      }
      if (ruta === "/auth/sesion" && metodo === "POST") {
        return respuestaJson({ cooperativaId: 1, expiraEn: "2030-01-01T00:00:00.000Z" });
      }
      if (ruta.startsWith("/productos")) {
        return respuestaJson([producto]);
      }
      if (ruta === "/pedidos" && metodo === "GET") {
        return respuestaJson([]);
      }
      expect(ruta).toBe("/pedidos");
      expect(metodo).toBe("POST");
      expect(opciones?.credentials).toBe("same-origin");
      expect(opciones?.headers).not.toHaveProperty("Authorization");
      expect(JSON.parse(String(opciones?.body))).toEqual({
        cooperativaId: 1,
        items: [{ productoId: 1, cantidad: 1 }],
      });
      return respuestaJson({ id: 23 }, 201);
    });
    vi.stubGlobal("fetch", fetchMock);
    renderizarApp();

    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("type", "password");
    await iniciarSesionEnPantalla();
    expect(await screen.findByRole("heading", { name: "Miel de la Quebrada" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    const carrito = screen.getByRole("complementary", { name: "Tu pedido" });
    expect(within(carrito).getByText("Total").parentElement).toHaveTextContent(/2\.500,00/);

    fireEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));
    expect(await screen.findByText("Pedido #23 confirmado. El stock fue actualizado.")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/auth/sesion", expect.objectContaining({ method: "POST" })));
  });

  it("muestra el conflicto de stock y recarga el catálogo", async () => {
    const producto = {
      id: "3",
      cooperativaId: "1",
      nombre: "Dulce de cayote",
      precio: "3200.00",
      stock: 5,
    };
    const fetchMock = vi.fn(async (entrada: RequestInfo | URL, opciones?: RequestInit) => {
      const ruta = String(entrada);
      const metodo = opciones?.method ?? "GET";
      if (ruta === "/auth/sesion" && metodo === "GET") {
        return respuestaJson({ error: "Iniciá sesión para continuar" }, 401);
      }
      if (ruta === "/auth/sesion" && metodo === "POST") {
        return respuestaJson({ cooperativaId: 1, expiraEn: "2030-01-01T00:00:00.000Z" });
      }
      if (ruta.startsWith("/productos")) {
        return respuestaJson([producto]);
      }
      if (ruta === "/pedidos" && metodo === "GET") {
        return respuestaJson([]);
      }
      return respuestaJson({ error: "Stock insuficiente para el producto solicitado" }, 409);
    });
    vi.stubGlobal("fetch", fetchMock);
    renderizarApp();

    await iniciarSesionEnPantalla();
    expect(await screen.findByRole("heading", { name: "Dulce de cayote" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Stock insuficiente para el producto solicitado");
    await waitFor(() => expect(fetchMock.mock.calls.filter(([ruta]) => String(ruta).startsWith("/productos")).length).toBeGreaterThan(1));
  });
});
