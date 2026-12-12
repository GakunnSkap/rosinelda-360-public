# Matriz de requisitos actualizada — Tarea 005
Fuentes: requisitos oficiales verificados por supervisor externo en Tarea 003; correcciones/guía nueva autorizadas en Tarea 005 (2026-12-12). PDF original no disponible localmente. La guía nueva sustituye la paleta anterior; Drive oficial confirmado como Vibe Pack, SVG todavía pendiente.

| Requisito | Estado actual | Evidencia |
|---|---|---|
| Catálogo CRUD, búsqueda y filtros | Cumplido local | Editor visual, activación lógica, variantes, fotos, paginación; E2E operación y sincronización |
| Variantes exactas y recetas por variante | Cumplido local | IDs exactos en PUT; prueba con dos variantes; receta visual persistida |
| POS cantidades/descuento/subtotal/IVA/total | Cumplido local | Importes enteros, revisión/cotización/pago; pruebas monetarias y flujos |
| Precio mostrado frente a cobrado | Corregido y probado | Cotización de servidor, comparación final transaccional y modal 5,03/5,75; aceptar/cancelar |
| Cambios de impuestos/descuentos/promociones | Cumplido en modelo actual | Fingerprint de cotización y revalidación; promociones informativas, descuentos manuales explícitos |
| Pagos simulados y todos los intentos comerciales válidos | Cumplido local | Efectivo/vuelto, tarjeta, transferencia; rechazos persistidos e idempotencia |
| Facturas internas, filtros, detalle, impresión y anulación | Cumplido local; papel no verificado | Paginación/fechas/estado/búsqueda; media print y confirmación motivada |
| Inventario completo | Cumplido local | Insumos, recetas, lotes/caducidad, mínimos, ingreso/salida, movimientos paginados y bloqueo de stock |
| Atomicidad / snapshots / restauración exacta / concurrencia | Cumplido en pruebas locales | Tests originales preservados y cotizaciones nuevas; no se probó Turso remoto |
| Dashboard desde BD | Cumplido local | Ventas, top, pagos, mínimos, serie de siete días y prueba de frontera diaria Ecuador |
| Administrador y cajero | Cumplido local | Permisos servidor, API/servicios, edición/desactivación, reset protegido y último admin |
| Imágenes públicas/admin/POS y fallback | Corregido y probado | WebP reales, alt, tamaños, carga diferida, fallback y prueba de URL rota |
| Blob seguro | Preparado; remoto no verificado | Admin + autorización explícita, 4 MB, firma/MIME/dimensiones y recodificación; sin credenciales responde 503 |
| Sitio público/editorial y sincronización | Implementado y probado localmente | Hero real, historia, categorías, destacados/menú/promociones/Contacto desde BD |
| Dirección/teléfono/horarios oficiales | Pendiente de datos | Permanecen vacíos/por confirmar; configuración disponible sin inventar información |
| Sistema visual nuevo | Aplicado | Siete hex exactos, Open Sans OFL local, logo raster oficial sin redibujar |
| SVG e interacción específica del Pack | Pendiente de organizador | SVG aún no cargado; interacciones propias no se presentan como cumplimiento del SVG/Pack |
| POS tablet/escritorio | Cumplido a tamaños probados | Columnas e independientes; total/cobro visibles; 1024×768 y 1440×900 |
| POS móvil | Cumplido a tamaño probado | Barra inferior/panel, safe areas CSS, 390×844; hardware/teclado virtual real no verificado |
| Administración móvil | Implementada y revisada | Navegación compacta, listados/card y acciones en dos columnas sin solapamiento |
| Accesibilidad básica / contraste | Verificado parcialmente | Foco/teclado/etiquetas, reduced motion, parejas principales AA; sin auditoría integral de lector de pantalla |
| Turso + Vercel + Blob en producción | Preparación; despliegue no ejecutado | Configuración estricta, migraciones y script Blob; no fallback silencioso |
| Repositorio público final | Pendiente por restricción | Commits locales por fases, README/IA/ERD; no publicación |
| Zero Waste | No implementado, conforme a alcance | Datos de caducidad preparados; sin controles ficticios ni recomendaciones |

Rúbrica mantenida: funcionalidad/BD 35%, UI/UX 35%, pitch 20%, repositorio 10%. No se asigna puntuación propia ni se declara finalización del concurso.
