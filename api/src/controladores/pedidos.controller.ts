import type { RequestHandler } from "express";
import type { BaseDatos } from "../tipos/base-datos.ts";
import {
  CooperativaPedidoNoEncontradaError,
  crearPedidosServicio,
  PedidoNoEncontradoError,
  ProductoDeOtraCooperativaError,
  ProductoPedidoNoEncontradoError,
  StockInsuficienteError,
} from "../servicios/pedidos.service.ts";
import { esEstadoPedidoAceptado, parsearIdPedido, parsearNuevoPedido } from "../validaciones/pedidos.validaciones.ts";
import { obtenerCooperativaAutenticada } from "../middleware/autenticacion.ts";

function obtenerIdDeRuta(valor: unknown): number | null {
  return typeof valor === "string" ? parsearIdPedido(valor) : null;
}

export function crearPedidosControlador(baseDatos: BaseDatos) {
  const servicio = crearPedidosServicio(baseDatos);

  const crear: RequestHandler = async (req, res) => {
    const cuerpo: unknown = req.body;
    const entrada = parsearNuevoPedido(cuerpo);
    if (!entrada) {
      res.status(400).json({ error: "Datos del pedido inválidos" });
      return;
    }
    const cooperativaId = obtenerCooperativaAutenticada(res);
    if (cooperativaId !== entrada.cooperativaId) {
      res.status(403).json({ error: "No tenés acceso a esta cooperativa" });
      return;
    }

    try {
      res.status(201).json(await servicio.crear(entrada));
    } catch (error: unknown) {
      if (error instanceof CooperativaPedidoNoEncontradaError || error instanceof ProductoPedidoNoEncontradoError) {
        res.status(404).json({ error: "Cooperativa o producto no encontrado" });
      } else if (error instanceof ProductoDeOtraCooperativaError) {
        res.status(400).json({ error: "Todos los productos deben pertenecer a la cooperativa del pedido" });
      } else if (error instanceof StockInsuficienteError) {
        res.status(409).json({ error: "Stock insuficiente para el producto solicitado" });
      } else {
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  };

  const listar: RequestHandler = async (_req, res) => {
    const cooperativaId = obtenerCooperativaAutenticada(res);
    if (cooperativaId === null) {
      res.status(401).json({ error: "Iniciá sesión para continuar" });
      return;
    }
    try {
      res.status(200).json(await servicio.listar(cooperativaId));
    } catch {
      res.status(500).json({ error: "Error interno del servidor" });
    }
  };

  const obtener: RequestHandler = async (req, res) => {
    const id = obtenerIdDeRuta(req.params.id);
    if (id === null) {
      res.status(400).json({ error: "ID de pedido inválido" });
      return;
    }
    try {
      const cooperativaId = obtenerCooperativaAutenticada(res);
      if (cooperativaId === null) {
        res.status(401).json({ error: "Autenticación requerida" });
        return;
      }
      res.status(200).json(await servicio.obtener(id, cooperativaId));
    } catch (error: unknown) {
      if (error instanceof PedidoNoEncontradoError) {
        res.status(404).json({ error: "Pedido no encontrado" });
      } else {
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  };

  const cambiarEstado: RequestHandler = async (req, res) => {
    const id = obtenerIdDeRuta(req.params.id);
    const cuerpo: unknown = req.body;
    const estado = typeof cuerpo === "object" && cuerpo !== null && "estado" in cuerpo ? cuerpo.estado : null;
    if (id === null || !esEstadoPedidoAceptado(estado)) {
      res.status(400).json({ error: "ID o estado de pedido inválido" });
      return;
    }
    if (estado === "pendiente") {
      res.status(400).json({ error: "No se puede volver a pendiente" });
      return;
    }
    try {
      const cooperativaId = obtenerCooperativaAutenticada(res);
      if (cooperativaId === null) {
        res.status(401).json({ error: "Autenticación requerida" });
        return;
      }
      res.status(200).json(await servicio.preparar(id, cooperativaId));
    } catch (error: unknown) {
      if (error instanceof PedidoNoEncontradoError) {
        res.status(404).json({ error: "Pedido no encontrado" });
      } else {
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  };

  return { crear, listar, obtener, cambiarEstado };
}
