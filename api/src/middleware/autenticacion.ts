import { timingSafeEqual } from "node:crypto";
import type { RequestHandler, Response } from "express";

export type TokensCooperativas = ReadonlyMap<number, string>;

export function obtenerCooperativaAutenticada(res: Response): number | null {
  const cooperativaId: unknown = res.locals.cooperativaId;
  return typeof cooperativaId === "number" && Number.isSafeInteger(cooperativaId) ? cooperativaId : null;
}

function compararToken(tokenRecibido: string, tokenEsperado: string): boolean {
  const recibido = Buffer.from(tokenRecibido);
  const esperado = Buffer.from(tokenEsperado);
  return recibido.length === esperado.length && timingSafeEqual(recibido, esperado);
}

/** Autentica una cooperativa por token Bearer y guarda su ID en res.locals. */
export function crearAutenticacion(tokens: TokensCooperativas): RequestHandler {
  return (req, res, next) => {
    const autorizacion = req.get("authorization");
    const coincidencia = autorizacion?.match(/^Bearer\s+(.+)$/i);
    const token = coincidencia?.[1];
    if (!token) {
      res.status(401).json({ error: "Autenticación requerida" });
      return;
    }

    for (const [cooperativaId, tokenEsperado] of tokens) {
      if (compararToken(token, tokenEsperado)) {
        res.locals.cooperativaId = cooperativaId;
        next();
        return;
      }
    }

    res.status(401).json({ error: "Credencial inválida" });
  };
}
