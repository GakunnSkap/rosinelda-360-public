# SUPERVISOR REPORT 007 — Zero Waste y recursos oficiales
Fecha de cierre documental: 2026-12-13T10:25:27-05:00 (Ecuador). Plazo comunicado: domingo13-dic-2026, 23:59 Ecuador (UTC−5).

**Funcional y verificado:** https://rosinelda-360.vercel.app . Módulo administrativo: https://rosinelda-360.vercel.app/admin/zero-waste . Vercel production READY, Turso real, recursos gratuitos existentes. Se conservaron las funcionalidades y garantías comerciales. Las cuentas, ventas, precios, recetas y stock son de demostración; los pagos siguen simulados.

## A. Actualizaciones oficiales
Fuente: instrucción Tarea007 del director/supervisor, que comunica confirmaciones del organizador por WhatsApp. Publicación del logo/fotos/videos Drive en Vercel/YouTube autorizada para concurso; menú lateral animado aceptado como interacción VibePack; información de redes sociales y datos institucionales simulados permitidos. Helado del día informa al equipo; fidelización y QR son propuestas opcionales. Se actualizaron REQUIREMENTS, DECISIONS, BRAND_GUIDELINES y bloqueos, sustituyendo la prohibición anterior de medios. No se requirió otra autorización de recursos oficiales.

## B. Recursos visuales oficiales activados
Se usaron manifiesto y script005, con comprobación SHA256 previa y autorización explícita. **24 derivados WebP, 810896 bytes:** 21 imágenes de producto, logo, hero e historia. Referencias actualizadas en Turso y verificadas en producción por HTTP200, MIME y SHA256; 22/22 productos activos (incluido el producto demo007 que reutiliza una foto oficial) apuntan al CDN. Categorías y POS consumen las mismas referencias. Logo/hero/historia/catálogo/POS mostraron imágenes reales, no solo fallbacks.

MEDIA_PUBLICATION_AUTHORIZED=1 está configurado como Secret de production. Se habilitó la conexión existente del Blob al mismo proyecto en development/production, conservando su modo de credenciales; OIDC oficial permitió ejecutar el script desde terminal sin extraer secretos al chat. El script ahora admite token privado u OIDC del almacén. Credencial de production preservada como sensitive. No se creó otro almacén ni se subieron originales indiscriminadamente. Open Sans OFL permanece; ninguna fuente propietaria se publicó.

SVG no encontrado entre recursos locales suministrados: se conserva logo raster oficial optimizado. Mocaccino mantiene la pieza gráfica oficial documentada en005 porque no había fotografía individual disponible. Los videos están autorizados, pero no fue necesario subirlos para este flujo.

## C. Motor determinista integrado
El motor consulta inventario, recetas, ventas y promociones en Turso. Detecta lotes próximos/caducados, exceso por cobertura o ausencia de demanda, baja rotación relativa y productos populares compatibles. No usa APIs de IA. Reglas iniciales visibles/configurables: próximo vencimiento7 días, historial30 días, cobertura excesiva30 días y margen mínimo30%. Son parámetros del modelo, no condiciones comerciales oficiales inventadas.

Recetas y existencias utilizables determinan el mínimo de porciones posibles por ingrediente. Caducados se excluyen. Costos proceden de lotes/consumo FEFO; ausencia de stock/costo utilizable impide calcular/aprobar, sin imputaciones ficticias. Costo0 es un dato explícito de BD; precio normal0 produce advertencia y no una promoción con cálculos indefinidos. Cantidades en g/ml/unidad por separado y dinero en centavos. La simulación separa IVA y muestra precio normal, costo estimado, descuento, precio promocional, margen, ingresos y beneficio bruto potenciales. No se presenta potencial como desperdicio evitado.

## D. Experiencia administrativa e inteligencia
Nueva sección Zero Waste en navegación principal/administrativa: indicadores, alertas de lotes, receta con foto real, simulador de descuento/cupo/vigencia, rentabilidad, diálogo de aprobación, campañas, reglas, descartes explícitos e historial de decisiones. Lecturas de análisis/métricas dentro de una transacción de lectura coherente para que ventas concurrentes no mezclen cifras.

Inteligencia separa popularidad de aprovechamiento. Ranking de productos vendidos y baja rotación; helado del día recomienda un producto con receta de helado, ventas registradas y disponibilidad, explicando la selección. No infiere un sabor individual por bola que no se registre en las ventas. Los trabajadores ven la sugerencia en POS y lectura de sabores sin costos internos; las funciones administrativas siguen protegidas en backend. Los costos internos de cotizaciones/reconfirmaciones se conservan en servidor y se eliminan de la respuesta al cajero.

## E. Promociones comerciales reales
Promociones por variante y producto padre, fechas inclusivas de Ecuador, descuento en puntos básicos, estado aprobado/pausado, cupo y vínculo a recomendación/lote. Publicación mediante confirmación explícita e idempotente. Ventana inicial hasta30 días y nunca posterior al vencimiento del lote; la selección de exceso recibe una fecha válida por defecto.

Catálogo público y POS muestran precio vigente y promoción; el precio base permanece. Se elige una oferta elegible por línea, mayor ahorro y desempate estable. Se rechaza acumular descuento manual con automático en un carrito. Si el cupo no cubre toda la cantidad de una línea, se cotiza esa línea a precio normal y se reconfirma; no hay sobrecargo silencioso. Una aprobación no reserva stock: venta y disponibilidad se revalidan.

