# SUPERVISOR_REPORT_004 — auditoría funcional y visual
Fecha: 2026-12-11, America/Guayaquil. Commit base: a460490.

## Resultado ejecutivo
Fundamentos comerciales sólidos en la evidencia local, interfaz todavía provisional y varios requisitos de entrega incompletos. Se capturaron **43 imágenes** de las doce interfaces solicitadas, sus resoluciones y estados adicionales. **7 controles nuevos: 5 correctos y 2 fallos confirmados**: imágenes no renderizadas y precio obsoleto en POS abierto. Se reutilizaron **17 pruebas comerciales y 4 E2E aprobadas de Tarea 003**, sin reejecutarlas innecesariamente. No se modificó lógica, UI, dependencias o configuración funcional; no se desplegó ni publicó.

Requisitos: docs/REQUIREMENTS.md, actualización Tarea 003, basada en bases verificadas por supervisor externo. PDF original y Vibe Pack exacto siguen sin estar disponibles localmente. Las categorías de estado describen evidencia local: cumplido, parcial, ausente, no verificado; no certifican producción ni sustituyen rúbrica.

## Matriz de los ocho módulos oficiales
| Módulo | Estado | Implementación real / carencias | Evidencia |
|---|---|---|---|
| Catálogo | **Parcial** | CRUD de producto y variante inicial, precio/categoría/estado persistidos; borrado lógico. URL de imagen guardada pero no mostrada. Falta gestión visual completa de variantes; editar producto modifica la primera variante ordenada por ID. | Capturas 02/05/18; controles 1 y 6; services/catalog.ts:10-20; menu/page.tsx:4; workbench.tsx:14-15 |
| POS | **Parcial** | Cantidad, descuento, subtotal, IVA y total desde servidor funcionan. POS cargado antes de un cambio conserva estimación anterior y cobra nuevo importe sin reconfirmar. Flujo táctil/móvil largo. | Capturas 07/08/09; control 7; pos.tsx:8-23; business:54 |
| Pagos simulados | **Cumplido (local)** | Efectivo/vuelto, tarjeta aprobada/rechazada y transferencia con referencia; persistencia de intentos y resultado idempotente. Pago integrado en POS, sin pantalla independiente. | Capturas 09/15; controles 2/3; business:59-65; E2E 003:26 |
| Facturación interna | **Parcial** | Secuencia, snapshots, cliente/consumidor final, impuestos/pago, anulación motivada y restauración probadas. Pantalla e impresión por navegador existen; salida impresa final no verificada en esta auditoría. | Capturas 10 completas; business:75-106; invoice-actions.tsx:4; CSS de impresión |
| Inventario | **Parcial** | Insumos, recetas, lotes, mínimos, movimientos y stock protegido en BD/servicios. UI muestra saldos, ingresos y salidas; no editor visual de recetas/insumos ni listado de movimientos/caducidades completo. | Capturas 06; services/catalog.ts:26-52; business:70-89; APIs recipes/batches/movements |
| Dashboard | **Cumplido (local)** | Ventas del día, más vendidos, stock bajo y formas de pago calculados desde BD, excluyendo anulaciones. Vista vacía y una venta comprobadas. Frontera de medianoche pendiente de prueba. | Capturas 04/16; control 4; services/catalog.ts:57-63; business:75 |
| Usuarios/roles | **Cumplido para roles; gestión parcial** | Admin/cajero, sesión y permisos servidor. Cajero recibe 403 en diez mutaciones; consulta/venta permitidas. Administración visible solo lista/creación; no edición/baja/reset de cuentas. | Captura 12; control 5; business:25-49; auth/service.ts; API y workbench.tsx:18 |
| Sitio público | **Parcial** | Inicio, catálogo y promociones desde BD; contacto es texto pendiente de confirmar. Menú sin imágenes, branding y contenido de promoción provisionales. | Capturas 01/02/11/18; control 1; app/page.tsx:4 y menu/page.tsx:4 |

