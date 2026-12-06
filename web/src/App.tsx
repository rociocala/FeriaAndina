import { useEffect, useState, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { agregarProducto, quitarProducto, vaciarCarrito } from "./carrito/carritoSlice";
import { calcularTotal } from "./carrito/calcularTotal";
import { Catalogo } from "./catalogo/Catalogo";
import { limpiarCatalogo } from "./catalogo/catalogoSlice";
import estilos from "./App.module.css";

const cooperativas = [
  { id: 1, nombre: "Quebrada" },
  { id: 2, nombre: "Puna" },
  { id: 3, nombre: "Valles" },
];

interface ItemPedidoVista {
  productoId: number;
  cantidad: number;
  nombre: string;
  precio: string;
}

interface PedidoVista {
  id: number;
  estado: "pendiente" | "preparado" | "confirmado" | "cancelado";
  items: ItemPedidoVista[];
}

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function esPedidoVista(valor: unknown): valor is PedidoVista {
  if (!esRegistro(valor) || !Array.isArray(valor.items)) {
    return false;
  }
  return (
    typeof valor.id === "number" &&
    (valor.estado === "pendiente" || valor.estado === "preparado" || valor.estado === "confirmado" || valor.estado === "cancelado") &&
    valor.items.every((item) =>
      esRegistro(item) &&
      typeof item.productoId === "number" &&
      typeof item.cantidad === "number" &&
      typeof item.nombre === "string" &&
      typeof item.precio === "string",
    )
  );
}

function mensajeDeError(valor: unknown, alternativa: string): string {
  return esRegistro(valor) && typeof valor.error === "string" ? valor.error : alternativa;
}

function moneda(valor: number): string {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 }).format(valor);
}

