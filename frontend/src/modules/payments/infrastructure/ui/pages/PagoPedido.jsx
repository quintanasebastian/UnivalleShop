import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  LocateFixed,
  MapPin,
  Package,
  ShieldCheck,
  Smartphone,
  Store,
  XCircle,
} from 'lucide-react';
import '../../../../orders/infrastructure/ui/pages/Pedidos.css';
import './PagoPedido.css';

const moneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const METODOS_PAGO = [
  {
    id: 'tarjeta',
    titulo: 'Tarjeta débito o crédito',
    descripcion: 'Aprobación inmediata.',
    Icono: CreditCard,
  },
  {
    id: 'pse',
    titulo: 'PSE / Transferencia bancaria',
    descripcion: 'Débito desde cuenta bancaria.',
    Icono: Building2,
  },
  {
    id: 'nequi',
    titulo: 'Nequi / Daviplata',
    descripcion: 'Confirmación desde billetera digital.',
    Icono: Smartphone,
  },
  {
    id: 'efectivo',
    titulo: 'Efectivo / Pago contraentrega',
    descripcion: 'Pago al recoger o recibir el pedido.',
    Icono: Banknote,
  },
];

const ETIQUETAS_METODO = {
  tarjeta: 'Tarjeta',
  pse: 'PSE',
  nequi: 'Nequi / Daviplata',
  efectivo: 'Efectivo',
  simulado: 'Pago en línea',
};

