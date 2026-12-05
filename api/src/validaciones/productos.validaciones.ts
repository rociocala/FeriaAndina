import type { RequestHandler } from "express";

export const validarCooperativaId: RequestHandler = (req, res, next) => {
  const valor = req.query.cooperativaId;

  if (typeof valor !== "string" || !/^[1-9]\d*$/.test(valor) || !Number.isSafeInteger(Number(valor))) {
    res.status(400).json({ error: "cooperativaId debe ser un entero positivo" });
    return;
  }

  const pagina = req.query.pagina;
  if (
    pagina !== undefined &&
    (typeof pagina !== "string" || !/^[1-9]\d*$/.test(pagina) || !Number.isSafeInteger(Number(pagina)))
  ) {
    res.status(400).json({ error: "pagina debe ser un entero positivo" });
    return;
  }

  next();
};