Dentro de la transacción de cobro se comprueban vigencia, estado, cantidad, receta, costo, precio/margen y cupo; se reserva el uso solo al aprobar pago y stock. Cambios de condiciones invalidan la cotización y requieren reconfirmación. Idempotencia se comprueba antes de recalcular. Rechazo/rollback no consumen cupo, stock ni factura. Anulación restaura movimientos y libera cupo exactamente una vez.

## F. Aprovechamiento medible
Migración0004 agrega cuatro tablas (26 totales): commercial_promotions, promotion_redemptions, zero_waste_allocations y zero_waste_discards. Se conservan modelos previos. FEFO excluye caducados y registra por movimiento el lote/fecha/clasificación de riesgo al vender. Los indicadores netos se derivan de ventas completadas y costos reales de movimientos: porciones, unidades por ingrediente, unidades en riesgo consumidas, ingreso promocional sin IVA y beneficio bruto de ingredientes. Anulaciones se excluyen sin borrar historia. Descartes se registran explícitamente con cantidad, motivo, autor e idempotencia; no se deducen de salidas genéricas.

## G. Escenario demostrativo preservando producción
Se añadió únicamente un conjunto identificado zw007: producto de temporada demo, dos ingredientes/recetas, lotes estables, siete ventas históricas simuladas que suman14 porciones y lotes próximo/caducado. Fechas relativas al día de preparación, marcador y claves idempotentes. No se ejecutó seed general de producción ni se reinició/repuso indiscriminadamente la BD existente.

Ejemplo preparado: 120g de fruta +100g de helado por porción; costo declarado220 centavos, precio normal600. Lote próximo1200g (10 porciones de esa oportunidad), lote caducado600g excluido. Con los otros ingredientes, capacidad total79 porciones; oportunidad y cupo se muestran separadamente. Descuento20% → precio480, margen54,16%, IVA72 y cobro552 por una porción. Simulación de5 porciones: ingreso potencial2400 y beneficio bruto potencial1300, sin IVA.

## H. Vibe Pack
Menú lateral con transición de expansión/contracción, etiquetas accesibles, control por teclado y preferencias reduced-motion. Verificado en navegador y producción (capturas13–14). Cumplimiento de la interacción conforme aceptación del organizador comunicada en A; SVG queda pendiente de suministro, sin inventarlo.

## I. Resultados reales y despliegue
- **55/55 servicios/integración**: 36 existentes y19 nuevos, incluyendo margen, FEFO, unidades, expiración, costos faltantes/cero, lectura concurrente, privacidad DTO, cupo, rollback, vigencia, descarte, idempotencia/anulación.
- **17/17 Chromium E2E**: 14 existentes y3 nuevos; teclado/reduced-motion/móvil, simulador, aprobación, sincronización, fechas de exceso y permisos.
- **21/21 escenarios remotos** en BD test separada: 9 de regresión comercial y12 Zero Waste. Migración y pruebas allí antes de migrar producción; la lectura coherente se volvió a comprobar remotamente.
- Lint, typecheck y build: correctos. Sin fallos, omitidos o reintentos contabilizados como pruebas extra en el resultado final.
- **10/10 grupos de comprobación en producción**, incluidos costos privados en quote/requote, rechazo, reintento idempotente, roles y restauración; **14 capturas WebP reales**. Se ejecutó y repitió el ciclo tras la revisión final, reutilizando la misma campaña sin duplicar la aprobación.

Última venta de validación: **factura INT-000010**, pago simulado aprobado, stock consumido del lote próximo (120g fruta) y estable (100g helado), sin tocar caducados. Se registraron ingreso promocional480 y beneficio bruto260. Pago rechazado adicional sin consumo. Anulación motivada dejó stock, cupo e indicadores en sus valores previos. Lectura independiente directa de Turso confirma factura/venta void, una redención y dos asignaciones históricas para esa venta, dos consumos y sus dos restauraciones; caducado600g y lote próximo1200g permanecen. Campaña aprobada, cupo5 y uso neto0 al verificar; el jurado puede continuar la demostración. Los indicadores actuales netos0 son correctos después de anular, no se simula desperdicio evitado.

Producción READY: dpl_BEfyc4JnQmF8ocDs1iVBeTt8cken; código de aplicación 9021ed0abd8c7717d8f493846d34baa0fd76dfd0. Cinco variables de production verificadas como sensitive, LOCAL_PRODUCTION_PREVIEW ausente. Sin fallback local. Repo privado con historial/commits progresivos y escaneo de todos los blobs sin hallazgos de patrones de secretos o archivos prohibidos. Ese escaneo no es una garantía matemática. Git connect volvió a responder400 por Login Connection; se conservó deploy CLI, como autorizó el supervisor, sin esperar intervención.

## J. Entrega y límites
Paquete con informe, matriz, capturas, manifiesto/URLs y evidencia de hashes, pruebas, método, guía demo, esquema, cuotas y bloqueos. No incluye secretos, DB, fuentes binarias, originales ni dependencias. Recursos: Turso Starter gratuito/sobrecostos desactivados, dos BD limitadas a64MB; Vercel Hobby/Blob existente, 24 objetos y810896 bytes. No se contrató plan pagado. Repositorio permanece privado.

Pendientes no bloqueantes: SVG no suministrado y login connection GitHub–Vercel para despliegue automático. Contacto institucional sigue pendiente aunque ahora se permite simularlo; no fue necesario añadir datos personales ni inventar contacto. Solo Chromium/emulación; no se afirma certificación WCAG completa, carga masiva, otros navegadores o impresión física. Las reglas/estimaciones están documentadas y los datos demo están marcados. Constructor, fidelización y QR permanecen fuera de alcance. Esperar instrucciones del supervisor.
