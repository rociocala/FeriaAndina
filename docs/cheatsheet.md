# Cheatsheet de desarrollo · Feria Andina

## Preparar y verificar

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run check
```

## Demo local

En dos terminales, desde la raíz:

```sh
npm run dev:api
```

```sh
npm run dev:web
```

Abrí `http://localhost:5173`. Sin configuración de PostgreSQL, el API usa los datos demo en `pg-mem`.

## Endpoints

| Método y ruta | Uso |
|---|---|
| `GET /productos?cooperativaId=1` | Lista productos y stock de la cooperativa. |
| `POST /pedidos` | Crea un pedido y actualiza stock. Un stock insuficiente responde `409`. |
| `GET /pedidos/:id` | Recupera el pedido y sus ítems. |
| `PATCH /pedidos/:id/estado` | Pasa el pedido a `preparado`; la repetición es idempotente. |

## Reglas del repositorio

- Seguir `AGENTS.md`: TypeScript estricto, sin `any`, y nombres del dominio en español.
- Parametrizar valores SQL (`$1`, `$2`, …); nunca concatenar entradas.
- Mantener CSS en CSS Modules y keys de listas con identificadores estables.
- No leer ni modificar `.env`; usar variables configuradas en el entorno del proceso.
- No sumar dependencias nuevas sin avisar y justificar su necesidad.
