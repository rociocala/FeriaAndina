# Feria Andina

Base de trabajo del equipo Cardón Software para el catálogo y la API de Feria Andina.

## Requisitos

- Node.js 24 o compatible con las dependencias fijadas en `package-lock.json`.
- npm incluido con Node.js.

## Preparar el proyecto

Desde la raíz del repositorio:

```sh
npm ci
```

## Comandos

```sh
npm test        # Ejecuta Vitest en modo de una sola corrida
npm run lint    # Revisa TypeScript y JavaScript con ESLint
npm run check   # Ejecuta lint y tests
npm run test:watch
```

## Estado actual

- `GET /productos?cooperativaId=<id>` está implementado. La app Express se construye con `crearApp(baseDatos)`, que recibe un adaptador de base de datos. El repositorio todavía no incluye un pool PostgreSQL ni un servidor de arranque listo para producción.
- Los contratos `POST /pedidos`, `GET /pedidos/:id` y `PATCH /pedidos/:id/estado` están descritos en [docs/api-pedidos.md](docs/api-pedidos.md), pero sus rutas y servicios todavía no están implementados.
- El contrato OpenAPI está en [docs/openapi.yaml](docs/openapi.yaml); allí se indica qué operaciones están implementadas y cuáles solo documentadas.
- No existe `.env.example` ni se requieren variables de entorno para los comandos actuales. No crees ni compartas un `.env`.

## Organización

- `api/src/`: aplicación Express, ruta de productos, validación, servicio y adaptador tipado de base de datos.
- `web/src/app/`: store y hooks tipados de Redux.
- `web/src/catalogo/`: slice Redux, catálogo y tarjetas de productos.
- `docs/`: contrato API y bitácoras del proyecto.
- `.github/workflows/`: verificación automática en pull requests.
- `.github/prompts/`: prompts reutilizables para GitHub Copilot.
- `.agents/skills/`: skills reutilizables para agentes.

## Verificación limpia

En un checkout limpio, ejecuta `npm ci` y luego `npm run check`. El workflow de GitHub ejecuta esos pasos por separado en cada pull request hacia `main`.


## Prompt reutilizable

En VS Code con GitHub Copilot Chat, invoca `/describir-pr` para preparar el título y la descripción del PR. Los prompt files del repositorio se habilitan mediante `.vscode/settings.json`.
