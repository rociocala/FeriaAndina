import { Router, type Request, type Response } from "express";
import {
  CooperativaNoEncontradaError,
  type ProductosServicio,
} from "../servicios/productos.service.ts";
import { validarCooperativaId } from "../validaciones/productos.validaciones.ts";

export function crearProductosRouter(servicio: ProductosServicio): Router {
  const router = Router();

  router.get("/productos", validarCooperativaId, async (req: Request, res: Response) => {
    const cooperativaId = Number(req.query.cooperativaId);

    try {
      const productos = await servicio.listarPorCooperativa(cooperativaId);
      res.status(200).json(productos);
    } catch (error: unknown) {
      if (error instanceof CooperativaNoEncontradaError) {
        res.status(404).json({ error: "Cooperativa no encontrada" });
        return;
      }

      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  return router;
}
