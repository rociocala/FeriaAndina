# Plan del MVP · Feria Andina

## Alcance funcional

| Requisito | Resultado en el MVP | Verificación |
|---|---|---|
| RF1 · Elegir cooperativa | Selector con Quebrada, Puna y Valles. Cada cooperativa inicia sesión con contraseña; cambiar de cooperativa cierra la sesión y vacía el carrito. | Pruebas de inicio/cierre de sesión, flujo de `App` y autorización de rutas. |
| RF2 · Consultar catálogo | `GET /productos?cooperativaId=<id>&pagina=<n>` lista hasta 20 productos; stock cero muestra “Sin stock”. | Tests de ruta, paginación y `TarjetaProducto`. |
| RF3 · Armar carrito | Redux Toolkit mantiene productos y cantidades; el total se calcula con `calcularTotal` y no se persiste como estado derivado. | Tests de `calcularTotal` y flujo de `App`. |
| RF4 · Confirmar pedido | `POST /pedidos` recibe cooperativa e ítems; valida IDs, cantidades, acceso y pertenencia de cada producto. | Tests de integración con `pg-mem` y Supertest. |
| RF5 · Controlar stock | El descuento se realiza en transacción; falta de stock devuelve `409` y la operación revierte los cambios. | Tests de integración para descuento, duplicados, límites 9/10/11 y `409`. |

## Arquitectura

- `api/src/app.ts` recibe un adaptador `BaseDatos`, comparte la conexión entre rutas y registra JSON.
- `api/src/middleware/autenticacion.ts` crea sesiones temporales desde claves por cooperativa y valida una cookie `HttpOnly`; los pedidos se consultan y actualizan dentro del ámbito de su propietaria.
- `api/src/rutas/sesion.routes.ts` valida credenciales, emite y revoca sesiones; `api/src/rutas/pedidos.routes.ts` lista los pedidos recibidos de la cooperativa autenticada.
- `api/src/demoDb.ts` crea la base efímera sembrada para la demo; `api/src/baseDatosPostgres.ts` conecta con PostgreSQL real.
- `api/src/servicios/pedidos.service.ts` aplica reglas de dominio y usa transacción para crear pedidos y actualizar stock.
- `web/src/app/store.ts` mantiene los slices tipados de catálogo y carrito.
- `web/src/App.tsx` conecta selector, inicio de sesión, catálogo paginado, carrito, pedidos recibidos y confirmación; los estilos viven en CSS Modules.
- `web/vite.config.ts` reenvía `/auth`, `/productos` y `/pedidos` a Express.

## Comandos

```sh
npm ci
npm run check
npm run dev:api
npm run dev:web
```

La API usa `pg-mem` cuando faltan `PGHOST` o `PGDATABASE`, o cuando `FERIA_MODO_DEMO=true`. Si conecta a PostgreSQL, inicializa las tablas y agrega las filas de ejemplo ausentes sin sobrescribir las existentes.

## Riesgos y decisiones pendientes

- El modo de demo pierde pedidos al reiniciar, porque la base vive en memoria.
- Las contraseñas de demo son públicas y solo sirven para demostración. Las sesiones viven en memoria durante dos horas y se invalidan al reiniciar la API; producción requiere almacenamiento y rotación de credenciales en un gestor de secretos adecuado.
- La inicialización de PostgreSQL añade datos de muestra con IDs 1 a 6 cuando no existen; revisar ese comportamiento antes de conectar una base compartida o de producción.
- La verificación local no equivale a una corrida de GitHub Actions; la rama debe integrarse y ejecutarse en `main` para completar la entrega del pipeline.
