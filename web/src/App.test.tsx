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

describe("App de Feria Andina", () => {
  it("carga el catálogo, arma el carrito y envía un pedido", async () => {
    const producto = {
      id: "1",
      cooperativaId: "1",
      nombre: "Miel de la Quebrada",
      precio: "2500.00",
      stock: 12,
    };
    const fetchMock = vi.fn(async (entrada: RequestInfo | URL, opciones?: RequestInit) => {
      if (String(entrada).startsWith("/productos")) {
        return new Response(JSON.stringify([producto]), { status: 200 });
      }
      expect(String(entrada)).toBe("/pedidos");
      expect(opciones?.method).toBe("POST");
      expect(JSON.parse(String(opciones?.body))).toEqual({
        cooperativaId: 1,
        items: [{ productoId: 1, cantidad: 1 }],
      });
      return new Response(JSON.stringify({ id: 23 }), { status: 201 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const store = configureStore({ reducer: { catalogo: catalogoReducer, carrito: carritoReducer } });
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    fireEvent.change(screen.getByLabelText("Token de acceso de la cooperativa"), {
      target: { value: "token-coop-1" },
    });

    expect(await screen.findByRole("heading", { name: "Miel de la Quebrada" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    const carrito = screen.getByRole("region", { name: "Tu carrito" });
    expect(within(carrito).getByText(/2\.500,00/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));
    expect(await screen.findByText("Pedido #23 confirmado. El stock fue actualizado.")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
  });

  it("muestra el conflicto de stock y vuelve a cargar el catálogo", async () => {
    const producto = {
      id: "3",
      cooperativaId: "1",
      nombre: "Dulce de cayote",
      precio: "3200.00",
      stock: 5,
    };
    const fetchMock = vi.fn(async (entrada: RequestInfo | URL) => {
      if (String(entrada).startsWith("/productos")) {
        return new Response(JSON.stringify([producto]), { status: 200 });
      }
      return new Response(JSON.stringify({ error: "Stock insuficiente para el producto solicitado" }), { status: 409 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const store = configureStore({ reducer: { catalogo: catalogoReducer, carrito: carritoReducer } });
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    fireEvent.change(screen.getByLabelText("Token de acceso de la cooperativa"), {
      target: { value: "token-coop-1" },
    });

    expect(await screen.findByRole("heading", { name: "Dulce de cayote" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Stock insuficiente para el producto solicitado");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
  });
});
