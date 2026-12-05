# Bitácora M4 · Calidad antes del deploy

## Tests

- **Regla elegida:** al confirmar un pedido, el stock no puede quedar negativo y cada cooperativa solo puede consultar o modificar sus propios datos.
- **Casos borde validados:** ✅ cantidades 9, 10 y 11 ante stock 10; ✅ líneas repetidas se suman; ✅ pedido inválido devuelve 400; ✅ falta de stock devuelve 409 sin descontar; ✅ token ausente da 401 y acceso cruzado queda bloqueado.
- **Prueba de ruptura:** antes del fix, el test de petición anónima esperaba 401 y recibió 200. Después de agregar autenticación por token, pasó junto con los tests de acceso cruzado.
- **Qué mostró la cobertura:** `npm run test:coverage` pasó con 27/27 tests en 5 archivos: 82.25% de statements, 69.44% de branches, 86.9% de funciones y 82.7% de líneas. Los casos restantes se concentran en ramas de error y estados alternativos de Redux/UI.

## Refactors

| Smell | Archivo | Commit |
|---|---|---|
| Acumulación de cantidades mezclada con creación del pedido | `api/src/servicios/pedidos.service.ts` | `c6d2acc` |
| Lectura y validación duplicada del ID de ruta | `api/src/controladores/pedidos.controller.ts` | `b38a336` |

Ambos commits mantuvieron la integración de pedidos en verde (10/10 tests después de cada cambio).

## Code review (PR: no disponible; revisión local de la rama `entrega/tarea-4`)

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| Las cantidades repetidas del mismo producto deben sumarse antes de validar stock. | 🟢 Correcto | La integración comprueba que dos líneas cuya suma supera el stock responden 409 y no descuentan unidades. |
| Los endpoints necesitan validar que la cooperativa autenticada sea propietaria del catálogo y pedido. | 🟢 Correcto | El test de regresión reprodujo el acceso anónimo y los tests verifican acceso cruzado. |
| La regla de estado admite volver a `pendiente`. | 🔴 Incorrecto | El contrato del proyecto limita el cambio a `preparado`; volver a `pendiente` devuelve 400. |

- **Mi observación:** la propiedad debe estar en la consulta SQL de lectura/actualización del pedido, no solo en una comprobación de UI. Se aplicó el filtro por cooperativa en ambas operaciones.

## Seguridad

- **npm audit:** `npm audit` terminó con 0 vulnerabilidades.
- **Vulnerabilidad corregida:** falta de control de acceso a objetos por cooperativa, OWASP Top 10:2025 A01 Broken Access Control.
- **Test que lo demuestra:** `rechaza una consulta sin identidad autenticada` falló antes (recibió 200, esperaba 401) y pasó luego; pruebas adicionales bloquean catálogo y pedidos cruzados.
- **Secretos:** el escaneo de archivos versionados no encontró patrones comunes de tokens o claves privadas; `.env` no está versionado (sí está `.env.example`). Se usan tokens aleatorios en la demo local y pares de tokens configurados por entorno para PostgreSQL. No se leen archivos `.env`.
