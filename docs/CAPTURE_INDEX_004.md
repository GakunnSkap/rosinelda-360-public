# Índice de capturas

Auditoría local, datos DEMO aislados. JPEG calidad 82, sin cambio de CSS/HTML para las capturas. Viewports: escritorio 1440 × 900, móvil 390 × 844, tablet POS 1024 × 768. Las capturas «completa» conservan el ancho y extienden la altura para documentar scroll. Algunas vistas de pago/carrito están desplazadas verticalmente para mostrar los controles reales. El indicador N pertenece a next dev y no al producto.

| Archivo | Pantalla/estado | Viewport | Tipo |
|---|---|---|---|
| capturas/01-inicio-escritorio.jpg | Inicio público | 1440 × 900 | Viewport |
| capturas/01-inicio-movil.jpg | Inicio público | 390 × 844 | Viewport |
| capturas/02-menu-escritorio.jpg | Catálogo público | 1440 × 900 | Viewport |
| capturas/02-menu-movil-completa.jpg | Catálogo público | 390 × 844 | Página completa |
| capturas/02-menu-movil.jpg | Catálogo público | 390 × 844 | Viewport |
| capturas/03-login-escritorio.jpg | Login | 1440 × 900 | Viewport |
| capturas/03-login-movil.jpg | Login | 390 × 844 | Viewport |
| capturas/04-dashboard-escritorio.jpg | Dashboard administrador (vacío) | 1440 × 900 | Viewport |
| capturas/04-dashboard-movil.jpg | Dashboard administrador (vacío) | 390 × 844 | Viewport |
| capturas/05-catalogo-admin-escritorio-completa.jpg | Catálogo administrativo | 1440 × 900 | Página completa |
| capturas/05-catalogo-admin-escritorio.jpg | Catálogo administrativo | 1440 × 900 | Viewport |
| capturas/05-catalogo-admin-movil-completa.jpg | Catálogo administrativo | 390 × 844 | Página completa |
| capturas/05-catalogo-admin-movil.jpg | Catálogo administrativo | 390 × 844 | Viewport |
| capturas/06-inventario-escritorio-completa.jpg | Inventario | 1440 × 900 | Página completa |
| capturas/06-inventario-escritorio.jpg | Inventario | 1440 × 900 | Viewport |
| capturas/06-inventario-movil-completa.jpg | Inventario | 390 × 844 | Página completa |
| capturas/06-inventario-movil.jpg | Inventario | 390 × 844 | Viewport |
| capturas/07-pos-vacio-escritorio.jpg | POS vacío | 1440 × 900 | Viewport |
| capturas/07-pos-vacio-movil.jpg | POS vacío | 390 × 844 | Viewport |
| capturas/07-pos-vacio-tablet.jpg | POS vacío | 1024 × 768 | Viewport |
| capturas/08-pos-productos-escritorio.jpg | POS con productos | 1440 × 900 | Viewport |
| capturas/08-pos-productos-movil.jpg | POS con productos | 390 × 844 | Viewport |
| capturas/08-pos-productos-tablet.jpg | POS con productos | 1024 × 768 | Viewport |
| capturas/09-pago-escritorio.jpg | Pago integrado en POS, sin pantalla separada | 1440 × 900 | Viewport |
| capturas/09-pago-movil-completa.jpg | Pago integrado en POS | 390 × 844 | Página completa |
| capturas/09-pago-movil.jpg | Pago integrado en POS, sin pantalla separada | 390 × 844 | Viewport |
| capturas/09-pago-tablet-completa.jpg | Pago integrado en POS | 1024 × 768 | Página completa |
| capturas/09-pago-tablet.jpg | Pago integrado en POS, sin pantalla separada | 1024 × 768 | Viewport |
| capturas/10-factura-escritorio-completa.jpg | Factura completa con impuestos y pago | 1440 × 900 | Página completa |
| capturas/10-factura-escritorio.jpg | Factura emitida y recargada | 1440 × 900 | Viewport |
| capturas/10-factura-movil-completa.jpg | Factura completa con impuestos y pago | 390 × 844 | Página completa |
| capturas/10-factura-movil.jpg | Factura emitida y recargada | 390 × 844 | Viewport |
| capturas/11-promociones-escritorio.jpg | Promociones | 1440 × 900 | Viewport |
| capturas/11-promociones-movil.jpg | Promociones | 390 × 844 | Viewport |
| capturas/12-usuarios-escritorio.jpg | Usuarios | 1440 × 900 | Viewport |
| capturas/12-usuarios-movil.jpg | Usuarios | 390 × 844 | Viewport |
| capturas/13-login-cargando-movil.jpg | Estado de carga login | 390 × 844 | Viewport |
| capturas/14-login-error-movil.jpg | Error real de credenciales inválidas (campo contraseña vacío) | 390 × 844 | Viewport |
| capturas/15-pago-rechazado-tablet.jpg | Pago rechazado real | 1024 × 768 | Viewport |
| capturas/16-dashboard-con-venta-escritorio.jpg | Dashboard con venta desde BD | 1440 × 900 | Viewport |
| capturas/16-dashboard-con-venta-movil.jpg | Dashboard con venta desde BD | 390 × 844 | Viewport |
| capturas/17-pos-busqueda-vacia-tablet.jpg | Búsqueda sin coincidencias sin mensaje específico | 1024 × 768 | Viewport |
| capturas/18-imagen-ausente-escritorio.jpg | Producto con URL guardada pero sin imagen renderizada | 1440 × 900 | Viewport |

## Secuencia de datos
Las pantallas iniciales usan el seed (Copa Rosinelda 300 centavos). La comprobación de sincronización lo cambia a 437: la factura 1 y el dashboard posterior reflejan 503 centavos con IVA. Una prueba posterior con POS abierto cambia a 500 y confirma cobro de 575 frente a estimación antigua de 503. Estos cambios son solo fixtures de auditoría, no precios comerciales. Los estados se capturaron secuencialmente, no todos sobre un único instante de BD.

Pago no tiene ruta/modal independiente: es un formulario dentro del POS. Todas las doce interfaces pedidas tienen representación existente; algunas son parciales. Las variantes completas permiten ver controles fuera del primer viewport sin ocultar el problema de desplazamiento.
