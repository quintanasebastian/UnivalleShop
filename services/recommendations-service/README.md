# Recomendación

`GET /api/recomendaciones` en el Gateway envía la identidad validada a este servicio. Recomendación consulta por HTTP el historial de Pedidos del titular y los productos de Catálogo. Prioriza las categorías de compras confirmadas y excluye artículos ya comprados o sin existencias. Sin compras, empieza por los productos recientes. Su MongoDB guarda un perfil derivado por usuario, con expiración de 24 horas, para reutilizar cantidades cuando el historial confirmado no cambia.