### Requisitos transversales
| Requisito | Estado | Evidencia / alcance |
|---|---|---|
| Centavos enteros, IVA configurable 15% inicial | Cumplido local | Esquema CHECK, totals(), settings/tax; business:54 y control 3 |
| Persistencia tras recargar | Cumplido local | Controles 1 y 3; reapertura de archivo en business:19 |
| Atomicidad, stock insuficiente, idempotencia, restauración única y secuencia concurrente | Cumplido en pruebas locales | Logs 003 sin cambios de código; referencias completas en TEST_COVERAGE.md |
| Snapshots y prevención de saldos negativos | Cumplido en alcance probado | Schema y business:41,70,75,94; DATABASE.md |
| API propia y validación de roles/precios en servidor | Cumplido local | Control 5, Zod, servicios; precio cobrado se obtiene de BD aunque el POS quede desactualizado |
| Sin datos comerciales hardcodeados en vistas | Cumplido en revisión | Precio/stock/métricas desde consultas; seed explícitamente ficticio. Copy institucional y valores de entrada iniciales son estáticos, no precios reales |
| Estados de carga, error y vacío | Parcial | Capturas 04/07/13/14/15/17; faltan mensaje de búsqueda sin resultados y estados uniformes de páginas/tablas |
| Turso en producción | No verificado | Guard de configuración y soporte libSQL presentes; sin base remota autorizada |
| Vercel backend/frontend e imágenes Blob | Ausente como recurso remoto | Fase remota no autorizada; URL Blob se valida, upload/render no completos |
| Vibe Pack SVG/3 colores/interacción | No verificado | Contenido exacto pendiente; paleta actual provisional |
| GitHub público al entregar | Ausente por restricción vigente | Historial local existente; no se publica en esta fase |
| Repositorio README/ERD/IA/pruebas/demo | Cumplido documental local | README y DATABASE.md existentes; contraseñas demo del README excluidas del ZIP |

## Comprobaciones nuevas y hallazgos funcionales
**F01 — P1: importe mostrado y cobrado pueden diferir al cambiar precio con POS abierto.** Reproducción en dos operaciones de la misma BD aislada: POS cargado con unidad 437, estimación con IVA 503; administrador cambia a 500; el cobro se aprueba por 575 sin actualizar/reconfirmar los 503 visibles. El backend calcula con la BD y conserva atomicidad; la interfaz queda obsoleta. Evidencia: audit-results.json/livePriceRisk, control 7; `src/components/pos.tsx:8-23`, `src/lib/services/sales.ts:39-52`. Tras recarga normal sí refleja 437 y cobra 503 correctamente (controles 1/3). Requiere decisión y corrección posterior; no se implementó.

**F02 — P1: imagen del producto no llega a la interfaz.** Se creó un producto DEMO con URL HTTPS Blob válida sintácticamente y se comprobó persistencia por API. El artículo público contiene cero img; POS solo recibe/muestra nombre, categoría y precio. No se necesita descargar una imagen para comprobar la ausencia del elemento. Evidencia: control 6 y captura 18; `src/app/menu/page.tsx:4`, `src/components/pos.tsx:6,23`. CRUD/almacenamiento del campo no equivalen a visualización.

**F03 — P2: edición de múltiples variantes ambigua (revisión estática).** API de edición toma ID de producto y actualiza primera variante ORDER BY id LIMIT 1; UI presenta una fila por variante y envía productId. Con varias variantes podría modificar una distinta a la seleccionada. Seed actual usa una por producto: no se declara fallo dinámico reproducido. `src/lib/services/catalog.ts:17`, `src/components/workbench.tsx:12-15`.

**F04 — P2: gestión operativa incompleta en UI.** Recetas/movimientos tienen API; caducidades, lotes y mantenimiento de insumos/variantes no están disponibles como interfaz completa. Un producto nuevo sin receta no puede venderse; depende de API. Usuarios solo creación/lista; promociones creación/lista (PUT disponible en backend). Son límites reales del fundamento, sin pantallas añadidas para ocultarlos.

