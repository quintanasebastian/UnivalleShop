# Pagos de prueba

Recibe `POST /pagos` desde Pedidos mediante la red de Docker. Cada pago guarda el ID de pedido, importe en centavos y resultado simulado en MongoDB. El caso de uso reutiliza el primer resultado registrado para un pedido y detecta cambios de importe. La API se mantiene interna. El navegador paga mediante la ruta de Pedidos del Gateway. Las decisiones son simuladas y no se solicitan datos de tarjetas.
