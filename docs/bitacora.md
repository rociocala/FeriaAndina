# Bitácora · Tarea 6 · Feria Andina

## Decisiones de implementación

- Se inspeccionó el repositorio antes de implementar. El proyecto usa un único `package.json` en la raíz y `crearApp(baseDatos)`; no existen manifiestos separados en `api/` y `web/`.
- Se conservó la inyección actual de `BaseDatos` para que `GET /productos` y las rutas de pedidos usen la misma conexión.
- Se agregó `pg-mem` para pruebas y demo, y `pg` más sus tipos para conectar con PostgreSQL configurado. Esas dependencias se incorporaron con autorización.
- El estado compartido del carrito vive en Redux. El total se calcula al renderizar mediante `calcularTotal`, sin almacenarlo como dato derivado.
- Las consultas usan parámetros. El servicio suma cantidades repetidas por producto, valida pertenencia a una sola cooperativa y descuenta stock dentro de una transacción.

## Revisión de la IA

- **🟡 Ajustada:** el primer prompt suponía manifiestos separados y rutas frontend/backend ya creadas. Se verificó la raíz real (`package.json`, `api/src/app.ts`, `web/`) y se adaptó la implementación al paquete único y a los archivos existentes.
- **🟢 Aceptada:** compartir la misma `BaseDatos` entre catálogo y pedidos. Los tests Supertest con `pg-mem` comprueban el descuento de stock y el `409`.
- **🟢 Aceptada:** sumar líneas repetidas por producto antes de comparar el stock. El test de integración combina cantidades y verifica que no se modifique stock si la suma excede el disponible.
- **🟡 Ajustada:** la IA no propuso control de acceso; la revisión humana detectó acceso cruzado. El test falló antes (200 en vez de 401); tras agregar tokens Bearer por cooperativa, 27/27 tests pasaron y las rutas de pedidos filtran por cooperativa.
- **🟢 Aceptada:** extraer la suma de cantidades y el parseo del ID como dos refactors independientes; la suite de pedidos pasó 10/10 después de cada commit.
- **🔴 Descartada:** devolver detalles SQL al cliente para facilitar depuración. Las rutas conservan errores genéricos; el test confirma que no exponen el mensaje interno.
- **No afirmado:** no se registran PR ni corrida verde de Actions en `main`, porque no se publicaron cambios desde esta sesión.

## Verificación

- `npm run check`: pasó en la rama final; incluye TypeScript, ESLint y 27/27 tests distribuidos en 5 archivos.
- `npm run test:coverage`: 27/27 tests; 82.25% statements, 69.44% branches, 86.9% functions y 82.7% lines.
- `npm audit`: 0 vulnerabilidades.
- `npx vite build --config web/vite.config.ts`: pasó.
- Smoke test del servidor en modo demo: `GET /productos` devolvió 3 productos; `POST /pedidos` creó el pedido 1 y bajó el stock de 12 a 10; una nueva solicitud por 30 unidades respondió `409`.
- `npm ci` en una copia limpia de `entrega/tarea-6` extraída con `git archive`: instaló 342 paquetes y reportó 0 vulnerabilidades; `npm run check` pasó con 27/27 tests, TypeScript y ESLint.
- Las ramas locales de entrega se separaron por tarea. La rama final `entrega/tarea-6` incluye el MVP, los fixes de autorización y los commits de refactor con mensajes Conventional Commits. GitHub Actions no se ejecutó desde esta sesión: no hay enlace de corrida ni evidencia de pipeline verde en `main`.
- La prueba negativa de autorización falló antes del fix (200 en vez de 401) y pasó después. Las pruebas también verifican que una cooperativa no lea ni cambie pedidos de otra.
