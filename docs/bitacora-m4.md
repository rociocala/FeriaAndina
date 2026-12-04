# Bitácora M4 · Calidad antes del deploy

## Tests y casos borde

- **Regla elegida:** con stock cero, `TarjetaProducto` muestra “Sin stock” y oculta el precio; con stock, muestra precio y cantidad.
- **Casos borde revisados:** ✅ stock cero, stock positivo y precio cero cubiertos por tests. ✅ La prueba de ruptura mostró precio con stock cero y el test falló por encontrarlo. ❌ Los límites de stock 9, 10 y 11, el `409` por falta de stock y los descuentos quedaron como propuestas; no hay lógica de pedidos o descuentos implementada para probarlos.
- **Qué mostró la cobertura:** la suite terminó con 7 tests en verde: 3 de `TarjetaProducto` y 4 de `GET /productos`. Los tests del endpoint usan un adaptador de base de datos de prueba; no prueban consultas contra PostgreSQL real ni el flujo de pedidos.

## Refactor y code smells

| Smell | Archivo | Commit |
|---|---|---|
| Presentación de productos duplicada entre catálogo y tarjeta | `web/src/catalogo/Catalogo.tsx` | Sin commit; el catálogo ahora renderiza `TarjetaProducto`. |
| Cast inseguro en el test del servicio | `api/src/rutas/productos.routes.test.ts` | Sin commit; se reemplazó por datos `unknown` normalizados en el servicio. |
| Dos consultas secuenciales para listar productos | `api/src/servicios/productos.service.ts` | Pendiente; no se refactorizó. |

## Code review y seguridad

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| `Catalogo` duplicaba la presentación de la tarjeta. | Aceptado y aplicado. | Centraliza la regla de stock y precio en `TarjetaProducto`. |
| El test usaba `as unknown as`. | Aceptado y corregido. | El mock devuelve filas `unknown`; el servicio verifica su forma antes de normalizarlas. |
| La carga del catálogo acepta la respuesta HTTP con un cast a `Producto[]`. | Pendiente. | Falta validar en ejecución la respuesta recibida antes de guardarla en Redux. |
| El endpoint no comprueba autorización sobre la cooperativa. | Riesgo pendiente de definición. | No hay autenticación ni reglas de acceso implementadas en este MVP. |

- **Mi observación:** las consultas usan parámetros `$1` y la ruta no devuelve mensajes internos de PostgreSQL. `.gitignore` excluye secretos locales, pero no quita del seguimiento archivos ya versionados. Antes del deploy hay que definir control de acceso a productos y pedidos.
- **npm audit:** durante `npm install` informó 0 vulnerabilidades.
- **Vulnerabilidad corregida:** ninguna reportada; categoría OWASP: no aplica.
- **Test que lo demuestra:** no hay un test dedicado contra inyección SQL ni control de acceso. Los tests actuales verifican respuestas HTTP con una base de datos simulada; no prueban esas protecciones contra PostgreSQL real.

## Aprendizajes clave

- Revisar imports, tipos y límites reales del repositorio evita aceptar supuestos de la IA como hechos.
- Una prueba de ruptura debe cambiar el comportamiento con código válido; así se comprobó que el test detecta el precio cuando no hay stock.
- SQL parametrizado y `.gitignore` reducen riesgos, pero el acceso autorizado y la prueba con PostgreSQL necesitan cobertura propia antes del deploy.
