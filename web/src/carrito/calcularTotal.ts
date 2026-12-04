export interface ItemParaTotal {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/** Calcula el total del carrito aplicando descuentos y redondeando a centavos. */
export function calcularTotal(items: readonly ItemParaTotal[]): number {
  const total = items.reduce((acumulado, item) => {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }
    return acumulado + item.precio * item.cantidad * (1 - (item.descuento ?? 0));
  }, 0);

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
