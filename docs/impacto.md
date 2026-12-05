# Impacto de la IA en el proceso

Las métricas siguientes cuentan evidencia observable en el repositorio. No se registraron tiempos manuales comparables, así que no se atribuyen ahorros de horas.

| Tarea medida | Métrica observada | Evidencia | Impacto observado |
|---|---|---|---|
| Diseño del modelo de pedidos | 4 entidades y 1 regla de cooperativa única | `docs/api-pedidos.md` | La IA ayudó a estructurar relaciones; la regla del equipo quedó explícita para revisión. |
| Contrato REST | 3 rutas de pedidos y 8 filas de validación por endpoint/caso | `docs/api-pedidos.md` | Se pudo contrastar los códigos HTTP con las reglas del MVP. |
| Catálogo de productos | 4 tests de ruta; 4 tests de `TarjetaProducto` | `api/src/rutas/productos.routes.test.ts`, `web/src/catalogo/TarjetaProducto.test.tsx` | Las revisiones cubrieron errores de API y el estado sin stock. |
| Cálculo del carrito | 3 tests para vacío, descuento y cantidad negativa | `web/src/carrito/calcularTotal.test.ts` | Las reglas de total quedaron separadas del componente. |
| Flujo de pedido | 5 tests de integración del API y 2 tests del flujo visual | `api/src/rutas/pedidos.routes.test.ts`, `web/src/App.test.tsx` | La base en memoria permitió verificar descuento de stock y `409` con consultas reales; la UI muestra el error y refresca el catálogo. |

## Límites

- Estas mediciones son conteos de artefactos y tests, no una comparación cronometrada entre trabajo manual y asistido por IA.
- El pipeline puede comprobar tipos, estilo y tests, pero las reglas de negocio, el acceso a producción y la decisión de publicar siguen requiriendo revisión del equipo.
