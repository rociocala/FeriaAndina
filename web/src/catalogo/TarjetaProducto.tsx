import type { Producto } from "./producto";
import estilos from "./TarjetaProducto.module.css";

interface TarjetaProductoProps {
  producto: Producto;
  onAgregar?: (producto: Producto) => void;
}

/**
 * Muestra los datos visibles de un producto del catálogo.
 * Si el producto no tiene stock, muestra “Sin stock” y oculta el precio.
 *
 * @example
 * ```tsx
 * <TarjetaProducto producto={producto} />
 * ```
 *
 * @param props - Propiedades de la tarjeta, incluido el producto a mostrar.
 * @returns Una tarjeta accesible con el nombre y la disponibilidad del producto.
 */
export function TarjetaProducto({ producto, onAgregar }: TarjetaProductoProps) {
  const precioEnPesos = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(Number(producto.precio));

  return (
    <article className={estilos.tarjeta} aria-label={producto.nombre}>
      <h2 className={estilos.nombre}>{producto.nombre}</h2>
      {producto.stock === 0 ? (
        <>
          <p className={estilos.sinStock}>Sin stock</p>
          <button className={estilos.agregar} type="button" disabled>
            No disponible
          </button>
        </>
      ) : (
        <>
          <p className={estilos.precio}>{precioEnPesos}</p>
          <p className={estilos.stock}>Stock: {producto.stock}</p>
          {onAgregar ? (
            <button className={estilos.agregar} type="button" onClick={() => onAgregar(producto)}>
              Agregar al carrito
            </button>
          ) : null}
        </>
      )}
    </article>
  );
}
