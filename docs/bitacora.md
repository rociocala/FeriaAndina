# Bitácora · Tarea 6 · Feria Andina

## Decisiones de implementación

- Se inspeccionó el repositorio antes de implementar. El proyecto usa un único `package.json` en la raíz y `crearApp(baseDatos)`; no existen manifiestos separados en `api/` y `web/`.
- Se conservó la inyección actual de `BaseDatos` para que `GET /productos` y las rutas de pedidos usen la misma conexión.
- Se agregó `pg-mem` para pruebas y demo, y `pg` más sus tipos para conectar con PostgreSQL configurado. Esas dependencias se incorporaron con autorización.
- El estado compartido del carrito vive en Redux. El total se calcula al renderizar mediante `calcularTotal`, sin almacenarlo como dato derivado.
- Las consultas usan parámetros. El servicio suma cantidades repetidas por producto, valida pertenencia a una sola cooperativa y descuenta stock dentro de una transacción.

## Revisión de la IA

- Se corrigió el contexto inicial del prompt: el repositorio real no tenía `POST /pedidos`, `index.html`, `main.tsx`, Vite config ni scripts separados; tampoco había `pg-mem` declarado.
- Los primeros tests expusieron una incompatibilidad en el cálculo de stock de `pg-mem`; se reprodujo a nivel del servicio y se validó una actualización con casts explícitos y condición atómica.
- Se conservaron errores JSON genéricos para fallos internos; los errores SQL no se envían al cliente.

## Verificación

- `npm run check`: pasó; incluye TypeScript, ESLint y 18/18 tests distribuidos en 5 archivos.
- `npx vite build --config web/vite.config.ts`: pasó.
- Smoke test del servidor en modo demo: `GET /productos` devolvió 3 productos; `POST /pedidos` creó el pedido 1 y bajó el stock de 12 a 10; una nueva solicitud por 30 unidades respondió `409`.
- `npm ci` en una carpeta limpia extraída del commit con `git archive`: instaló 331 paquetes y reportó 0 vulnerabilidades; `npm run check` pasó con 18/18 tests.
- La rama `mvp` tiene un commit Conventional Commits. GitHub Actions no se ejecutó: la rama no se publicó ni se abrió un PR, por lo que no hay enlace de corrida ni evidencia de pipeline verde en `main`.
