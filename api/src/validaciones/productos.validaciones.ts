import type { RequestHandler } from "express";

export const validarCooperativaId: RequestHandler = (req, res, next) => {
  const valor = req.query.cooperativaId;

  if (typeof valor !== "string" || !/^[1-9]\d*$/.test(valor) || !Number.isSafeInteger(Number(valor))) {
    res.status(400).json({ error: "cooperativaId debe ser un entero positivo" });
    return;
  }

  next();
};
