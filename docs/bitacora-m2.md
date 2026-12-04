# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Codex (en VS Code)

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt: pedí definir las entidades Cooperativa, Producto, Pedido e ItemPedido y la regla de una sola cooperativa.
- Qué revisé: que cada pedido sea de una sola cooperativa y que estuvieran los campos clave.
- Qué corregí y por qué: aseguré que no faltara la columna Relación en la tabla para dejar claras las asociaciones entre entidades.

### Paso 2 · Contrato de endpoints
- Prompt: pedí la tabla con POST /pedidos, GET /pedidos/:id y PATCH /pedidos/:id/estado, sus datos y códigos HTTP.
- Qué revisé: que las respuestas y errores (400, 404, 409) coincidieran con el MVP.
- Qué corregí y por qué: unifiqué los criterios de error para que todo el equipo espere el mismo formato { error }.

### Paso 3 · Estructura en Express
- Prompt: pedí organizar api/src/ en rutas, validaciones, controladores y servicios.
- Qué revisé: que los nombres de archivos fueran claros, en español y respetaran AGENTS.md.
- Qué corregí y por qué: mantuve una estructura simple y separada por responsabilidad para facilitar el trabajo en equipo.

### Paso 4 · Validaciones y errores
- Prompt: pedí detallar validaciones por endpoint, dónde se revisan y qué código devuelven, más la regla de estados.
- Qué revisé: la diferencia entre validaciones (400) y reglas de negocio en servicio (404, 400 por cooperativa, 409 por stock).
- Qué corregí y por qué: dejé asentado que si un producto se repite en items se suma su cantidad y que PATCH a preparado es idempotente (200), mientras que volver a pendiente da 400.

## Una decisión que tomó el equipo (y no la IA)
El equipo definió que el pedido nace en pendiente, que PATCH /pedidos/:id/estado lo pasa a preparado (devolviendo 200 si se repite y 400 si se intenta volver a pendiente) y que cada pedido pertenece a una sola cooperativa.

## Qué skill usaría más y por qué
Usaría más nuevo-endpoint porque ahora toca implementar GET /productos y los endpoints de pedidos respetando el contrato de docs/api-pedidos.md, las validaciones y los tests con Supertest.