Persistencia/moneda: actualización 300→437, precio público y POS tras recarga, venta 437+66=503 y factura tras recarga comprobados. Rechazo de tarjeta: un intento rejected, cero factura y stock idéntico antes/después. Dashboard: API, suma SQL independiente, cantidad vendida y total de tarjeta coinciden (una venta completada de 503 al capturar). Prueba posterior de precio abierto añade otra venta solo al fixture; capturas son secuenciales.

## Evidencia visual solicitada
Las doce pantallas existen como página o estado de una página: inicio, catálogo, login, dashboard, catálogo admin, inventario, POS vacío/con productos/pago, factura, promociones y usuarios. **Pago no es ruta/modal separada**; se capturó el formulario existente. La factura cuenta con viewport y documento completo en ambas resoluciones. Pantallas de administración son funcionalidad parcial descrita en matriz.

- Escritorio 1440×900 y móvil 390×844: pantallas generales y facturas.
- POS: además tablet 1024×768; carrito/pago móvil desplazados hacia la sección real; suplementos completos muestran la longitud del recorrido.
- Adicionales: dashboard vacío y con venta, carga/error real de login, pago rechazado, búsqueda sin coincidencias y ausencia de imagen.
- CAPTURE_INDEX.md enumera **43 archivos**, viewport y tipo. Capturas JPEG calidad 82. No se eliminó ni recoloreó contenido de la aplicación. El indicador N visible es de next dev.

## Auditoría visual y accesibilidad
No se rediseñó. Hallazgos por archivo (líneas estables del commit base):

### src/components/pos.tsx / src/app/globals.css
- `src/app/globals.css:3` — **P1 ergonomía móvil/tablet:** carrito móvil empieza aproximadamente en y=4635 px, después de 21 productos. A 1024×768 el recibo con dos productos mide unos 859 px y comienza cerca de y=279; la acción de cobro queda fuera del primer viewport. Un panel sticky más alto que la pantalla fuerza scroll y dificulta revisión/cobro. Capturas 07-09, completas y métricas JSON. Controles principales sí tienen altura mínima 44 px.
- `src/components/pos.tsx:23` — **P2 vacío sin guía:** búsqueda sin coincidencias deja grilla vacía sin mensaje ni acción para limpiar. Captura 17.
- `src/app/globals.css:3` — **P2 contraste de controles:** borde #8a9cb0 frente a blanco ≈2,81:1 y frente al panel ≈2,66:1. Revisar campos que dependen de ese borde para reconocerse; referencia de [W3C, SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html): información visual necesaria de controles requiere 3:1. No se aplica automáticamente a todo borde decorativo ni a controles inactivos. Texto principal 11,32:1, secundario 5,68:1 y azul/blanco 7,37:1 calculados desde CSS. No se certifica conformidad WCAG completa.
- `src/app/globals.css:3` — **P3 interacción:** no hay diferenciación propia de hover/pressed; cursor wait se aplica a todo disabled, incluso carrito vacío. Sin min-width:0/break-word explícitos en todas las zonas: textos extremos no verificados.

### src/components/workbench.tsx / navegación
- `src/components/workbench.tsx:12` — **P2 tabla móvil:** viewport útil 358 px, tabla 582 px; columnas Activo/Acciones fuera de vista hasta desplazar horizontalmente. No hay indicación explícita de scroll. No se observó overflow horizontal de toda la página. Captura 05 móvil y métricas.
- `src/components/workbench.tsx:12-19` — **P2 jerarquía:** crear/editar queda después de 21 filas; sin búsqueda/paginación. Botones de edición incluyen nombres largos y hacen ruidosa la columna de acciones. Forms administrativos reducen legibilidad en móvil y quedan bajo el pliegue.
- `src/components/navigation.tsx:6`, `src/app/admin/layout.tsx:3` — **P2 navegación:** no estado actual aria-current/selección visual; menú global más submenú repetido consume mucho alto móvil. Captura 05 móvil.
- `src/components/workbench.tsx:12`, `src/components/invoice-actions.tsx:4` — **P2 acciones:** desactivar es inmediato, sin confirmación/undo. Anular exige motivo, pero no un paso separado de confirmación. No cambia las garantías transaccionales.

