# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada

Codex (en VS Code).

## Decisiones sobre el código de la IA

### 1. Paginación de `GET /productos`
- **Decisión:** 🟡 ajustar.
- **Por qué:** el primer endpoint filtraba por cooperativa, pero no respetaba el requisito de 20 productos por página ni validaba `pagina`.
- **Qué cambié:** agregué `pagina` positiva, predeterminada a `1`; `LIMIT 20` y el `OFFSET` se pasan como parámetros SQL. Agregué tests para página por defecto, página 2, cooperativa inválida y páginas inválidas.

### 2. Estado del catálogo en Redux
- **Decisión:** 🟢 aceptar.
- **Por qué:** productos, carga y error son datos compartidos entre catálogo y carrito.
- **Qué cambié:** mantuve `createAsyncThunk`, los hooks tipados y los estados `inicial`, `cargando`, `listo` y `error` en `catalogoSlice`.

### 3. Presentación de `TarjetaProducto`
- **Decisión:** 🟢 aceptar.
- **Por qué:** centraliza el precio, el stock y el estado “Sin stock” en un componente reutilizable.
- **Qué cambié:** mantuve CSS Modules, `key={producto.id}`, JSDoc y tests accesibles por rol o texto.

## Prueba de los tests

- Cambié temporalmente la condición de stock cero en `TarjetaProducto.tsx`. `npm test -- web/src/catalogo/TarjetaProducto.test.tsx` falló en el caso “muestra Sin stock y oculta el precio cuando el stock es cero”, porque ya no encontró el texto “Sin stock”. Restauré la condición original y repetí el test: 3/3 pasaron.
- `GET /productos` pasó 8 tests de Supertest: éxito, página predeterminada, página 2, cooperativa inválida, tres páginas inválidas, cooperativa inexistente y error interno genérico.

## Lo que sumaría al AGENTS.md

Documentaría que los endpoints paginados deben validar la página, usar un tamaño máximo fijo y parametrizar tanto `LIMIT` como `OFFSET`.
