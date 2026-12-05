# API de productos

## `GET /productos`

Lista los productos de una cooperativa con páginas de hasta 20 resultados.

| Parámetro | Ubicación | Requerido | Regla |
|---|---|---:|---|
| `cooperativaId` | Query | Sí | Entero positivo. |
| `pagina` | Query | No | Entero positivo; por defecto es `1`. |

La respuesta `200` es una lista con los campos que consume el catálogo: `id`, `cooperativaId`, `nombre`, `precio` y `stock`. Si un parámetro no es válido, responde `400` con `{ "error": string }`. Si la cooperativa no existe, responde `404`; los errores internos responden `500` sin detalles de PostgreSQL.

La consulta limita los resultados a 20 y calcula el desplazamiento con parámetros SQL.
