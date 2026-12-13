# Estado vigente — Tarea008
Autorización del supervisor para cierre premium, recomendador acotado, QR imprimible, contacto verificable y SEO; sin cambios de arquitectura ni lógica comercial. El recomendador sustituye al constructor libre para preservar recetas/disponibilidad. Ver SUPERVISOR_REPORT_008.md, MATRIX_008.md y DEMO_WALKTHROUGH.md. Datos comerciales simulados; fuente institucional municipal enlazada. Plazo de objetivo18:50 Ecuador13-dic-2026.

---
# Estado vigente — Tarea007, 2026-12-13
Zero Waste, promociones reales, recursos oficiales y menú lateral implementados y verificados. Ver MATRIX_007.md, TEST_RESULTS_007.md y SUPERVISOR_REPORT_007.md. Plazo oficial13-dic-2026 23:59 Ecuador. Autorización Drive resuelta en Tarea007; fidelización/QR opcionales, constructor fuera de esta fase.

---
Registro histórico:

# Estado vigente — actualización Tarea 005
Ver REQUIREMENTS_005.md para la matriz implementada y probada. Tarea 005 autoriza A–H, sustituye la paleta antigua por siete colores, aprueba Open Sans y confirma Drive Rosinelda como Pack. SVG sigue pendiente. Implementación local completada; despliegue/publicación/recursos remotos no autorizados.

---
## Registro de requisitos del supervisor y auditorías anteriores
# Requisitos vigentes — Tarea 003
Procedencia: bases oficiales verificadas por supervisor externo, comunicadas en Tarea 003 el 2026-12-11. El PDF original aún no está disponible localmente; no se atribuyen páginas no verificadas. La auditoría de Tarea 001 se conserva debajo como registro histórico.

## Obligatorios verificados por supervisor
- Catálogo CRUD: sabores, conos, copas, toppings, bebidas; precio, categoría, imagen, estado activo/inactivo.
- POS: cantidades, descuento, subtotal, IVA y total. Dinero en centavos enteros; IVA configurable, 15% inicial.
- Pagos simulados: efectivo con vuelto, tarjeta aprobada/rechazada, transferencia con referencia; persistir intentos, incluidos rechazados.
- Facturas internas secuenciales: cliente/consumidor final, detalle, impuestos, pago, impresión y anulación motivada.
- Inventario: insumos, recetas, stock mínimo, ingresos/salidas/movimientos, impedir ventas sin stock. Venta atómica; anulación restaura stock exactamente una vez.
- Dashboard: ventas del día, productos más vendidos, stock bajo, totales por forma de pago.
- Roles administrador/cajero: cajero vende y consulta; no modifica catálogo, precios ni inventario.
- Sitio público: presentación, catálogo, promociones y contacto sincronizados.
- Turso obligatorio; backend/frontend en Vercel; imágenes en Vercel Blob. Sin APIs externas de datos ni pagos reales.
- Seed demostrativo permitido, sin información personal real.
- Entrega: GitHub público, commits progresivos, README con stack, IA, ERD, pruebas y credenciales demo. La publicación no está autorizada en esta fase.
- Vibe Pack obligatorio: SVG, tres colores e interacción. Contenido exacto pendiente.
- Rúbrica: funcionalidad/BD 35, UI/UX 35, pitch 20, repositorio 10.

## Alcance autorizado de Tarea 003
Fundamentos: esquema/migraciones, seed, autenticación, permisos servidor, APIs propias, transacciones e invariantes y navegación/base visual. Sin pulido visual definitivo, implementación de diferenciadores, recursos remotos ni publicación. Stack y arquitectura aprobados en PROJECT_CONTEXT.md. El detalle de alcance implementado y limitaciones se registra en SUPERVISOR_REPORT_003.md.

## Pendiente de evidencia primaria
PDF oficial, versión/fecha, entregables/calendario/descalificaciones no incluidos en comunicación y contenido exacto del Vibe Pack. No inferir requisitos adicionales.

---
## Registro histórico de Tarea 001 (superado por la comunicación anterior)
# Auditoría de requisitos
Fecha: 2026-12-11. Estado: NO se localizaron bases, reglamento ni documento del reto. No hay requisitos de concurso confirmados.

