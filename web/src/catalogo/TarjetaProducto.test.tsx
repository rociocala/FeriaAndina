import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto";
import type { Producto } from "./producto";

afterEach(cleanup);

function crearProducto(cambios: Partial<Producto> = {}): Producto {
  return {
    id: "prod-1",
    cooperativaId: "coop-1",
    nombre: "Aceite de oliva",
    precio: "1234.50",
    stock: 4,
    ...cambios,
  };
}

describe("TarjetaProducto", () => {
  it("muestra Sin stock y oculta el precio cuando el stock es cero", () => {
    render(<TarjetaProducto producto={crearProducto({ stock: 0 })} />);

    expect(screen.getByRole("heading", { name: "Aceite de oliva" })).toBeInTheDocument();
    expect(screen.getByText("Sin stock")).toBeInTheDocument();
    expect(screen.queryByText(/1\.234,50/)).not.toBeInTheDocument();
  });

  it("muestra nombre, precio en pesos y stock cuando hay unidades", () => {
    render(<TarjetaProducto producto={crearProducto({ stock: 4 })} />);

    expect(screen.getByRole("heading", { name: "Aceite de oliva" })).toBeInTheDocument();
    expect(screen.getByText(/1\.234,50/)).toBeInTheDocument();
    expect(screen.getByText("Stock: 4")).toBeInTheDocument();
  });

  it("formatea el precio cero en pesos cuando el producto tiene stock", () => {
    render(<TarjetaProducto producto={crearProducto({ precio: "0", stock: 1 })} />);

    expect(screen.getByText(/0,00/)).toBeInTheDocument();
    expect(screen.getByText("Stock: 1")).toBeInTheDocument();
  });

  it("permite agregar al carrito solo cuando tiene stock", () => {
    const onAgregar = vi.fn();
    render(<TarjetaProducto producto={crearProducto({ stock: 1 })} onAgregar={onAgregar} />);

    screen.getByRole("button", { name: "Agregar al carrito" }).click();
    expect(onAgregar).toHaveBeenCalledTimes(1);
    expect(onAgregar).toHaveBeenCalledWith(crearProducto({ stock: 1 }));
  });
});
