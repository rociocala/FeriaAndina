import express, { type NextFunction, type Request, type Response } from "express";
import type { BaseDatos } from "./tipos/base-datos.ts";
import { crearProductosRouter } from "./rutas/productos.routes.ts";
import { crearProductosServicio } from "./servicios/productos.service.ts";
import { crearPedidosRouter } from "./rutas/pedidos.routes.ts";
import { crearAutenticacion, crearGestorSesiones, type ClavesCooperativas } from "./middleware/autenticacion.ts";
import { crearSesionActualRouter, crearSesionRouter } from "./rutas/sesion.routes.ts";

export function crearApp(baseDatos: BaseDatos, claves: ClavesCooperativas) {
  const app = express();
  const sesiones = crearGestorSesiones(claves);
  app.use(express.json());
  app.use(crearSesionRouter(sesiones));
  app.use(crearAutenticacion(sesiones));
  app.use(crearSesionActualRouter());
  app.use(crearProductosRouter(crearProductosServicio(baseDatos)));
  app.use(crearPedidosRouter(baseDatos));
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Ruta no encontrada" });
  });
  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    const estado =
      typeof error === "object" && error !== null && "status" in error && error.status === 400 ? 400 : 500;
    res.status(estado).json({ error: estado === 400 ? "Solicitud JSON inválida" : "Error interno del servidor" });
  });
  return app;
}
