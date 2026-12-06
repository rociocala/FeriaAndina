import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { RequestHandler, Response } from "express";

export type ClavesCooperativas = ReadonlyMap<number, string>;

export const NOMBRE_COOKIE_SESION = "feria_sesion";
export const DURACION_SESION_MS = 2 * 60 * 60 * 1000;

interface VerificadorClave {
  sal: Buffer;
  hash: Buffer;
}

interface SesionCooperativa {
  cooperativaId: number;
  expiraEn: number;
}

export interface GestorSesiones {
  iniciar(cooperativaId: number, contrasena: string): { id: string; expiraEn: number } | null;
  obtenerCooperativa(sesionId: string): number | null;
  cerrar(sesionId: string): void;
}

const verificadoresPorClaves = new WeakMap<ClavesCooperativas, ReadonlyMap<number, VerificadorClave>>();

function verificarClave(contrasena: string, verificador: VerificadorClave): boolean {
  const hashRecibido = scryptSync(contrasena, verificador.sal, verificador.hash.length);
  return timingSafeEqual(hashRecibido, verificador.hash);
}

/** Crea sesiones temporales y valida las contraseñas configuradas por cooperativa. */
export function crearGestorSesiones(claves: ClavesCooperativas): GestorSesiones {
  let verificadores = verificadoresPorClaves.get(claves);
  if (!verificadores) {
    const nuevosVerificadores = new Map<number, VerificadorClave>();
    for (const [cooperativaId, contrasena] of claves) {
      const sal = randomBytes(16);
      nuevosVerificadores.set(cooperativaId, { sal, hash: scryptSync(contrasena, sal, 64) });
    }
    verificadores = nuevosVerificadores;
    verificadoresPorClaves.set(claves, verificadores);
  }

  const sesiones = new Map<string, SesionCooperativa>();

  return {
    iniciar(cooperativaId, contrasena) {
      const verificador = verificadores.get(cooperativaId);
      if (!verificador || !verificarClave(contrasena, verificador)) {
        return null;
      }

      const ahora = Date.now();
      for (const [sesionId, sesion] of sesiones) {
        if (sesion.expiraEn <= ahora) {
          sesiones.delete(sesionId);
        }
      }

      const id = randomBytes(32).toString("base64url");
      const expiraEn = ahora + DURACION_SESION_MS;
      sesiones.set(id, { cooperativaId, expiraEn });
      return { id, expiraEn };
    },

    obtenerCooperativa(sesionId) {
      const sesion = sesiones.get(sesionId);
      if (!sesion) {
        return null;
      }
      if (sesion.expiraEn <= Date.now()) {
        sesiones.delete(sesionId);
        return null;
      }
      return sesion.cooperativaId;
    },

    cerrar(sesionId) {
      sesiones.delete(sesionId);
    },
  };
}

export function obtenerIdSesion(req: { headers: { cookie?: string } }): string | null {
  const cookies = req.headers.cookie?.split(";") ?? [];
  const cookie = cookies.map((valor) => valor.trim()).find((valor) => valor.startsWith(`${NOMBRE_COOKIE_SESION}=`));
  return cookie ? cookie.slice(NOMBRE_COOKIE_SESION.length + 1) || null : null;
}

export function obtenerCooperativaAutenticada(res: Response): number | null {
  const cooperativaId: unknown = res.locals.cooperativaId;
  return typeof cooperativaId === "number" && Number.isSafeInteger(cooperativaId) ? cooperativaId : null;
}

export function crearAutenticacion(sesiones: GestorSesiones): RequestHandler {
  return (req, res, next) => {
    const sesionId = obtenerIdSesion(req);
    const cooperativaId = sesionId ? sesiones.obtenerCooperativa(sesionId) : null;
    if (cooperativaId === null || !sesionId) {
      res.status(401).json({ error: "Iniciá sesión para continuar" });
      return;
    }

    res.locals.cooperativaId = cooperativaId;
    res.locals.sesionId = sesionId;
    next();
  };
}