export function App() {
  const dispatch = useAppDispatch();
  const itemsCarrito = useAppSelector((state) => state.carrito.items);
  const [cooperativaId, setCooperativaId] = useState(1);
  const [contrasena, setContrasena] = useState("");
  const [sesionActiva, setSesionActiva] = useState(false);
  const [iniciandoSesion, setIniciandoSesion] = useState(false);
  const [errorSesion, setErrorSesion] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);
  const [revisionCatalogo, setRevisionCatalogo] = useState(0);
  const [revisionPedidos, setRevisionPedidos] = useState(0);
  const [pedidos, setPedidos] = useState<PedidoVista[]>([]);
  const [errorPedidos, setErrorPedidos] = useState<string | null>(null);
  const [estadoPedido, setEstadoPedido] = useState<{ tipo: "exito" | "error"; mensaje: string } | null>(null);

  const cooperativaSeleccionada = cooperativas.find((cooperativa) => cooperativa.id === cooperativaId)?.nombre ?? "Cooperativa";
  const lineasConProducto = itemsCarrito.map((item) => ({ ...item, producto: item.producto }));
  const total = calcularTotal(
    lineasConProducto.map(({ producto, cantidad }) => ({ precio: Number(producto.precio), cantidad })),
  );

  useEffect(() => {
    let vigente = true;
    void fetch("/auth/sesion", { credentials: "same-origin" })
      .then(async (respuesta) => {
        const datos: unknown = await respuesta.json();
        if (vigente && respuesta.ok && esRegistro(datos) && typeof datos.cooperativaId === "number") {
          setCooperativaId(datos.cooperativaId);
          setSesionActiva(true);
        }
      })
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    if (!sesionActiva) {
      setPedidos([]);
      setErrorPedidos(null);
      return;
    }

    let vigente = true;
    void fetch("/pedidos", { credentials: "same-origin" })
      .then(async (respuesta) => {
        const datos: unknown = await respuesta.json();
        if (respuesta.status === 401) {
          dispatch(vaciarCarrito());
          dispatch(limpiarCatalogo());
          setSesionActiva(false);
          setContrasena("");
          setErrorSesion("La sesión venció. Iniciá sesión de nuevo.");
          return;
        }
        if (!respuesta.ok) {
          throw new Error(mensajeDeError(datos, "No se pudieron cargar los pedidos."));
        }
        if (!Array.isArray(datos) || !datos.every(esPedidoVista)) {
          throw new Error("La API devolvió una lista de pedidos inválida.");
        }
        if (vigente) {
          setPedidos(datos);
          setErrorPedidos(null);
        }
      })
      .catch((error: unknown) => {
        if (vigente) {
          setErrorPedidos(error instanceof Error ? error.message : "No se pudieron cargar los pedidos.");
        }
      });
    return () => {
      vigente = false;
    };
  }, [cooperativaId, dispatch, revisionPedidos, sesionActiva]);

  async function iniciarSesion(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setErrorSesion(null);
    setIniciandoSesion(true);
    try {
      const respuesta = await fetch("/auth/sesion", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cooperativaId, contrasena }),
      });
      const datos: unknown = await respuesta.json();
      if (!respuesta.ok) {
        setErrorSesion(mensajeDeError(datos, "No se pudo iniciar sesión."));
        return;
      }

      dispatch(vaciarCarrito());
      dispatch(limpiarCatalogo());
      setContrasena("");
      setPagina(1);
      setEstadoPedido(null);
      setSesionActiva(true);
    } catch {
      setErrorSesion("No se pudo conectar con la API.");
    } finally {
      setIniciandoSesion(false);
    }
  }

  async function cerrarSesion(): Promise<void> {
    try {
      await fetch("/auth/sesion", { method: "DELETE", credentials: "same-origin" });
    } finally {
      dispatch(vaciarCarrito());
      dispatch(limpiarCatalogo());
      setPedidos([]);
      setSesionActiva(false);
      setContrasena("");
      setEstadoPedido(null);
    }
  }

  function cambiarCooperativa(valor: string): void {
    const nuevaCooperativaId = Number(valor);
    if (!Number.isSafeInteger(nuevaCooperativaId) || nuevaCooperativaId < 1 || nuevaCooperativaId === cooperativaId) {
      return;
    }
    if (sesionActiva) {
      void cerrarSesion();
    }
    dispatch(vaciarCarrito());
    dispatch(limpiarCatalogo());
    setCooperativaId(nuevaCooperativaId);
    setPagina(1);
    setPedidos([]);
    setErrorSesion(null);
    setEstadoPedido(null);
  }

  async function confirmarPedido(): Promise<void> {
    if (lineasConProducto.length === 0) {
      setEstadoPedido({ tipo: "error", mensaje: "Agregá productos antes de confirmar el pedido." });
      return;
    }

    try {
      const respuesta = await fetch("/pedidos", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cooperativaId,
          items: lineasConProducto.map(({ producto, cantidad }) => ({
            productoId: Number(producto.id),
            cantidad,
          })),
        }),
      });
      const datos: unknown = await respuesta.json();
      if (!respuesta.ok) {
        if (respuesta.status === 401) {
          dispatch(vaciarCarrito());
          dispatch(limpiarCatalogo());
          setSesionActiva(false);
          setContrasena("");
          setErrorSesion("La sesión venció. Iniciá sesión de nuevo.");
          return;
        }
        setEstadoPedido({ tipo: "error", mensaje: mensajeDeError(datos, "No se pudo confirmar el pedido.") });
        if (respuesta.status === 409) {
          setRevisionCatalogo((revision) => revision + 1);
        }
        return;
      }

      const id = esRegistro(datos) && typeof datos.id === "number" ? datos.id : null;
      dispatch(vaciarCarrito());
      setEstadoPedido({ tipo: "exito", mensaje: `Pedido #${String(id)} confirmado. El stock fue actualizado.` });
      setRevisionCatalogo((revision) => revision + 1);
      setRevisionPedidos((revision) => revision + 1);
    } catch {
      setEstadoPedido({ tipo: "error", mensaje: "No se pudo conectar con la API." });
    }
  }

  async function marcarPreparado(pedidoId: number): Promise<void> {
    try {
      const respuesta = await fetch(`/pedidos/${pedidoId}/estado`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "preparado" }),
      });
      const datos: unknown = await respuesta.json();
      if (!respuesta.ok) {
        if (respuesta.status === 401) {
          dispatch(vaciarCarrito());
          dispatch(limpiarCatalogo());
          setSesionActiva(false);
          setContrasena("");
          setErrorSesion("La sesión venció. Iniciá sesión de nuevo.");
          return;
        }
        setErrorPedidos(mensajeDeError(datos, "No se pudo actualizar el pedido."));
        return;
      }
      setRevisionPedidos((revision) => revision + 1);
    } catch {
      setErrorPedidos("No se pudo conectar con la API.");
    }
  }

  return (
    <main className={estilos.aplicacion}>
      <header className={estilos.encabezado}>
        <div>
          <h1>Feria Andina · Catálogo y Pedidos</h1>
          <p>MVP cooperativo · Cada pedido pertenece a una sola cooperativa.</p>
        </div>
        <label className={estilos.selectorCooperativa} htmlFor="cooperativa">
          Cooperativa
          <select id="cooperativa" value={cooperativaId} onChange={(evento) => cambiarCooperativa(evento.target.value)}>
            {cooperativas.map((cooperativa) => (
              <option key={cooperativa.id} value={cooperativa.id}>
                Cooperativa {cooperativa.nombre}
              </option>
            ))}
          </select>
        </label>
      </header>

      {sesionActiva ? (
        <div className={estilos.sesionActiva}>
          <span>Sesión iniciada para Cooperativa {cooperativaSeleccionada}</span>
          <button type="button" className={estilos.botonSecundario} onClick={() => void cerrarSesion()}>
            Cerrar sesión
          </button>
        </div>
      ) : (
        <form className={estilos.formularioSesion} onSubmit={(evento) => void iniciarSesion(evento)}>
          <div>
            <h2>Ingresar a la cooperativa</h2>
            <p>Usá la contraseña asignada a Cooperativa {cooperativaSeleccionada}.</p>
          </div>
          <label htmlFor="contrasena-cooperativa">
            Contraseña
            <input
              id="contrasena-cooperativa"
              type="password"
              autoComplete="current-password"
              value={contrasena}
              onChange={(evento) => setContrasena(evento.target.value)}
              required
              minLength={8}
              maxLength={128}
            />
          </label>
          <button className={estilos.botonPrincipal} type="submit" disabled={iniciandoSesion || contrasena.length < 8}>
            {iniciandoSesion ? "Ingresando…" : "Ingresar"}
          </button>
          {errorSesion ? <p className={estilos.error} role="alert">{errorSesion}</p> : null}
        </form>
      )}

      <div className={estilos.contenido}>
        <section className={estilos.catalogo} aria-labelledby="titulo-catalogo">
          <div className={estilos.encabezadoSeccion}>
            <h2 id="titulo-catalogo">Productos · Cooperativa {cooperativaSeleccionada}</h2>
          </div>
          <Catalogo
            cooperativaId={cooperativaId}
            pagina={pagina}
            revision={revisionCatalogo}
            sesionActiva={sesionActiva}
            onCambiarPagina={setPagina}
            onAgregar={(producto) => dispatch(agregarProducto(producto))}
          />
        </section>

        <aside className={estilos.carrito} aria-labelledby="titulo-carrito">
          <h2 id="titulo-carrito">Tu pedido</h2>
          <p className={estilos.textoSecundario}>Al cambiar de cooperativa se vacía el carrito para mantener pedidos separados.</p>
          {lineasConProducto.length === 0 ? (
            <p className={estilos.textoSecundario}>Todavía no agregaste productos.</p>
          ) : (
            <ul className={estilos.listaCarrito}>
              {lineasConProducto.map((item) => (
                <li key={item.producto.id} className={estilos.itemCarrito}>
                  <div>
                    <span>{item.producto.nombre}</span>
                    <small>{moneda(Number(item.producto.precio))} c/u</small>
                  </div>
                  <span aria-label={`Cantidad: ${item.cantidad}`}>× {item.cantidad}</span>
                  <button
                    className={estilos.botonCantidad}
                    type="button"
                    aria-label={`Quitar una unidad de ${item.producto.nombre}`}
                    onClick={() => dispatch(quitarProducto(item.producto.id))}
                  >
                    −
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className={estilos.total}><span>Total</span><strong>{moneda(total)}</strong></p>
          <button
            className={estilos.botonPrincipal}
            type="button"
            onClick={() => void confirmarPedido()}
            disabled={!sesionActiva || lineasConProducto.length === 0}
          >
            Confirmar pedido
          </button>
          {estadoPedido ? (
            <p className={estadoPedido.tipo === "exito" ? estilos.exito : estilos.error} role="status">
              {estadoPedido.mensaje}
            </p>
          ) : null}
        </aside>
      </div>

      <section className={estilos.seccionPedidos} aria-labelledby="titulo-pedidos">
        <h2 id="titulo-pedidos">Pedidos recibidos por la cooperativa</h2>
        {!sesionActiva ? <p className={estilos.textoSecundario}>Iniciá sesión para consultar los pedidos.</p> : null}
        {errorPedidos ? <p className={estilos.error} role="alert">{errorPedidos}</p> : null}
        {sesionActiva && pedidos.length === 0 && !errorPedidos ? (
          <p className={estilos.textoSecundario}>Todavía no hay pedidos para esta cooperativa.</p>
        ) : null}
        <ul className={estilos.listaPedidos}>
          {pedidos.map((pedido) => {
            const totalPedido = pedido.items.reduce((acumulado, item) => acumulado + Number(item.precio) * item.cantidad, 0);
            return (
              <li key={pedido.id} className={estilos.tarjetaPedido}>
                <div className={estilos.encabezadoPedido}>
                  <h3>Pedido #{pedido.id}</h3>
                  <span className={`${estilos.estadoPedido} ${estilos[`estado_${pedido.estado}`]}`}>{pedido.estado}</span>
                </div>
                <ul className={estilos.itemsPedido}>
                  {pedido.items.map((item) => (
                    <li key={item.productoId}>
                      {item.nombre} × {item.cantidad} ({moneda(Number(item.precio))} c/u)
                    </li>
                  ))}
                </ul>
                <p className={estilos.totalPedido}>Total: {moneda(totalPedido)}</p>
                {pedido.estado === "pendiente" ? (
                  <button className={estilos.botonPrincipal} type="button" onClick={() => void marcarPreparado(pedido.id)}>
                    Marcar como preparado
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
