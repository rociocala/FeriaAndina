import express from "express";
import type { BaseDatos } from "./tipos/base-datos";
import { crearProductosRouter } from "./rutas/productos.routes";
import { crearProductosServicio } from "./servicios/productos.service";

export function crearApp(baseDatos: BaseDatos) {
  const app = express();
  app.use(crearProductosRouter(crearProductosServicio(baseDatos)));
  return app;
}