### Marca, contenido y consistencia
- `src/app/page.tsx:4`, `src/app/globals.css:2-3` — **P2 identidad provisional:** wordmark tipográfico de sistema, icono Lucide dentro de forma celeste y secciones genéricas. Tipografía/espacios son consistentes, pero el catálogo carece de fotos y la experiencia aún no expresa productos, tradición ni Vibe Pack de forma distintiva. Su origen es la base provisional autorizada, no un rediseño definitivo rechazado.
- `src/app/page.tsx:4` — **P2 contenido pendiente:** contacto sin dirección/teléfono confirmados y promoción demostrativa; no sustituirlos por datos inventados.
- `src/components/login-form.tsx:4`, `src/components/workbench.tsx:9-19` — **P2 validación accesible:** errores a nivel formulario, sin asociación aria-describedby/aria-invalid a cada campo ni foco guiado al primer error; autocorrección/autocomplete/name no uniformes en controles POS. Carga con texto y disabled existe. Capturas 13/14.

Puntos favorables comprobados: etiquetas de campos, controles semánticos, nombres accesibles de botones de icono, foco sólido y enlace Saltar al contenido, formatos Intl, media query de movimiento reducido, sin zoom bloqueado en código revisado. No se detectó desbordamiento global a los tamaños capturados; scroll interno de tabla y contenido debajo del viewport se documentan, no se ocultan. Sin pruebas de lector de pantalla, zoom 200%, teclado virtual, safe areas o contraste de todos los estados.

La revisión tomó como guía [Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md), además de observación directa y métricas. Solo recomendaciones de presentación pertinentes; no se convierten reglas editoriales en requisitos oficiales del concurso.

## Pruebas, límites e integridad
TEST_COVERAGE.md enlaza cada riesgo pedido a pruebas históricas o nuevas. Sin porcentaje de líneas/ramas medido. Atomicidad, stock insuficiente, anulaciones y numeración concurrente reutilizan evidencia suficiente de Tarea 003 (mismo código), no se reejecutaron por producir nuevas capturas. Turso/Vercel/Blob y salida física impresa siguen sin verificación.

Hubo incidencias de instrumentación: primer tránsito de login volvió a login, un evaluate durante navegación perdió contexto, recarga de factura antes de terminar navegación y selector de búsqueda incorrecto. Se corrigieron solo esperas/selectores del arnés. Login/API con sesión válidos en recorridos posteriores; el primer comportamiento queda como observación intermitente, sin concluir fallo persistente ni modificar auth. El error de login se recapturó esperando el mensaje del formulario, no el anunciador genérico de ruta.

BD nueva aislada en /tmp; ningún recurso original, dato operativo existente ni archivo de aplicación fue modificado. Evidencia de hashes en source-integrity.json. Solo se entregan documentación, esquema/migración, resultados sanitizados y capturas. Sin tokens, contraseñas, cookies, BD, dependencias, fuentes o medios originales en el ZIP. Scripts de auditoría privados locales excluidos del paquete.

## Prioridad propuesta al supervisor (sin implementación)
1. Resolver reconfirmación/sincronización de importes con POS abierto y visualización de imágenes.
2. Revisar edición de variantes y completar operación de recetas/inventario.
3. Dirigir ergonomía POS/tablet/móvil, navegación, jerarquía y contraste de campos.
4. Confirmar Vibe Pack y contenido/derechos antes de pulido de marca o fase remota.
Esperar instrucciones; no se autoriza ni ejecuta ninguna corrección desde esta auditoría.


## Observación de instrumentación de capturas
En la factura completa aparece «1 Issue» del indicador de next dev. El log registra una advertencia de hidratación cuyo diff muestra únicamente style caret-color:transparent añadido al input de motivo, compatible con el ocultamiento del caret durante la captura de Playwright. No se ha probado la causa sin capturas y no se clasifica como defecto funcional confirmado de la aplicación. Se conserva la captura con el indicador y el extracto sanitizado en evidencia/capture-warning.txt; revisar sin instrumentación si se investiga.
