import { Router, type Request, type Response } from "express";
import {
  DURACION_SESION_MS,
  NOMBRE_COOKIE_SESION,
  obtenerCooperativaAutenticada,
  obtenerIdSesion,
  type GestorSesiones,
} from "../middleware/autenticacion.ts";

function esCuerpoSesion(valor: unknown): valor is { cooperativaId: number; contrasena: string } {
  if (typeof valor !== "object" || valor === null || !("cooperativaId" in valor) || !("contrasena" in valor)) {
    return false;
  }

  return (
    typeof valor.cooperativaId === "number" && Number.isSafeInteger(valor.cooperativaId) && valor.cooperativaId > 0 &&
    typeof valor.contrasena === "string" && valor.contrasena.length >= 8 && valor.contrasena.length <= 128
  );
}

function opcionesCookie() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export function crearSesionRouter(sesiones: GestorSesiones): Router {
  const router = Router();

  router.post("/auth/sesion", (req: Request, res: Response) => {
    const cuerpo: unknown = req.body;
    if (!esCuerpoSesion(cuerpo)) {
      res.status(400).json({ error: "Datos de inicio de sesión inválidos" });
      return;
    }

    const sesion = sesiones.iniciar(cuerpo.cooperativaId, cuerpo.contrasena);
    if (!sesion) {
      res.status(401).json({ error: "Credenciales inválidas" });
      return;
    }

    res.cookie(NOMBRE_COOKIE_SESION, sesion.id, {
      ...opcionesCookie(),
      maxAge: DURACION_SESION_MS,
    });
    res.status(200).json({ cooperativaId: cuerpo.cooperativaId, expiraEn: new Date(sesion.expiraEn).toISOString() });
  });

  router.delete("/auth/sesion", (req: Request, res: Response) => {
    const sesionId = obtenerIdSesion(req);
    if (sesionId) {
      sesiones.cerrar(sesionId);
    }
    res.clearCookie(NOMBRE_COOKIE_SESION, opcionesCookie()).sendStatus(204);
  });

  return router;
}

export function crearSesionActualRouter(): Router {
  const router = Router();
  router.get("/auth/sesion", (_req: Request, res: Response) => {
    const cooperativaId = obtenerCooperativaAutenticada(res);
    if (cooperativaId === null) {
      res.status(401).json({ error: "Iniciá sesión para continuar" });
      return;
    }
    res.status(200).json({ cooperativaId });
  });
  return router;
}
