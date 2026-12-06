import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { useState } from "react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { store } from "../app/store";
import { Catalogo } from "./Catalogo";

afterEach(() => {
  cleanup();
  store.dispatch({ type: "carrito/vaciarCarrito" });
  store.dispatch({ type: "catalogo/limpiarCatalogo" });
  vi.unstubAllGlobals();
});

describe("paginación del catálogo", () => {
  it("carga otra página y desactiva la navegación al llegar al final", async () => {
    const productosPrimeraPagina = Array.from({ length: 20 }, (_, indice) => ({
      id: String(indice + 1),
      cooperativaId: "1",
      nombre: `Producto ${indice + 1}`,
      precio: "100.00",
      stock: 5,
    }));
    const productoUltimaPagina = [{
      id: "21",
      cooperativaId: "1",
      nombre: "Producto 21",
      precio: "100.00",
      stock: 5,
    }];
    const fetchMock = vi.fn(async (entrada: RequestInfo | URL) => {
      return new Response(
        JSON.stringify(String(entrada).includes("pagina=2") ? productoUltimaPagina : productosPrimeraPagina),
        { status: 200 },
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    function CatalogoConPagina() {
      const [pagina, setPagina] = useState(1);
      return (
        <Catalogo
          cooperativaId={1}
          pagina={pagina}
          revision={0}
          sesionActiva
          onCambiarPagina={setPagina}
        />
      );
    }

    render(
      <Provider store={store}>
        <CatalogoConPagina />
      </Provider>,
    );

    expect(await screen.findByRole("heading", { name: "Producto 1" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(await screen.findByRole("heading", { name: "Producto 21" })).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
      "/productos?cooperativaId=1&pagina=2",
      { credentials: "same-origin" },
    ));
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledWith(
      "/productos?cooperativaId=1&pagina=1",
      { credentials: "same-origin" },
    );
  });
});
