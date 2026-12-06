# Feria Andina

MVP del equipo Cardón Software para explorar el catálogo de cooperativas andinas y crear pedidos con control de stock.

## Requisitos

- Node.js 24 (incluye soporte para ejecutar TypeScript directamente en el servidor de demo).
- npm incluido con Node.js.

## Preparar el proyecto

Desde la raíz del repositorio:

```sh
npm ci
```

## Comandos

```sh
npm test        # Ejecuta Vitest en modo de una sola corrida
npm run test:coverage # Tests con reporte de cobertura
npm run lint    # Revisa TypeScript y JavaScript con ESLint
npm run typecheck # Comprueba tipos con TypeScript
npm run check   # Ejecuta TypeScript, lint y tests
npm run test:watch
```

## Levantar la demo

Instalá dependencias una vez desde la raíz con `npm ci`. Luego usá dos terminales:

Terminal 1, API (inicia en modo demo en memoria si no se configura PostgreSQL):

```sh
npm run dev:api
```

Terminal 2, interfaz:

```sh
npm run dev:web
```

Abrí http://localhost:5173. Vite envía `/auth`, `/productos` y `/pedidos` al servidor de la API en `http://localhost:3000`. La demo incluye las cooperativas Quebrada, Puna y Valles; Quinoa real permite ver el estado sin stock.

En modo demo, elegí una cooperativa e iniciá sesión con su contraseña de muestra: `quebrada-demo`, `puna-demo` o `valles-demo`. La contraseña solo se usa para iniciar sesión; el servidor crea una sesión temporal y la guarda en una cookie `HttpOnly`, que la interfaz administra sin mostrar ni copiar tokens. Las contraseñas de demo son públicas y sirven solo para pruebas locales, no para producción. Al cambiar de cooperativa se cierra la sesión y se vacía el carrito.

En modo PostgreSQL, configurá `FERIA_CLAVES_COOPERATIVAS` como pares `id:contraseña` separados por punto y coma, por ejemplo `1:clave-propia-uno;2:clave-propia-dos`. Usá secretos distintos y guardalos en el entorno seguro del servidor; no reutilices los valores ficticios de `.env.example`.

Para conectar PostgreSQL se pueden definir `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` y `PGPASSWORD` en el entorno del proceso. Si están configurados `PGHOST` y `PGDATABASE`, la API usa PostgreSQL salvo que `FERIA_MODO_DEMO=true`. El servidor no carga archivos `.env`; [.env.example](.env.example) enumera valores ficticios para orientar la configuración local. La base PostgreSQL debe tener el esquema descrito en [docs/api-pedidos.md](docs/api-pedidos.md) y datos cargados.

## Estado del MVP

- `POST /auth/sesion` valida la contraseña de una cooperativa y crea una sesión temporal.
- `GET /auth/sesion` informa la cooperativa de la sesión activa; `DELETE /auth/sesion` la cierra.
- `GET /productos?cooperativaId=<id>&pagina=<n>` lista productos y stock, en páginas de hasta 20.
- `GET /pedidos` lista los pedidos de la cooperativa autenticada, con ítems y estado.
- `POST /pedidos` valida la cooperativa y sus productos, descuenta stock dentro de una transacción y responde `409` si no alcanza.
- `GET /pedidos/:id` devuelve el pedido y sus ítems.
- `PATCH /pedidos/:id/estado` permite pasar a `preparado`; repetirlo es idempotente.
- Las rutas protegidas usan una cookie de sesión `HttpOnly`, `SameSite=Strict` y con vencimiento de dos horas. La API rechaza consultas o modificaciones cruzadas; los pedidos de otras cooperativas responden `404`.
- El contrato completo está en [docs/api-pedidos.md](docs/api-pedidos.md) y [docs/openapi.yaml](docs/openapi.yaml).

## Organización

- `api/src/`: aplicación Express, rutas y servicios, adaptadores PostgreSQL/pg-mem y validaciones.
- `web/src/app/`: store y hooks tipados de Redux.
- `web/src/catalogo/`: slice Redux, catálogo y tarjetas de productos.
- `web/src/carrito/`: cálculo de total y estado compartido del carrito.
- `docs/`: contrato API y bitácoras del proyecto.
- `.github/workflows/`: verificación automática en pull requests.
- `.github/prompts/`: prompts reutilizables para GitHub Copilot.
- `.agents/skills/`: skills reutilizables para agentes.

## Verificación limpia

En un checkout limpio, ejecuta `npm ci` y luego `npm run check`. El workflow de GitHub ejecuta esos pasos por separado en cada pull request hacia `main`.


## Prompt reutilizable

En VS Code con GitHub Copilot Chat, invoca `/describir-pr` para preparar el título y la descripción del PR. Los prompt files del repositorio se habilitan mediante `.vscode/settings.json`.
