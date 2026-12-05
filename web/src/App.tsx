import { useState } from "react";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { agregarProducto, quitarProducto, vaciarCarrito } from "./carrito/carritoSlice";
import { calcularTotal } from "./carrito/calcularTotal";
import { Catalogo } from "./catalogo/Catalogo";
import type { Producto } from "./catalogo/producto";
import { cargarProductos } from "./catalogo/catalogoSlice";
import estilos from "./App.module.css";

const cooperativas = [
  { id: 1, nombre: "Quebrada" },
  { id: 2, nombre: "Puna" },
  { id: 3, nombre: "Valles" },
];

function mensajeDeError(valor: unknown): string | null {
  if (typeof valor !== "object" || valor === null || !("error" in valor)) {
    return null;
  }
  return typeof valor.error === "string" ? valor.error : null;
}

function nombreProducto(productoId: string, productos: Producto[]): string {
  return productos.find((producto) => producto.id === productoId)?.nombre ?? "Producto";
}

export function App() {
  const dispatch = useAppDispatch();
  const productos = useAppSelector((state) => state.catalogo.productos);
  const itemsCarrito = useAppSelector((state) => state.carrito.items);
  const [cooperativaId, setCooperativaId] = useState(1);
  const [token, setToken] = useState("");
  const [estadoPedido, setEstadoPedido] = useState<{ tipo: "exito" | "error"; mensaje: string } | null>(null);
  const lineasConProducto = itemsCarrito.flatMap((item) => {
    const producto = productos.find((candidato) => candidato.id === item.productoId);
    return producto ? [{ ...item, producto }] : [];
  });
  const total = calcularTotal(
    lineasConProducto.map(({ producto, cantidad }) => ({ precio: Number(producto.precio), cantidad })),
  );

  function cambiarCooperativa(valor: string): void {
    const nuevaCooperativaId = Number(valor);
    if (Number.isSafeInteger(nuevaCooperativaId) && nuevaCooperativaId > 0) {
      dispatch(vaciarCarrito());
      setCooperativaId(nuevaCooperativaId);
      setToken("");
      setEstadoPedido(null);
    }
  }

  async function confirmarPedido(): Promise<void> {
    if (lineasConProducto.length === 0) {
      setEstadoPedido({ tipo: "error", mensaje: "Agregá productos antes de confirmar el pedido." });
      return;
    }

    try {
      const respuesta = await fetch("/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          cooperativaId,
          items: lineasConProducto.map(({ productoId, cantidad }) => ({
            productoId: Number(productoId),
            cantidad,
          })),
        }),
      });
      const datos: unknown = await respuesta.json();
      if (!respuesta.ok) {
        setEstadoPedido({
          tipo: "error",
          mensaje: mensajeDeError(datos) ?? "No se pudo confirmar el pedido.",
        });
        if (respuesta.status === 409) {
          void dispatch(cargarProductos({ cooperativaId, token }));
        }
        return;
      }

      const id = typeof datos === "object" && datos !== null && "id" in datos ? datos.id : null;
      dispatch(vaciarCarrito());
      setEstadoPedido({ tipo: "exito", mensaje: `Pedido #${String(id)} confirmado. El stock fue actualizado.` });
      void dispatch(cargarProductos({ cooperativaId, token }));
    } catch {
      setEstadoPedido({ tipo: "error", mensaje: "No se pudo conectar con la API." });
    }
  }

  return (
    <main className={estilos.aplicacion}>
      <header className={estilos.encabezado}>
        <p className={estilos.sobrelinea}>Productos de cooperativas andinas</p>
        <h1>Feria Andina</h1>
        <p>Elegí una cooperativa, armá tu carrito y confirmá el pedido.</p>
      </header>

      <label className={estilos.selector} htmlFor="cooperativa">
        Cooperativa
        <select id="cooperativa" value={cooperativaId} onChange={(evento) => cambiarCooperativa(evento.target.value)}>
          {cooperativas.map((cooperativa) => (
            <option key={cooperativa.id} value={cooperativa.id}>
              {cooperativa.nombre}
            </option>
          ))}
        </select>
      </label>

      <label className={estilos.selector} htmlFor="token-cooperativa">
        Token de acceso de la cooperativa
        <input
          id="token-cooperativa"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(evento) => setToken(evento.target.value)}
          placeholder="Pegá el token mostrado por la API"
        />
      </label>
      <p className={estilos.textoSecundario}>En modo demo, la API muestra los tokens en la terminal al iniciar.</p>

      <div className={estilos.contenido}>
        <section className={estilos.catalogo}>
          <h2>Catálogo</h2>
          <Catalogo cooperativaId={cooperativaId} token={token} onAgregar={(producto) => dispatch(agregarProducto(producto))} />
        </section>

        <section className={estilos.carrito} aria-labelledby="titulo-carrito">
          <h2 id="titulo-carrito">Tu carrito</h2>
          {lineasConProducto.length === 0 ? (
            <p className={estilos.textoSecundario}>Todavía no agregaste productos.</p>
          ) : (
            <ul className={estilos.listaCarrito}>
              {lineasConProducto.map((item) => (
                <li key={item.productoId} className={estilos.itemCarrito}>
                  <span>{nombreProducto(item.productoId, productos)}</span>
                  <span aria-label={`Cantidad: ${item.cantidad}`}>× {item.cantidad}</span>
                  <button
                    className={estilos.botonSecundario}
                    type="button"
                    aria-label={`Quitar una unidad de ${nombreProducto(item.productoId, productos)}`}
                    onClick={() => dispatch(quitarProducto(item.productoId))}
                  >
                    −
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className={estilos.total}>Total: {new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(total)}</p>
          <button className={estilos.botonPrincipal} type="button" onClick={() => void confirmarPedido()}>
            Confirmar pedido
          </button>
          {estadoPedido ? (
            <p className={estadoPedido.tipo === "exito" ? estilos.exito : estilos.error} role="status">
              {estadoPedido.mensaje}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
