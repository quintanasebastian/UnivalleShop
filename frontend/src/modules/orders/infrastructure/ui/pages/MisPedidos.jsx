import { useEffect, useState } from 'react';
import { CreditCard, Package } from 'lucide-react';
import './Pedidos.css';

const moneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const ETIQUETAS = {
  pendiente: 'Pendiente de pago',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
};

function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function ImagenItem({ src, nombre }) {
  const [fallo, setFallo] = useState(false);

  if (!src || fallo) {
    return (
      <div className="pedido-linea-imagen pedido-linea-imagen-vacia" role="img" aria-label={`Sin imagen para ${nombre}`}>
        <Package size={24} strokeWidth={1.4} />
      </div>
    );
  }

  return (
    <img
      className="pedido-linea-imagen"
      src={src}
      alt={nombre}
      loading="lazy"
      onError={() => setFallo(true)}
    />
  );
}

export default function MisPedidos({ listarPedidos, verPedido, pagarPedido }) {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [detalle, setDetalle] = useState(null);
  const [detalleId, setDetalleId] = useState('');
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [pagoEnCurso, setPagoEnCurso] = useState(false);
  const [avisoPago, setAvisoPago] = useState('');
  const confirmado = new URLSearchParams(window.location.search).get('confirmado');

  useEffect(() => {
    const control = new AbortController();
    listarPedidos(control.signal)
      .then((respuesta) => {
        if (!control.signal.aborted) setPedidos(respuesta);
      })
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setError(fallo.message);
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });
    return () => control.abort();
  }, [listarPedidos]);

  async function abrirDetalle(id) {
    setError('');
    setDetalle(null);
    setDetalleId(id);
    setCargandoDetalle(true);
    try {
      setDetalle(await verPedido(id));
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setCargandoDetalle(false);
    }
  }

  async function cancelarPedidoPendiente(id) {
    setPagoEnCurso(true);
    setAvisoPago('');
    setError('');
    try {
      const actualizado = await pagarPedido(id, { resultado: 'rechazado', metodo: 'tarjeta' });
      setPedidos((lista) => lista.map((pedido) => (pedido.id === id ? actualizado : pedido)));
      setDetalle((abierto) => (abierto?.id === id ? actualizado : abierto));
      setAvisoPago('Pedido cancelado.');
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setPagoEnCurso(false);
    }
  }

  return (
    <main className="pedidos-contenedor">
      <h1>Mis pedidos</h1>
      <p className="pedidos-subtitulo">Consulta el historial y el detalle de tus compras.</p>

      {confirmado && (
        <p role="status" className="pedido-mensaje pedido-mensaje-exito">
          Pedido #{confirmado.slice(-8).toUpperCase()} actualizado correctamente.
        </p>
      )}
      {avisoPago && <p role="status" className="pedido-mensaje pedido-mensaje-exito">{avisoPago}</p>}
      {error && <p role="alert" className="pedido-mensaje pedido-mensaje-error">{error}</p>}
      {cargando && <p role="status">Cargando pedidos…</p>}

      {!cargando && pedidos.length === 0 && (
        <div className="pedido-vacio">
          <Package size={44} strokeWidth={1.4} />
          <p>Aún no tienes pedidos.</p>
          <a className="tienda-accion" href="/catalogo">Explorar el catálogo</a>
        </div>
      )}

      {!cargando && pedidos.length > 0 && (
        <div className="pedidos-listado">
          {pedidos.map((pedido) => (
            <article className="pedido-tarjeta" key={pedido.id}>
              <div className="pedido-cabecera">
                <div>
                  <strong>Pedido #{pedido.id.slice(-8).toUpperCase()}</strong>
                  <span>{fecha(pedido.createdAt)}</span>
                </div>
                <span className={`pedido-estado estado-${pedido.estado}`}>
                  {ETIQUETAS[pedido.estado] ?? pedido.estado}
                </span>
                <strong className="pedido-total">{moneda.format(pedido.total)}</strong>
                <div className="pedido-acciones-cabecera">
                  {pedido.estado === 'pendiente' && (
                    <a
                      className="boton-rojo"
                      href={`/pagar?pedido=${encodeURIComponent(pedido.id)}`}
                    >
                      <CreditCard size={16} aria-hidden="true" />
                      Pagar ahora
                    </a>
                  )}
                  <button
                    type="button"
                    className="boton-rojo"
                    disabled={cargandoDetalle && detalleId === pedido.id}
                    onClick={() => {
                      if (detalleId === pedido.id) {
                        setDetalleId('');
                      } else {
                        abrirDetalle(pedido.id);
                      }
                    }}
                  >
                    {detalleId === pedido.id && !cargandoDetalle ? 'Ocultar detalle' : 'Ver detalle'}
                  </button>
                </div>
              </div>

              {detalleId === pedido.id && (
                <div className="pedido-detalle">
                  {cargandoDetalle && <p role="status">Cargando detalle…</p>}
                  {!cargandoDetalle && detalle && (
                    <>
                      {detalle.items.map((item) => (
                        <div className="pedido-linea" key={item.productoId}>
                          <ImagenItem src={item.imagen} nombre={item.nombre} />
                          <div className="pedido-linea-texto">
                            <strong>{item.nombre}</strong>
                            <span>{item.cantidad} × {moneda.format(item.precioUnitario)}</span>
                          </div>
                          <strong className="pedido-linea-subtotal">{moneda.format(item.subtotal)}</strong>
                        </div>
                      ))}
                      <div className="pedido-detalle-totales">
                        <span>Subtotal</span><strong>{moneda.format(detalle.subtotal)}</strong>
                        <span>Total</span><strong>{moneda.format(detalle.total)}</strong>
                      </div>
                      {detalle.pago && (
                        <p className="pedido-pago-info">
                          Referencia de pago: <strong>{detalle.pago.referencia}</strong> · Método: {detalle.pago.metodo}
                        </p>
                      )}
                      {detalle.estado === 'pendiente' && (
                        <div className="pedido-pago-prueba">
                          <strong>Pago pendiente</strong>
                          <div>
                            <a
                              className="boton-rojo"
                              href={`/pagar?pedido=${encodeURIComponent(pedido.id)}`}
                            >
                              Ir a pagar y finalizar
                            </a>
                            <button
                              className="boton-secundario"
                              type="button"
                              disabled={pagoEnCurso}
                              onClick={() => cancelarPedidoPendiente(pedido.id)}
                            >
                              Cancelar pedido
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
