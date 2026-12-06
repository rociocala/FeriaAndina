# Cheatsheet de desarrollo · Feria Andina

## Comandos

```sh
npm ci
npm run check          # TypeScript + ESLint + Vitest
npm run test:coverage  # Suite y reporte de cobertura
npm run dev:api        # Terminal 1
npm run dev:web        # Terminal 2
```

La demo usa `pg-mem` si no se configura PostgreSQL. Elegí una cooperativa e iniciá sesión con su contraseña de muestra: `quebrada-demo`, `puna-demo` o `valles-demo`. La API emite una cookie temporal `HttpOnly`; no muestra tokens en la terminal. Estas contraseñas son públicas y solo sirven para la demo local. Para PostgreSQL, configurá `FERIA_CLAVES_COOPERATIVAS` en el entorno seguro con pares `id:contraseña` separados por punto y coma. No reutilices valores de ejemplo.

## Endpoints y permisos

Las rutas protegidas usan la cookie de sesión de la cooperativa autenticada.

| Método y ruta | Resultado |
|---|---|
| `POST /auth/sesion` | Valida la contraseña y crea una sesión temporal en cookie `HttpOnly`. |
| `GET /auth/sesion` / `DELETE /auth/sesion` | Consulta la sesión activa / la cierra. |
| `GET /productos?cooperativaId=1&pagina=1` | Lista 20 productos como máximo; stock insuficiente en catálogo se ve como “Sin stock”. |
| `GET /pedidos` | Lista los pedidos de la cooperativa autenticada y sus ítems. |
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