function ImagenProductoPago({ src, nombre }) {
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

export default function PagoPedido({ pedidoId, verPedido, pagarPedido }) {
  const [pedido, setPedido] = useState(null);
  const [cargando, setCargando] = useState(Boolean(pedidoId));
  const [error, setError] = useState('');
  const [entrega, setEntrega] = useState('campus');
  const [direccion, setDireccion] = useState('');
  const [obteniendoUbicacion, setObteniendoUbicacion] = useState(false);
  const [avisoUbicacion, setAvisoUbicacion] = useState('');
  const [metodo, setMetodo] = useState('tarjeta');
  const [titular, setTitular] = useState('');
  const [ultimosDigitos, setUltimosDigitos] = useState('4242');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    if (!pedidoId) {
      setCargando(false);
      return;
    }

    const control = new AbortController();
    setCargando(true);
    setError('');

    verPedido(pedidoId, control.signal)
      .then((respuesta) => {
        if (!control.signal.aborted) setPedido(respuesta);
      })
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setError(fallo.message);
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });

    return () => control.abort();
  }, [pedidoId, verPedido]);

  function solicitarUbicacion() {
    setAvisoUbicacion('');
    setError('');

    if (!navigator.geolocation) {
      setAvisoUbicacion('Tu navegador no admite obtener la ubicación. Ingresa la dirección manualmente.');
      return;
    }

    setObteniendoUbicacion(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const lat = coords.latitude.toFixed(5);
        const lon = coords.longitude.toFixed(5);
        let textoDireccion = `Ubicación (${lat}, ${lon})`;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`,
            { signal: AbortSignal.timeout(4000) },
          );
          if (res.ok) {
            const data = await res.json();
            if (typeof data?.display_name === 'string' && data.display_name.trim()) {
              textoDireccion = data.display_name.trim().slice(0, 120);
            }
          }
        } catch {
          // Si no es posible resolver el nombre de la calle, conserva las coordenadas.
        }

        setDireccion(textoDireccion);
        setAvisoUbicacion('Ubicación cargada. Puedes ajustarla manualmente si lo deseas.');
        setObteniendoUbicacion(false);
      },
      (geoError) => {
        setObteniendoUbicacion(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setAvisoUbicacion('Permiso de ubicación denegado. Ingresa tu dirección manualmente.');
        } else {
          setAvisoUbicacion('No pudimos obtener tu ubicación actual. Ingresa tu dirección manualmente.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function procesarPago(resultado) {
    if (!pedido) return;

    if (entrega === 'domicilio' && !direccion.trim()) {
      setError('Ingresa tu dirección de entrega o usa tu ubicación actual.');
      return;
    }

    setProcesando(true);
    setError('');

    const resumenEntrega =
      entrega === 'campus'
        ? 'Retiro en Campus Univalle'
        : `Envío: ${direccion.trim()}`;
    const detalleMetodo =
      metodo === 'tarjeta' && ultimosDigitos.trim()
        ? `Terminada en ${ultimosDigitos.trim().slice(-4)} (${titular.trim() || 'Usuario Univalle'})`
        : ETIQUETAS_METODO[metodo];

    try {
      const actualizado = await pagarPedido(pedido.id, {
        resultado,
        metodo,
        detalle: `${detalleMetodo} · ${resumenEntrega}`.slice(0, 120),
      });
      setPedido(actualizado);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setProcesando(false);
    }
  }

  const unidades = pedido?.items?.reduce((total, item) => total + item.cantidad, 0) ?? 0;

  return (
    <main className="pedidos-contenedor">
      <div className="pago-encabezado">
        <a className="pago-volver" href="/pedidos">
          <ArrowLeft size={17} aria-hidden="true" />
          Volver a mis pedidos
        </a>
        <h1>Finaliza tu compra</h1>
        {pedido && (
          <p className="pedidos-subtitulo">
            Pedido #{pedido.id.slice(-8).toUpperCase()}
          </p>
        )}
      </div>

      {!pedidoId && (
        <div className="pedido-vacio">
          <CreditCard size={44} strokeWidth={1.4} />
          <p>No seleccionaste un pedido para pagar.</p>
          <a className="tienda-accion" href="/pedidos">Ver mis pedidos</a>
        </div>
      )}

      {error && <p role="alert" className="pedido-mensaje pedido-mensaje-error">{error}</p>}
      {cargando && <p role="status">Cargando información del pedido…</p>}

      {!cargando && pedido && pedido.estado !== 'pendiente' && (
        <section className={`pago-resultado ${pedido.estado === 'confirmado' ? 'pago-aprobado' : 'pago-rechazado'}`}>
          <div className="pago-resultado-cabecera">
            {pedido.estado === 'confirmado' ? (
              <CheckCircle2 size={42} aria-hidden="true" />
            ) : (
              <XCircle size={42} aria-hidden="true" />
            )}
            <div>
              <h2>
                {pedido.estado === 'confirmado'
                  ? '¡Pago aprobado! Tu compra está confirmada'
                  : 'Pago rechazado — Pedido cancelado'}
              </h2>
              <p>
                {pedido.estado === 'confirmado'
                  ? 'Registramos tu pago y confirmamos la reserva de tus productos.'
                  : 'El pago fue rechazado y las unidades reservadas se devolvieron al inventario.'}
              </p>
            </div>
          </div>

          <div className="pago-resultado-datos">
            <div>
              <span>Pedido</span>
              <strong>#{pedido.id.slice(-8).toUpperCase()}</strong>
            </div>
            {pedido.pago?.referencia && (
              <div>
                <span>Referencia de pago</span>
                <strong>{pedido.pago.referencia}</strong>
              </div>
            )}
            {pedido.pago?.metodo && (
              <div>
                <span>Medio de pago</span>
                <strong>{ETIQUETAS_METODO[pedido.pago.metodo] ?? pedido.pago.metodo}</strong>
              </div>
            )}
            <div>
              <span>Total</span>
              <strong>{moneda.format(pedido.total)}</strong>
            </div>
          </div>

          <div className="pago-resultado-productos">
            {pedido.items.map((item) => (
              <div className="pedido-linea" key={item.productoId}>
                <ImagenProductoPago src={item.imagen} nombre={item.nombre} />
                <div className="pedido-linea-texto">
                  <strong>{item.nombre}</strong>
                  <span>{item.cantidad} × {moneda.format(item.precioUnitario)}</span>
                </div>
                <strong className="pedido-linea-subtotal">{moneda.format(item.subtotal)}</strong>
              </div>
            ))}
          </div>

          <div className="pago-resultado-acciones">
            <a className="tienda-accion" href={`/pedidos?confirmado=${encodeURIComponent(pedido.id)}`}>
              Ver mis pedidos
            </a>
            <a className="boton-secundario pago-enlace-secundario" href="/catalogo">
              Seguir comprando
            </a>
          </div>
        </section>
      )}

      {!cargando && pedido && pedido.estado === 'pendiente' && (
        <div className="pedidos-layout">
          <div className="pago-pasos">
            <section className="pago-bloque" aria-label="Productos del pedido">
              <h2>Productos en tu compra</h2>
              <div className="pago-items">
                {pedido.items.map((item) => (
                  <div className="pedido-linea" key={item.productoId}>
                    <ImagenProductoPago src={item.imagen} nombre={item.nombre} />
                    <div className="pedido-linea-texto">
                      <strong>{item.nombre}</strong>
                      <span>{item.cantidad} × {moneda.format(item.precioUnitario)}</span>
                    </div>
                    <strong className="pedido-linea-subtotal">{moneda.format(item.subtotal)}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="pago-bloque" aria-label="Forma de entrega">
              <h2>Forma de entrega</h2>
              <div className="pago-opciones">
                <label className={`pago-opcion ${entrega === 'campus' ? 'seleccionada' : ''}`}>
                  <input
                    type="radio"
                    name="entrega"
                    value="campus"
                    checked={entrega === 'campus'}
                    onChange={() => {
                      setEntrega('campus');
                      setAvisoUbicacion('');
                    }}
                  />
                  <Store size={20} className="pago-opcion-icono" aria-hidden="true" />
                  <div className="pago-opcion-texto">
                    <strong>Retiro en Campus Univalle</strong>
                    <span>Meléndez o San Fernando · Listo el siguiente día hábil</span>
                  </div>
                  <strong className="pedido-envio-gratis">Gratis</strong>
                </label>

                <label className={`pago-opcion ${entrega === 'domicilio' ? 'seleccionada' : ''}`}>
                  <input
                    type="radio"
                    name="entrega"
                    value="domicilio"
                    checked={entrega === 'domicilio'}
                    onChange={() => setEntrega('domicilio')}
                  />
                  <MapPin size={20} className="pago-opcion-icono" aria-hidden="true" />
                  <div className="pago-opcion-texto">
                    <strong>Envío a domicilio</strong>
                    <span>Ingresa tu dirección o usa tu ubicación actual</span>
                  </div>
                  <strong className="pedido-envio-gratis">Gratis</strong>
                </label>
              </div>

              {entrega === 'domicilio' && (
                <div className="pago-direccion-bloque">
                  <label className="pago-campo">
                    Dirección de entrega
                    <div className="pago-direccion-fila">
                      <input
                        type="text"
                        maxLength={120}
                        value={direccion}
                        onChange={(evento) => setDireccion(evento.target.value)}
                        placeholder="Escribe tu dirección completa"
                      />
                      <button
                        type="button"
                        className="boton-secundario pago-ubicacion-btn"
                        disabled={obteniendoUbicacion || procesando}
                        onClick={solicitarUbicacion}
                      >
                        <LocateFixed size={16} aria-hidden="true" />
                        {obteniendoUbicacion ? 'Obteniendo…' : 'Usar mi ubicación'}
                      </button>
                    </div>
                  </label>
                  {avisoUbicacion && (
                    <p className="pago-ubicacion-aviso" role="status">{avisoUbicacion}</p>
                  )}
                </div>
              )}
            </section>

            <section className="pago-bloque" aria-label="Medios de pago">
              <h2>Medios de pago</h2>
              <div className="pago-opciones">
                {METODOS_PAGO.map(({ id, titulo, descripcion, Icono }) => (
                  <label key={id} className={`pago-opcion ${metodo === id ? 'seleccionada' : ''}`}>
                    <input
                      type="radio"
                      name="metodoPago"
                      value={id}
                      checked={metodo === id}
                      onChange={() => setMetodo(id)}
                    />
                    <Icono size={20} className="pago-opcion-icono" aria-hidden="true" />
                    <div className="pago-opcion-texto">
                      <strong>{titulo}</strong>
                      <span>{descripcion}</span>
                    </div>
                  </label>
                ))}
              </div>

              {metodo === 'tarjeta' && (
                <div className="pago-tarjeta-campos">
                  <label className="pago-campo">
                    Nombre en la tarjeta
                    <input
                      type="text"
                      maxLength={50}
                      value={titular}
                      onChange={(evento) => setTitular(evento.target.value)}
                      placeholder="Nombre del titular"
                    />
                  </label>
                  <label className="pago-campo">
                    Últimos 4 dígitos
                    <input
                      type="text"
                      maxLength={4}
                      value={ultimosDigitos}
                      onChange={(evento) => setUltimosDigitos(evento.target.value.replace(/\D/g, ''))}
                      placeholder="4242"
                    />
                  </label>
                </div>
              )}
            </section>
          </div>

          <aside className="pedido-resumen pago-resumen-sticky" aria-label="Resumen de compra">
            <h2>Resumen de compra</h2>
            <div>
              <span>Productos ({unidades})</span>
              <strong>{moneda.format(pedido.subtotal)}</strong>
            </div>
            <div>
              <span>Envío</span>
              <strong className="pedido-envio-gratis">Gratis</strong>
            </div>
            <div className="pedido-resumen-total">
              <span>Total</span>
              <strong>{moneda.format(pedido.total)}</strong>
            </div>

            <button
              className="tienda-accion"
              type="button"
              disabled={procesando}
              onClick={() => procesarPago('aprobado')}
            >
              {procesando ? 'Procesando pago…' : 'Pagar y finalizar'}
            </button>

            <button
              className="boton-secundario"
              type="button"
              disabled={procesando}
              onClick={() => procesarPago('rechazado')}
            >
              Rechazar pago
            </button>

            <p className="pago-nota-segura">
              <ShieldCheck size={16} aria-hidden="true" />
              Compra protegida en UnivalleShop.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
