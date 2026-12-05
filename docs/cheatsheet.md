# Cheatsheet de desarrollo · Feria Andina

## Comandos

```sh
npm ci
npm run check          # TypeScript + ESLint + Vitest
npm run test:coverage  # Suite y reporte de cobertura
npm run dev:api        # Terminal 1
npm run dev:web        # Terminal 2
```

La demo usa `pg-mem` si no se configura PostgreSQL. En la terminal de la API aparecen tokens temporales por cooperativa; elegí esa cooperativa en la web y pegá el token en el campo de acceso. Para PostgreSQL, configura `FERIA_TOKENS_COOPERATIVAS` con pares `id:token` del entorno. No reutilices los valores de ejemplo.

## Endpoints y permisos

Todas las rutas requieren `Authorization: Bearer <token>` de la cooperativa propietaria.

| Método y ruta | Resultado |
|---|---|
| `GET /productos?cooperativaId=1&pagina=1` | Lista 20 productos como máximo; stock insuficiente en catálogo se ve como “Sin stock”. |
| `POST /pedidos` | Crea un pedido y descuenta stock en una transacción; falta de stock devuelve 409. |
| `GET /pedidos/:id` | Lee un pedido propio; pedidos ajenos responden 404. |
| `PATCH /pedidos/:id/estado` | Pasa a `preparado`; repetirlo es idempotente. |

## Biblioteca de IA

- `nuevo-endpoint`: seguir contrato y estilo API, sumar tests Supertest.
- `debug-error`: usar stack trace, causa raíz y test de regresión rojo/verde.
- `refactor-seguro`: cambio pequeño, sin alterar comportamiento; conservar tests.
- `/describir-pr`: `.github/prompts/describir-pr.prompt.md` redacta resumen, motivo, pruebas y riesgos usando evidencia.

## Reglas y errores típicos

- Seguí `AGENTS.md`: TypeScript estricto, sin `any`, nombres de dominio en español.
- Parametrizá SQL con `$1`, `$2`; no interpolar valores. No expongas errores de PostgreSQL.
- Mantené el estado compartido en Redux, estilos en CSS Modules y keys con IDs.
- Nunca leer ni modificar `.env`; no agregar dependencias sin justificar y avisar.
- Errores frecuentes de IA: endpoints documentados pero no implementados; SQL concatenado; `as any`; listas con índice como key; test que solo prueba el caso feliz; afirmar un PR o pipeline sin enlace real.
