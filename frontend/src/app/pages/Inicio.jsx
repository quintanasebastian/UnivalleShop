import { useEffect, useState } from 'react';
import { ArrowRight, Headphones, Laptop, NotebookPen, Package, UserRound } from 'lucide-react';

const categorias = [
  ['tecnologia', 'Tecnología', 'Para tus clases y proyectos', Laptop],
  ['papeleria', 'Papelería', 'Apunta todas tus ideas', NotebookPen],
  ['accesorios', 'Accesorios', 'Para acompañarte cada día', Headphones],
];

const moneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

function ImagenRecomendada({ src, nombre }) {
  const [fallo, setFallo] = useState(false);

  if (!src || fallo) {
    return (
      <span className="tienda-categoria-icono" aria-hidden="true">
        <Package />
      </span>
    );
  }

  return (
    <img
      className="tienda-producto-recomendado"
      src={src}
      alt=""
      width="48"
      height="48"
      loading="lazy"
      onError={() => setFallo(true)}
    />
  );
}

export default function Inicio({ perfil, obtenerRecomendaciones }) {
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

        <section className="tienda-recomendaciones" aria-labelledby="titulo-recomendaciones">
          <h2 id="titulo-recomendaciones">Recomendaciones para ti</h2>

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
                <a
                  key={producto.id}
                  className="tienda-recomendado-tarjeta"
                  href={`/catalogo?producto=${encodeURIComponent(producto.id)}`}
                >
                  <ImagenRecomendada src={producto.imagen} nombre={producto.nombre} />
                  <span className="tienda-recomendado-info">
                    <strong>{producto.nombre}</strong>
                    <small>{moneda.format(producto.precio)}</small>
                  </span>
                  <ArrowRight className="tienda-flecha" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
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
    </main>
  );
}
