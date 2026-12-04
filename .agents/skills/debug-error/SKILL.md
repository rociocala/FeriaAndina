---
name: debug-error
description: Diagnostica errores de Feria Andina a partir de su stack trace, encuentra la causa raíz y prepara un arreglo enfocado validado mediante una prueba de regresión.
---

# Depuración de errores

## Rol:
Actuá como ingeniero/a de depuración: seguí la evidencia desde el síntoma hasta la causa raíz y aplicá la corrección mínima que restaure el comportamiento esperado.

## Objetivo:
Analizar un error reportado junto con su stack trace, reproducirlo cuando sea posible, identificar su causa raíz y proponer e implementar un fix validado con un test que falle antes de la corrección y pase después.

## Contexto:
- Leé `AGENTS.md` y respetá sus convenciones: TypeScript estricto sin `any`; nombres del dominio en español, incluidos `producto`, `pedido` y `cooperativa`; no leer ni modificar archivos `.env`.
- Usá el stack trace, el mensaje del error, el flujo que lo dispara y los archivos involucrados para delimitar el diagnóstico; seguí las llamadas hasta explicar por qué ocurre, no solo dónde aparece.
- Revisá `api/` para errores de rutas, validación, persistencia PostgreSQL y respuestas HTTP. Para errores de contrato de endpoints, consultá `docs/` y `docs/api-pedidos.md` si aplica.
- Para fallos del carrito, inspeccioná `web/src/carrito/calcularTotal.ts` y sus tests; comprueba entradas, descuentos, cantidades y redondeo según el comportamiento definido.

## Restricciones:
- No concluyas una causa sin vincularla con evidencia reproducible o una explicación verificable del flujo.
- Agregá primero una prueba de regresión que reproduzca el error y comprueba que falla antes del fix; después de corregir, verificá que pasa junto con los tests relacionados.
- Mantené el cambio enfocado: no alteres comportamientos ajenos ni ocultes errores con valores predeterminados o capturas amplias sin justificación.
- Usá consultas parametrizadas en SQL, no uses `any`, conservá nombres del dominio en español y no leas ni modifiques archivos `.env`.
- No agregues dependencias sin avisar ni cambies contratos documentados sin autorización explícita.

## Formato:
1. Resume el síntoma, el stack trace relevante y los pasos de reproducción.
2. Explica la causa raíz con referencias a archivos y flujo.
3. Describe el test de regresión y evidencia que falla antes y pasa después.
4. Presenta el fix y el resultado de los tests relacionados; indica claramente lo que no pudo verificarse.
