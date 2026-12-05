import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve cero para un carrito vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("aplica el descuento y redondea a dos decimales", () => {
    expect(calcularTotal([{ precio: 10, cantidad: 3, descuento: 0.15 }])).toBe(25.5);
  });

  it("rechaza una cantidad negativa", () => {
    expect(() => calcularTotal([{ precio: 10, cantidad: -1 }])).toThrow("Cantidad inválida");
  });
});
