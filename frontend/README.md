# Frontend - UnivalleShop

Interfaz web de la tienda universitaria desarrollada con React y Vite.

## Cómo ejecutarlo

Desde la carpeta `frontend`, instala las dependencias e inicia el servidor de desarrollo:

```bash
npm install
npm run dev
```

La aplicación abre en `http://localhost:5173` y se conecta al `api-gateway` en el puerto `8080` (debe estar corriendo con `docker compose up`).

Al levantar el backend por primera vez con `docker compose up -d --build`, Catálogo crea ocho productos de demostración en MongoDB y usa las imágenes incluidas en `public/productos`. Inicia sesión y abre **Catálogo** para verlos.

## Búsqueda, sugerencias y pagos de prueba

- **Catálogo** consulta `GET /api/busqueda` para el texto, los filtros y el orden. El detalle sigue consultando Catálogo.
- **Inicio** consulta `GET /api/recomendaciones` para mostrar hasta cuatro productos disponibles. Prioriza las categorías de las compras confirmadas, excluye los artículos ya comprados y usa los productos recientes cuando todavía no hay historial.
- **Mis pedidos** permite simular la aprobación o el rechazo desde el detalle de un pedido pendiente. Es un entorno de pruebas sin cargos reales. Un rechazo devuelve las cantidades reservadas.

## Estructura

El proyecto está organizado por módulos siguiendo arquitectura hexagonal:

- `src/app`: rutas, páginas principales y configuración de proveedores.
- `src/modules/users`: inicio de sesión y registro con correo institucional.
- `src/modules/catalog`: listado, filtros y detalle de productos.
- `src/modules/orders`: carrito de compras y historial de pedidos.
- `src/shared`: cliente HTTP y componentes compartidos.
