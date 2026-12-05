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

Abrí http://localhost:5173. Vite envía `/productos` y `/pedidos` al servidor de la API en `http://localhost:3000`. La demo incluye las cooperativas Quebrada, Puna y Valles; Quinoa real permite ver el estado sin stock.

Al iniciar en modo demo, la terminal de la API muestra un token aleatorio por cooperativa. Elegí la cooperativa en la interfaz y pegá el token correspondiente en “Token de acceso de la cooperativa”. Al cambiar de cooperativa, ingresá su token. En modo PostgreSQL, configurá `FERIA_TOKENS_COOPERATIVAS` como pares `id:token` separados por comas, por ejemplo con valores secretos propios; no reutilices los valores ficticios de `.env.example`.

Para conectar PostgreSQL se pueden definir `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` y `PGPASSWORD` en el entorno del proceso. Si están configurados `PGHOST` y `PGDATABASE`, la API usa PostgreSQL salvo que `FERIA_MODO_DEMO=true`. El servidor no carga archivos `.env`; [.env.example](.env.example) enumera valores ficticios para orientar la configuración local. La base PostgreSQL debe tener el esquema descrito en [docs/api-pedidos.md](docs/api-pedidos.md) y datos cargados.

## Estado del MVP

- `GET /productos?cooperativaId=<id>` lista productos y stock.
- `POST /pedidos` valida la cooperativa y sus productos, descuenta stock dentro de una transacción y responde `409` si no alcanza.
- `GET /pedidos/:id` devuelve el pedido y sus ítems.
- `PATCH /pedidos/:id/estado` permite pasar a `preparado`; repetirlo es idempotente.
- Todas las rutas requieren `Authorization: Bearer <token>` asociado a la cooperativa. La API rechaza consultas o modificaciones cruzadas; los pedidos de otras cooperativas responden `404`.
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