## Fuentes y alcance
- Encargo del director: `/home/gakunn/.codex/attachments/371eafc0-d37b-49a7-b2c3-93653d682d20/Pasted text.txt`, secciones A-H. Es instrucción de trabajo, no bases oficiales.
- `/home/gakunn/Downloads/Rosinelda /DOCUMENTO BRANDING ROSINELDA ORIGINAL con mockups.pdf`, página 1: documento completo de identidad, no reglamento del concurso.
- Copia del manual idéntica por SHA-256; no aporta requisitos adicionales.
- Inspección recursiva de recursos y Descargas; búsqueda por nombre y contenido extraíble de 104 PDF/DOCX/TXT/MD externos. Registro `.audit/search.json`. Un PDF externo no pudo extraerse; documentos escaneados sin texto no tienen cobertura OCR. ZIP Rosinelda: 96 entradas, ninguna ruta adicional frente a carpeta principal. No se inspeccionaron internamente todos los comprimidos ajenos al proyecto ni se investigó en web sin fuente oficial identificada.

## Obligaciones confirmadas del encargo, no del concurso
Inventario sin modificar originales; auditoría de evidencia; preparación documental; comprobar herramientas sin instalar paquetes; mantener secretos privados y recursos fuera de publicación. No desarrollar, crear BD remotas, publicar repositorios ni desplegar. Someter decisiones importantes al supervisor.

## Matriz de módulos preliminares
| Módulo mencionado por supervisor | Confirmación en bases | Información pendiente |
|---|---|---|
| Catálogo | No verificable | Campos, variantes, categorías, CRUD y disponibilidad |
| POS | No verificable | Flujo de venta, caja, comprobantes y operación táctil |
| Pagos | No verificable | Métodos, integración real o simulación |
| Facturación | No verificable | Alcance tributario, comprobantes y servicios externos |
| Inventario | No verificable | Productos/ingredientes, lotes, caducidades y descuentos |
| Dashboard | No verificable | Métricas, fórmulas, periodos y datos |
| Usuarios | No verificable | Roles, permisos y autenticación |
| Sitio público | No verificable | Contenido, catálogo, pedidos y conversión |

## Requisitos sin evidencia oficial
Todos pendientes: requisitos funcionales obligatorios; stack y requisitos técnicos; restricciones; criterios y pesos; entregables, fecha y modalidad; descalificaciones; Vibe Pack; colores e interacción obligatoria; repositorio (visibilidad, historial, licencias, README, evidencias de IA); despliegue y proveedor; datos exigidos. No convertir CLI disponibles ni propuestas del supervisor en requisitos.

## Datos oficiales disponibles
Manual: Ibarra, Ecuador; actividad y antigüedad desde 1988; descripción de productos artesanales y naturales; colores, tipografías y variantes visuales (p. 1, §§01-06). Fotografías y artes aportan nombres o categorías, no SKU ni precios. No se encontraron menú tarifado, costos, recetas, existencias, vencimientos, impuestos, usuarios ni ventas históricas. El dominio impreso en el manual no se verificó como vigente.

## Ambigüedades
No se puede comprobar que ocho módulos sean obligatorios, que existan interacciones o colores impuestos por Vibe Pack, ni resolver calendario y entregables. El branding no constituye autorización expresa para redistribuir fuentes o originales. Variantes de nombres de producto requieren normalización aprobada; no atribuir sabores a colores de helado ni inferir precios de fotos.

## Recomendación del ejecutor
Solicitar al supervisor bases, rúbrica, reto y Vibe Pack originales (o enlaces oficiales) y registrar su versión. Construir luego una matriz de trazabilidad antes de proponer stack o alcance competitivo. Esta recomendación no es requisito oficial.

## Actualización oficial Tarea007 — 2026-12-13
Organizador por WhatsApp, comunicado expresamente por supervisor/director: autorizado publicar logo/fotos/videos Drive oficial en Vercel y YouTube para concurso; usar información de redes sociales y datos institucionales simulados claramente identificados. Menú lateral animado es interacción válida VibePack. Helado del día informa a administradores/trabajadores sobre preferencias y oportunidades. Fidelización y QR de turnos son opcionales; no se implementan. SVG pendiente, conservar logo raster oficial; Open Sans OFL, sin fuentes propietarias. Plazo oficial domingo13-dic-2026 23:59 Ecuador (UTC−5). ZeroWaste/promociones/indicadores aprobados según DESIGN_007.md; sin IA externa y conservando atomicidad/idempotencia/FEFO/permisos.
