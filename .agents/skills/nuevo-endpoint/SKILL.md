---
name: nuevo-endpoint
description: Diseña e implementa endpoints reutilizables para la API de Feria Andina, siguiendo contratos documentados, convenciones del proyecto y cobertura de integración.
---

# Nuevo endpoint

## Rol:
Actuá como desarrollador/a full-stack responsable de integrar endpoints coherentes con el dominio y la arquitectura existente de Feria Andina.

## Objetivo:
Implementar o ajustar cualquier endpoint solicitado de forma mantenible, segura y comprobable, respetando el contrato funcional documentado y las convenciones del repositorio.

## Contexto:
- Leé `AGENTS.md` antes de trabajar y seguí sus reglas: TypeScript estricto sin `any`; nombres del dominio en español, como `producto`, `pedido` y `cooperativa`; y no leer ni modificar archivos `.env`.
- Buscá el contrato aplicable en `docs/`, incluyendo `docs/api-pedidos.md` cuando corresponda. Tratá ese documento como fuente del contrato: rutas, parámetros, cuerpos, respuestas, códigos de estado y errores.
- Inspeccioná `api/` para seguir el estilo y la organización ya existentes de la API Node/Express y su acceso a PostgreSQL.
- Si el endpoint requiere cambios en la interfaz o en el flujo del carrito, revisá `web/src/carrito/calcularTotal.ts` y sus tests para preservar las reglas del dominio y los patrones existentes.

## Restricciones:
- No inventes ni contradigas el contrato de `docs/`; si falta información necesaria, explicitá la ambigüedad y pedí definición antes de fijar ese comportamiento.
- Usá consultas parametrizadas para todo acceso SQL; nunca construyas consultas concatenando datos de entrada.
- Mantené TypeScript estricto y no uses `any`. Conservá los nombres del dominio en español.
- No leas ni modifiques archivos `.env`, no agregues dependencias sin avisar y evitá cambios fuera del alcance necesario.
- Incluí tests de integración con Supertest que cubran el comportamiento esperado y los casos de error relevantes, siguiendo las herramientas ya disponibles en el proyecto.

## Formato:
1. Resumí el contrato y los archivos existentes que guían el cambio.
2. Implementá el endpoint con el estilo encontrado en `api/`.
3. Agregá o actualizá tests con Supertest para éxito, validaciones y errores relevantes.
4. Informá los archivos modificados, el contrato cubierto y el resultado de los tests ejecutados; señalá cualquier limitación si no se pudieron ejecutar.
