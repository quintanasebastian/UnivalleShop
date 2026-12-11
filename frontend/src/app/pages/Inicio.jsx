import { useEffect, useState } from 'react';
import { ArrowRight, Check, Headphones, Laptop, NotebookPen, Package, ShoppingCart, UserRound } from 'lucide-react';

const categorias = [
  ['tecnologia', 'Tecnología', 'Para tus clases y proyectos', Laptop],
  ['papeleria', 'Papelería', 'Apunta todas tus ideas', NotebookPen],
  ['accesorios', 'Accesorios', 'Para acompañarte cada día', Headphones],
];

const nombresCategoria = Object.fromEntries(categorias.map(([valor, nombre]) => [valor, nombre]));

const moneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

function ImagenRecomendada({ src }) {
  const [fallo, setFallo] = useState(false);

  if (!src || fallo) {
    return <Package className="tienda-recomendado-sin-imagen" aria-hidden="true" />;
  }

  return <img src={src} alt="" width="160" height="160" loading="lazy" onError={() => setFallo(true)} />;
}

function TarjetaRecomendada({ producto, agregarAlCarrito }) {
  const [estado, setEstado] = useState('');
  const id = producto.id ?? producto._id;
  const disponible = producto.stock === undefined || producto.stock > 0;
  const enlace = `/catalogo?producto=${encodeURIComponent(id)}`;

  useEffect(() => {
    if (estado !== 'agregado' && estado !== 'error') return undefined;
    const temporizador = setTimeout(() => setEstado(''), 1200);
    return () => clearTimeout(temporizador);
  }, [estado]);

  async function agregar() {
    setEstado('agregando');
    try {
      await agregarAlCarrito({
        productoId: id,
        nombre: producto.nombre,
        precioUnitario: producto.precio,
        cantidad: 1,
        imagen: producto.imagen,
      });
      setEstado('agregado');
    } catch {
      setEstado('error');
    }
  }

  const etiqueta = !disponible
    ? 'Producto agotado'
    : estado === 'error'
      ? 'No se pudo agregar, intenta de nuevo'
      : `Agregar ${producto.nombre} al carrito`;

  return (
    <article className="tienda-recomendado-tarjeta">
      <a className="tienda-recomendado-imagen" href={enlace} tabIndex={-1} aria-hidden="true">
        <ImagenRecomendada src={producto.imagen} />
      </a>
      <div className="tienda-recomendado-cuerpo">
        {nombresCategoria[producto.categoria] && (
          <span className="tienda-recomendado-categoria">{nombresCategoria[producto.categoria]}</span>
        )}
        <a className="tienda-recomendado-nombre" href={enlace} title={producto.nombre}>
          {producto.nombre}
        </a>
        {producto.descripcion && <p className="tienda-recomendado-descripcion">{producto.descripcion}</p>}
        <div className="tienda-recomendado-pie">
          <strong>{moneda.format(producto.precio)}</strong>
          {agregarAlCarrito && (
            <button
              type="button"
              className={`tienda-recomendado-carrito ${estado}`}
              onClick={agregar}
              disabled={!disponible || estado === 'agregando'}
              aria-label={etiqueta}
              title={etiqueta}
            >
              {estado === 'agregado' ? <Check aria-hidden="true" /> : <ShoppingCart aria-hidden="true" />}
              {!disponible ? 'Agotado' : estado === 'agregado' ? 'Agregado' : 'Agregar'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Inicio({ perfil, obtenerRecomendaciones, agregarAlCarrito }) {
  const [recomendaciones, setRecomendaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [recargar, setRecargar] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setError(false);

    obtenerRecomendaciones(controller.signal)
      .then((productos) => {
        if (!controller.signal.aborted) {
          setRecomendaciones(Array.isArray(productos) ? productos : []);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setRecomendaciones([]);
          setError(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, [obtenerRecomendaciones, recargar]);

  return (
    <main className="tienda-portada">
      <div className="tienda-portada-texto">
        <div className="tienda-saludo">
          <span className="tienda-saludo-icono">
            <UserRound aria-hidden="true" />
          </span>
          <div>
            <strong>¡Hola, {perfil.nombres}!</strong>
            <p>Bienvenido/a a tu tienda universitaria</p>
          </div>
        </div>

        <h1>
          Tu vida en la U.{' '}
          <span className="tienda-titulo-acento">
            Todo en un mismo <span className="tienda-subrayado">lugar</span>.
          </span>
        </h1>
        <p className="tienda-intro">
          Encuentra lo que necesitas para estudiar, crear y llevar contigo al campus.
        </p>
        <a className="tienda-accion" href="/catalogo" draggable={false}>
          Explorar el catálogo <ArrowRight aria-hidden="true" />
        </a>

        <section className="tienda-categorias" aria-labelledby="titulo-categorias">
          <h2 id="titulo-categorias">¿Qué necesitas hoy?</h2>
          <div>
            {categorias.map(([valor, nombre, descripcion, Icono]) => (
              <a key={valor} href={`/catalogo?categoria=${valor}`} draggable={false}>
                <span className="tienda-categoria-icono">
                  <Icono aria-hidden="true" />
                </span>
                <span>
                  <strong>{nombre}</strong>
                  <small>{descripcion}</small>
                </span>
                <ArrowRight className="tienda-flecha" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      </div>

      <div className="tienda-mascota">
        <img
          src="/interfaz/ardilla.png"
          alt="Ardilla de UnivalleShop caminando con su mochila y una bolsa de compras"
          width="1345"
          height="1169"
        />
      </div>

      <section className="tienda-recomendaciones" aria-labelledby="titulo-recomendaciones">
        <div className="tienda-recomendaciones-cabecera">
          <div>
            <h2 id="titulo-recomendaciones">Recomendaciones <span>para ti</span></h2>
            <p>Elegidos según lo que has comprado</p>
          </div>
          <a href="/catalogo" draggable={false}>
            Ver todo <ArrowRight aria-hidden="true" />
          </a>
        </div>

        {cargando && <p className="tienda-recomendaciones-estado" role="status">Buscando recomendaciones para ti…</p>}

        {!cargando && error && (
          <div className="tienda-recomendaciones-estado">
            <p>No pudimos cargar tus recomendaciones en este momento.</p>
            <button
              type="button"
              className="tienda-recomendaciones-reintentar"
              onClick={() => setRecargar((n) => n + 1)}
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && recomendaciones.length === 0 && (
          <p className="tienda-recomendaciones-estado">
            Agrega productos al carrito o explora el <a href="/catalogo">catálogo</a> para ver sugerencias.
          </p>
        )}

        {!cargando && !error && recomendaciones.length > 0 && (
          <div className="tienda-recomendaciones-grid">
            {recomendaciones.map((producto) => (
              <TarjetaRecomendada
                key={producto.id ?? producto._id}
                producto={producto}
                agregarAlCarrito={agregarAlCarrito}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
