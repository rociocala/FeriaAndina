# Bitácora M5 · Feria Andina se verifica sola

## README

- **Qué falló al seguirlo en limpio:** pendiente de la verificación con `npm ci` en un directorio limpio.
- **Qué corregí:** el repositorio no tiene `.env.example`; README documenta solo comandos disponibles y deja explícito que pedidos están documentados, no implementados.

## OpenAPI

- **Diferencias que encontró la comparación:** `GET /productos` existe y recibe `cooperativaId` por query. `POST /pedidos`, `GET /pedidos/:id` y `PATCH /pedidos/:id/estado` figuran en el contrato, pero no tienen rutas implementadas.

## PR y versión

- **PR:** pendiente de crear.
- **Versión:** `1.0.1`, patch SemVer porque esta entrega agrega documentación y automatización sin cambiar el contrato implementado.

## Pipeline

- **Corrida en rojo:** pendiente; se registrará el enlace y el test roto cuando corra en GitHub Actions.
- **Corrida en verde:** pendiente; se registrará el enlace después de restaurar el test.

## Automatizaciones

| Tarea | Script o IA | Por qué |
|---|---|---|
| Ejecutar lint y tests localmente | `npm run check` | Repetir las comprobaciones del pipeline con un solo comando. |
| Redactar una descripción de PR | `/describir-pr` (`.github/prompts/describir-pr.prompt.md`) | Reutilizar una plantilla basada en el diff sin inventar resultados. |

- **Lo que decidí no automatizar:** decisiones de acceso a datos y publicación de releases; requieren revisión humana.
