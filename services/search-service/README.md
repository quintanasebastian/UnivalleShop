# Búsqueda

`GET /api/busqueda` en el Gateway consulta este servicio. Búsqueda mantiene su propio índice en MongoDB, actualizado desde la API de Catálogo al recibir una consulta si venció la ventana de dos segundos. La búsqueda compara nombre y descripción sin distinguir mayúsculas o tildes. Admite categoría, rango de precio, disponibilidad y orden. El detalle y el inventario se consultan en Catálogo.
