# Ficha de proyecto - SmartPass integrado en Tienda Estilo Moda

## Proyecto original
Tienda Estilo Moda es una tienda demostrativa de sneakers y streetwear. Conserva catálogo, cuentas, inventario por talla/color, carrito, reservas temporales de cinco minutos, checkout simulado y administración.

## Capa SmartPass agregada
Cada pedido confirmado genera un pase digital con folio público y token QR aleatorio. El QR abre la ficha pública del pase; la API sigue siendo la autoridad que decide si puede utilizarse.

## Estados del pase
- ACTIVO: emitido y dentro de su vigencia.
- UTILIZADO: validado por primera vez; no puede volver a activarse.
- VENCIDO: terminó la vigencia configurada.
- CANCELADO: el pedido fue cancelado antes de utilizar el pase.

La vigencia predeterminada del pase de retiro es de 7 días (`PASE_VIGENCIA_DIAS`). El equipo puede acordar otra política para su entrega.

## Base y colecciones
Base existente: `tienda_estilo_moda`.
Colecciones: `productos`, `usuarios`, `pedidos`, `cupones`, `resenas` y `reservas`.
El pase se almacena como subdocumento `pase` dentro del pedido; no se reemplazan las reservas temporales del carrito.

## Rutas SmartPass
- `GET /pase/<token>`: consulta pública del pase.
- `GET /qr/pase/<token>.png`: imagen QR del pase.
- `GET /admin/pases`: tablero protegido de estadísticas.
- `GET /admin/pases/validador`: escáner y captura manual, solo administrador.
- `POST /api/admin/pases/validar`: valida atómicamente un pase activo.

## Innovación
Cuenta regresiva de cinco minutos para reservas de carrito, basada en `vence_en` de MongoDB. También se permite compartir el enlace del pase.

## Demostración
1. Reservar un producto con talla/color.
2. Confirmar el pedido simulado.
3. Mostrar el folio y QR generado.
4. Consultar el pase desde otro dispositivo.
5. Escanear una vez (ACEPTADO) y por segunda vez (RECHAZADO).
6. Mostrar el cambio de estado en MongoDB y el tablero.
