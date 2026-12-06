# API de pedidos de Feria Andina

Contrato del MVP implementado para revisión del equipo. Las rutas protegidas usan la cookie de sesión `feria_sesion`, marcada `HttpOnly` y `SameSite=Strict`, con una duración de dos horas.

## 1. Modelo de datos

| Entidad | Campos principales | Relación |
|---|---|---|
| Cooperativa | `id`, `nombre` | Tiene muchos productos y puede recibir muchos pedidos. |
| Producto | `id`, `cooperativaId`, `nombre`, `precio`, `stock` | Pertenece a una cooperativa. |
| Pedido | `id`, `cooperativaId`, `estado` | Pertenece a una cooperativa y tiene uno o más ítems. |
| ItemPedido | `id`, `pedidoId`, `productoId`, `cantidad` | Vincula el pedido con un producto y guarda la cantidad solicitada. |

Cada pedido corresponde a una sola cooperativa. Todos sus productos deben pertenecer a esa cooperativa.

## 2. Contrato de endpoints

| Método y ruta | Datos de entrada | Respuesta exitosa | Errores |
|---|---|---|---|
| `POST /auth/sesion` | Cuerpo con `cooperativaId` y `contrasena` (entre 8 y 128 caracteres). | `200` con el `cooperativaId` y vencimiento; crea la cookie de sesión sin devolver el identificador de sesión en JSON. | `400` por datos inválidos. `401` por credenciales incorrectas. |
| `GET /auth/sesion` | Cookie de sesión activa. | `200` con el `cooperativaId` autenticado. | `401` si no hay una sesión válida. |
| `DELETE /auth/sesion` | Cookie de sesión, si existe. | `204`; revoca la sesión y borra la cookie. | — |
| `GET /productos?cooperativaId=:id&pagina=:pagina` | Cooperativa en query; `pagina` opcional, inicia en 1, con hasta 20 productos. | `200` con la página de productos. | `400` por parámetros inválidos. `401` sin sesión. `403` si se consulta otra cooperativa. `404` si la cooperativa no existe. |
| `GET /pedidos` | Cookie de sesión activa; no acepta un ID de cooperativa de entrada. | `200` con los pedidos, ítems y estados de la cooperativa autenticada. | `401` sin sesión. `500` por error interno. |
| `POST /pedidos` | Cookie de sesión y cuerpo con `cooperativaId` e `items`. Cada ítem lleva `productoId` y `cantidad`. | `201` con el `id` del pedido creado. | `400` por datos inválidos, pedido vacío o producto de otra cooperativa. `401` sin sesión. `403` si la cooperativa no coincide con la sesión. `404` si la cooperativa o un producto no existe. `409` si falta stock. |
| `GET /pedidos/:id` | Cookie de sesión e `id` en la ruta. | `200` con el pedido, su estado y sus ítems. | `400` si el ID es inválido. `401` sin sesión. `404` si el pedido no existe o pertenece a otra cooperativa. |
| `PATCH /pedidos/:id/estado` | Cookie de sesión, `id` en la ruta y `estado` en el cuerpo. | `200` con el pedido actualizado. | `400` si el ID o el estado es inválido. `401` sin sesión. `404` si el pedido no existe o pertenece a otra cooperativa. |

## 3. Estructura en Express

| Archivo propuesto | Responsabilidad |
|---|---|
| `api/src/rutas/sesion.routes.ts` | Valida el inicio de sesión, crea la cookie HTTP-only temporal y cierra la sesión. |
| `api/src/rutas/pedidos.routes.ts` | Registra el listado, creación, consulta y actualización de pedidos; conecta sus validaciones y controladores. |
| `api/src/middleware/autenticacion.ts` | Valida la cookie y limita cada operación a la cooperativa autenticada. |
| `api/src/validaciones/pedidos.validaciones.ts` | Valida los parámetros y el cuerpo de las solicitudes. |
| `api/src/controladores/pedidos.controller.ts` | Valida el resultado del servicio y devuelve la respuesta HTTP definida en el contrato. |
| `api/src/servicios/pedidos.service.ts` | Aplica las reglas de negocio y realiza las operaciones sobre los pedidos. |

## 4. Validaciones y errores

| Endpoint | Qué se comprueba | Dónde | Código si falla |
|---|---|---|---|
| `POST /auth/sesion` | El ID es entero positivo y la contraseña tiene entre 8 y 128 caracteres. | Ruta de sesión | `400` |
| `POST /auth/sesion` | La contraseña coincide con la configurada para la cooperativa. | Gestor de sesiones | `401` |
| `GET /productos` / `POST /pedidos` | La cookie identifica una sesión vigente y una cooperativa. | Middleware de autenticación | `401` |
| `GET /productos` / `POST /pedidos` | La cooperativa solicitada coincide con la de la sesión. | Controlador | `403` |
| `POST /pedidos` | El cuerpo es válido, los IDs son enteros positivos, `items` tiene al menos un elemento y cada cantidad es un entero positivo. | Validaciones | `400` |
| `POST /pedidos` | La cooperativa y los productos existen. | Servicio | `404` |
| `POST /pedidos` | Todos los productos pertenecen a la cooperativa del pedido. | Servicio | `400` |
| `POST /pedidos` | Hay stock para la cantidad total solicitada de cada producto, incluso si aparece en varios ítems. | Servicio | `409` |
| `GET /pedidos/:id` | El ID representa un entero positivo. | Validaciones | `400` |
| `GET /pedidos/:id` | El pedido existe. | Servicio | `404` |
| `PATCH /pedidos/:id/estado` | El ID representa un entero positivo y el cuerpo incluye un estado aceptado. | Validaciones | `400` |
| `PATCH /pedidos/:id/estado` | El pedido existe. | Servicio | `404` |

Los errores se devuelven como JSON con un campo `error`. Por ejemplo, un `409` puede devolver `{"error":"Stock insuficiente para el producto solicitado"}`.

En modo demo, las contraseñas de muestra son públicas y no deben usarse en producción. Para PostgreSQL se configura `FERIA_CLAVES_COOPERATIVAS` en el entorno del servidor; las claves no se incluyen en el repositorio. Las sesiones se guardan en memoria y se invalidan al reiniciar la API.

**Regla de estado.** El pedido se crea en `pendiente`. El `PATCH` permite marcarlo como `preparado`. Si se repite esa solicitud, devuelve `200` y el pedido sigue preparado. Enviar `pendiente` como destino devuelve `400`.
