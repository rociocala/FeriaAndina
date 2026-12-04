## Qué generé

- `GET /productos`, con validación de `cooperativaId`, respuesta `404` si la cooperativa no existe y lista `200` cuando la consulta es correcta.
- `catalogoSlice` para guardar productos y los estados `inicial`, `cargando`, `listo` y `error` en Redux.
- Los componentes `Catalogo` y `TarjetaProducto`, con estilos en CSS Modules.
- Tests para el endpoint y para los casos con y sin stock de `TarjetaProducto`.

## Qué corregí o ajusté (y por qué)

- Dejé las consultas SQL parametrizadas con `$1` para evitar inyección SQL.
- Reemplacé los casts `as unknown as` del test del servicio por filas `unknown` y normalización tipada.
- Agregué el store y los hooks tipados que `Catalogo` importaba pero no existían en el checkout.
- Completé el JSDoc de `TarjetaProducto` con un ejemplo y confirmé que la tarjeta no muestre el precio sin stock.

## Qué acepté

- Acepté separar la carga de datos en Redux de su presentación en los componentes.
- Acepté que el endpoint responda con un error genérico ante fallos internos para no exponer detalles de PostgreSQL.

## Qué aprendí sobre revisar código de IA

- Hay que comprobar que los imports y tipos realmente existan en el repositorio, no asumir que están configurados.
- Los tests deben cubrir reglas visibles y probarse contra una ruptura temporal. En esta tarea los tests quedaron escritos, pero no se ejecutaron ni se confirmó la prueba de ruptura: la instalación de dependencias no se completó.
