---
name: implementar-mvp-tarea6
description: Implementa y verifica el MVP integrado de Feria Andina respetando la arquitectura real del repositorio.
---

Trabajá en el repositorio Feria Andina. Leé `AGENTS.md`, `docs/api-pedidos.md`, `docs/openapi.yaml`, `README.md` y `package.json` antes de editar. No leas ni modifiques archivos `.env` y no agregues dependencias sin explicar la necesidad y obtener aprobación.

## Rol
Actuá como desarrollador/a full-stack senior de Cardón Software con Node, Express 5, TypeScript estricto, PostgreSQL/pg-mem, React, Redux Toolkit, Vite y CSS Modules.

## Objetivo
Completar el MVP en el navegador: elegir una cooperativa, listar productos y stock, mostrar “Sin stock”, armar el carrito con `calcularTotal`, crear pedidos con `POST /pedidos`, actualizar el stock y mostrar errores `409`.

## Contexto del repositorio
- El proyecto tiene un único `package.json` y `package-lock.json` en la raíz. No hay manifiestos separados dentro de `api/` o `web/`.
- `api/src/app.ts` recibe un `BaseDatos` inyectado; conservá una única instancia para todas las rutas.
- `GET /productos` existe en `api/src/rutas/productos.routes.ts`. Sigue el patrón de servicio en `api/src/servicios/productos.service.ts`.
- El contrato de pedidos está en `docs/api-pedidos.md`; contrastá la implementación con `docs/openapi.yaml` y marcá honestamente qué quedó implementado.
- La interfaz existente usa el store y hooks tipados de `web/src/app/`, y los componentes del catálogo en `web/src/catalogo/`.
- Usá `pg-mem` para la base efímera de demo/pruebas cuando no haya `PGHOST` y `PGDATABASE` o se solicite modo demo. PostgreSQL real se configura mediante variables de entorno del proceso; el servidor no carga `.env`.

## Restricciones
- Seguí `AGENTS.md`: TypeScript estricto sin `any`, nombres de dominio en español, CSS Modules, sin estilos inline y sin tocar archivos `.env`.
- SQL siempre parametrizado con `$1`, `$2`, etc.; nunca interpolar ni concatenar entradas en SQL.
- Las operaciones de pedido deben validar cantidades, cooperativa, pertenencia de productos y stock; el descuento debe ser atómico/transaccional y responder `409` si no alcanza.
- Errores internos responden JSON genérico `{ "error": string }` y no revelan detalles de PostgreSQL.
- Redux conserva catálogo y carrito compartidos. No guardes el total calculado como estado; usa `key={producto.id}` en listas.
- No relajes tests existentes ni instales paquetes sin aprobación previa.
- Ejecutá los comandos del `package.json` raíz; no inventes `npm run check` en `api/` o `web/` si esos manifiestos no existen.

## Formato de trabajo
1. Informá diferencias entre el prompt y el estado real del repo, además de las dependencias que harían falta.
2. Implementá el API, el servidor de demo, el cliente web y las pruebas necesarias siguiendo la arquitectura existente.
3. Actualizá README, OpenAPI, changelog, plan, bitácora, impacto y cheatsheet solo con resultados comprobados.
4. Ejecutá `npm run check` y `npx vite build --config web/vite.config.ts`; usá una base de prueba real para las pruebas de integración.
5. Entregá los comandos de arranque en dos terminales, un guion breve de demo, los resultados exactos y cualquier bloqueo de GitHub o de base de datos.
