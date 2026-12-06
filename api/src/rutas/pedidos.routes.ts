import { Router } from "express";
import { crearPedidosControlador } from "../controladores/pedidos.controller.ts";
import type { BaseDatos } from "../tipos/base-datos.ts";

export function crearPedidosRouter(baseDatos: BaseDatos): Router {
  const router = Router();
  const controladores = crearPedidosControlador(baseDatos);

  router.get("/pedidos", controladores.listar);
  router.post("/pedidos", controladores.crear);
  router.get("/pedidos/:id", controladores.obtener);
  router.patch("/pedidos/:id/estado", controladores.cambiarEstado);

  return router;
}
