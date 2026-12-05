import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { cargarProductos } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import type { Producto } from "./producto";
import estilos from "./Catalogo.module.css";

interface CatalogoProps {
  cooperativaId: number;
  token: string;
  onAgregar?: (producto: Producto) => void;
}

export function Catalogo({ cooperativaId, token, onAgregar }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(cargarProductos({ cooperativaId, token }));
  }, [cooperativaId, dispatch, token]);

  if (estado === "inicial" || estado === "cargando") {
    return <p className={estilos.mensaje}>Cargando productos…</p>;
  }

  if (estado === "error") {
    return <p className={estilos.error}>{error ?? "No se pudieron cargar los productos"}</p>;
  }

  return (
    <section className={estilos.catalogo} aria-label="Catálogo de productos">
      {productos.length === 0 ? (
        <p className={estilos.mensaje}>No hay productos disponibles.</p>
      ) : (
        <ul className={estilos.lista}>
          {productos.map((producto) => (
            <li key={producto.id}>
              <TarjetaProducto producto={producto} onAgregar={onAgregar} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
