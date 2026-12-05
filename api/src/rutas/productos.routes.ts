import { Router, type Request, type Response } from "express";
import {
  CooperativaNoEncontradaError,
  type ProductosServicio,
} from "../servicios/productos.service.ts";
import { validarCooperativaId } from "../validaciones/productos.validaciones.ts";
import { obtenerCooperativaAutenticada } from "../middleware/autenticacion.ts";

export function crearProductosRouter(servicio: ProductosServicio): Router {
  const router = Router();

  /** Lista hasta 20 productos de una cooperativa en la página solicitada. */
  router.get("/productos", validarCooperativaId, async (req: Request, res: Response) => {
    const cooperativaId = Number(req.query.cooperativaId);
    const pagina = req.query.pagina === undefined ? 1 : Number(req.query.pagina);
    if (obtenerCooperativaAutenticada(res) !== cooperativaId) {
      res.status(403).json({ error: "No tenés acceso a esta cooperativa" });
      return;
    }

    try {
      const productos = await servicio.listarPorCooperativa(cooperativaId, pagina);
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
