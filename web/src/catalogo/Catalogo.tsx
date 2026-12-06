import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { cargarProductos } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import type { Producto } from "./producto";
import estilos from "./Catalogo.module.css";

interface CatalogoProps {
  cooperativaId: number;
  pagina: number;
  revision: number;
  sesionActiva: boolean;
  onCambiarPagina: (pagina: number) => void;
  onAgregar?: (producto: Producto) => void;
}

export function Catalogo({ cooperativaId, pagina, revision, sesionActiva, onCambiarPagina, onAgregar }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    if (sesionActiva) {
      void dispatch(cargarProductos({ cooperativaId, pagina }));
    }
  }, [cooperativaId, dispatch, pagina, revision, sesionActiva]);

  if (!sesionActiva) {
    return <p className={estilos.mensaje}>Iniciá sesión para ver los productos.</p>;
  }

  if (estado === "inicial" || estado === "cargando") {
    return <p className={estilos.mensaje}>Cargando productos…</p>;
  }

  if (estado === "error") {
    return <p className={estilos.error}>{error ?? "No se pudieron cargar los productos"}</p>;
  }

  return (
    <section className={estilos.catalogo} aria-label="Catálogo de productos">
      {productos.length === 0 ? (
        <p className={estilos.mensaje}>No hay productos disponibles en esta página.</p>
      ) : (
        <ul className={estilos.lista}>
          {productos.map((producto) => (
            <li key={producto.id}>
              <TarjetaProducto producto={producto} onAgregar={onAgregar} />
            </li>
          ))}
        </ul>
      )}
      <nav className={estilos.paginacion} aria-label="Paginación del catálogo">
        <button type="button" onClick={() => onCambiarPagina(pagina - 1)} disabled={pagina <= 1}>
          Anterior
        </button>
        <span aria-live="polite">Página {pagina}</span>
        <button
          type="button"
          onClick={() => onCambiarPagina(pagina + 1)}
          disabled={estado !== "listo" || productos.length < 20}
        >
          Siguiente
        </button>
      </nav>
    </section>
  );
}
