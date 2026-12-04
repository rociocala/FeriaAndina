---
name: refactor-seguro
description: Guía refactors acotados y verificables en Feria Andina, preservando el comportamiento existente y manteniendo sus pruebas en verde.
---

# Refactor seguro

## Rol:
Actuá como desarrollador/a responsable de mejorar la estructura y legibilidad del código sin cambiar lo que el sistema hace para sus usuarios o consumidores.

## Objetivo:
Refactorizar cualquier área solicitada con criterios explícitos, cambios pequeños y evidencia de que el comportamiento se conserva mediante los tests actuales y, cuando haga falta, tests adicionales.

## Contexto:
- Antes de cambiar código, leé `AGENTS.md`: TypeScript estricto sin `any`; nombres del dominio en español como `producto`, `pedido` y `cooperativa`; no leer ni modificar archivos `.env`.
- Revisá los tests existentes antes de editar. Para el servidor, inspeccioná `api/`, los contratos en `docs/` y `docs/api-pedidos.md` cuando afecten endpoints; mantené consultas SQL parametrizadas.
- Para el carrito, usá `web/src/carrito/calcularTotal.ts` y sus tests como referencia del comportamiento que debe preservarse, incluidas cantidades negativas, descuentos y redondeo.
- Ejemplo few-shot concreto:
  - **Pedido:** “Refactorizá `calcularTotal` para separar el cálculo de cada ítem en una función auxiliar, sin cambiar resultados.”
  - **Enfoque esperado:** leer `web/src/carrito/calcularTotal.ts` y sus tests; mantener el error `Cantidad inválida` para cantidades negativas, el descuento opcional y el redondeo a dos decimales. Extraer una auxiliar tipada con TypeScript estricto, sin `any`, conservando el cálculo y la API pública.
  - **Verificación esperada:** ejecutar los tests actuales de `calcularTotal` y confirmar que siguen pasando; agregar un test solo si el refactor expone una regla que todavía no estaba cubierta. Informar cualquier diferencia observada en vez de cambiarla silenciosamente.

## Restricciones:
- Definí explícitamente qué se considera comportamiento observable antes de refactorizar: entradas y salidas, errores, efectos secundarios, contrato HTTP o consultas, según el área.
- No cambies el comportamiento, nombres públicos, contratos documentados ni reglas del dominio como parte del refactor. Si descubrís un defecto, describilo y separá ese arreglo del refactor solicitado.
- Mantené los tests actuales en verde; agregá o ajustá cobertura únicamente para hacer explícita la equivalencia o proteger un caso necesario.
- Respetá TypeScript estricto sin `any`, nombres del dominio en español y consultas parametrizadas. No leas ni modifiques archivos `.env`.
- No agregues dependencias sin avisar ni modifiques archivos fuera del alcance aprobado.

## Formato:
1. Declarà los criterios de refactor y el comportamiento que se preservará.
2. Resumí la estructura actual y los archivos de tests revisados.
3. Aplicá el refactor en pasos pequeños, manteniendo el contrato y el comportamiento.
4. Informá archivos modificados, tests ejecutados y resultado; señalá cualquier diferencia o limitación de verificación.
