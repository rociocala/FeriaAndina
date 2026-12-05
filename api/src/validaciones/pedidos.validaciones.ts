import type { NuevoPedido } from "../servicios/pedidos.service.ts";

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor > 0;
}

export function parsearNuevoPedido(valor: unknown): NuevoPedido | null {
  if (!esRegistro(valor) || !esEnteroPositivo(valor.cooperativaId) || !Array.isArray(valor.items) || valor.items.length === 0) {
    return null;
  }

  const items: NuevoPedido["items"] = [];
  for (const item of valor.items) {
    if (!esRegistro(item) || !esEnteroPositivo(item.productoId) || !esEnteroPositivo(item.cantidad)) {
      return null;
    }
    items.push({ productoId: item.productoId, cantidad: item.cantidad });
  }

  return { cooperativaId: valor.cooperativaId, items };
}

export function parsearIdPedido(valor: string): number | null {
  if (!/^[1-9]\d*$/.test(valor)) {
    return null;
  }
  const id = Number(valor);
  return Number.isSafeInteger(id) ? id : null;
}

export function esEstadoPedidoAceptado(valor: unknown): valor is "pendiente" | "preparado" {
  return valor === "pendiente" || valor === "preparado";
}
