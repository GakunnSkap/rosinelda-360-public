# Estado vigente009 — leer antes del registro histórico
26 tablas, Turso demo/test reales, promociones comerciales automáticas y Zero Waste implementados. Sesiones demo de2h. Los párrafos anteriores a007 que afirman promociones solo editoriales, sin Zero Waste o sin pruebas remotas son históricos. Ver [ERD actual](ERD_009.md), esquema fuente y migraciones0000–0004. Corrección009: planificación FEFO de toda la cesta en orden binario de variante, mismo orden de ejecución y desempate de lotes; no se promete un lote dos veces.

---
# Modelo vigente — actualización Tarea 005
21 tablas. Migraciones nuevas: 0001 (sale_quotes, checkout_requests) y 0002 (users.must_change_password). Las garantías anteriores se conservan y prueban.

```mermaid
erDiagram
 users ||--o{ sale_quotes : solicita
 users ||--o{ checkout_requests : confirma
 users ||--o{ sessions : autentica
 sales ||--o{ payment_attempts : intenta
 sales ||--|{ sale_items : conserva
 sales ||--o| invoices : emite
```

sale_quotes: PK aleatoria, FK usuario, cart_key, snapshot JSON, fingerprint y expiración. Contiene líneas/nombres/variantes/precios/cantidades/recetas, impuesto, descuento y revisión de promociones. checkout_requests: clave PK global, FK actor, hash canónico de solicitud y resultado JSON; preserva reconfirmaciones y resultados aprobados/rechazados. El hash incluye quoteId y cuerpo validado. JSON CHECK e índices de usuario/caducidad.

Cobro: autenticar actor → buscar resultado idempotente → cargar cotización propia → recalcular precio/IVA/descuento/receta/promociones dentro de write transaction → comparar. Divergencia guarda nueva cotización/resultado requote y no crea venta aprobada, pago aprobado, factura o consumo. Sin divergencia, reutiliza venta pendiente propia o crea nueva, aplica snapshots actuales y ejecuta la operación atómica existente. Rechazo comercial queda persistido sin stock/factura. Cotizaciones e intentos conservan información de su momento; factura/venta finalizada no se reescribe.

No se trata un total del cliente como autoridad. Reintentos confirmados se resuelven antes de caducidad/reprecio para no duplicar. Nueva cotización aceptada requiere una clave de intento nueva; siempre vuelve a verificarse. Las promociones actuales son informativas: su revisión forma parte del fingerprint, sin inventar un motor de descuentos.

users.must_change_password restringe sesión a cambio de contraseña/logout; reset revoca sesiones. Edición/desactivación del último admin se comprueba bajo transacción de escritura. Unidad de insumo existente inmutable. Historial de lotes/movimientos y límites anteriores siguen vigentes. El resto del ERD y tablas se conserva abajo; el número histórico de 19 se amplió a 21.

---
# Base de datos e invariantes
Fuente de requisitos: bases verificadas por supervisor externo, Tarea 003. PDF original aún no disponible localmente. Esquema: `src/lib/db/schema.ts`; migración inicial generada con Drizzle en `drizzle/`; migrador `scripts/migrate.ts`.

## Modelo ERD
```mermaid
erDiagram
 users ||--o{ sessions : autentica
 users ||--o{ sales : registra
 users ||--o{ inventory_movements : autoriza
 users ||--o{ audit_events : ejecuta
 categories ||--o{ products : agrupa
 products ||--|{ product_variants : ofrece
 product_variants ||--o{ recipes : necesita
 ingredients ||--o{ recipes : compone
 ingredients ||--o{ inventory_batches : contiene
 inventory_batches ||--o{ inventory_movements : registra
 sales ||--|{ sale_items : incluye
 product_variants ||--o{ sale_items : referencia
 sale_items ||--o{ inventory_movements : consume
 inventory_movements o|--o| inventory_movements : restaura
 sales ||--o{ payment_attempts : intenta
 sales ||--o| invoices : factura
 payment_attempts ||--o| invoices : acredita
 products ||--o{ promotion_products : promociona
 promotions ||--o{ promotion_products : vincula
```
`invoice_sequences`, `settings` y `login_attempts` son tablas independientes de configuración/coordinación; no se fuerza una FK artificial para representarlas en ERD.

## Tablas y relaciones
| Tabla | Propósito y restricciones relevantes |
|---|---|
| users | Username UNIQUE, hash scrypt, rol CHECK admin/cashier, activo booleano CHECK |
| sessions | SHA-256 de token aleatorio como PK; FK usuario, caducidad y creación en milisegundos; índices por usuario y expiración |
| categories | Categoría UNIQUE; seed: sabores, conos, copas, toppings, bebidas y cafetería |
| products | Nombre, categoría FK, URL de imagen Blob opcional, activo CHECK |
| product_variants | FK producto, nombre UNIQUE por producto, precio entero no negativo, activo CHECK |
| ingredients | Nombre UNIQUE, unidad base CHECK g/ml/unit, stock mínimo entero no negativo |
| inventory_batches | FK insumo, lote, fecha de caducidad ISO, saldo entero no negativo, costo por unidad en centavos; índice FEFO |
| recipes | FK variante + insumo UNIQUE, unidades base enteras positivas |
| inventory_movements | FK lote/ítem/actor, delta entero con signo por tipo, costo/nombre/unidad históricos; source_movement_id FK UNIQUE para restauración |
| sales | FK cajero, estado CHECK pending/completed/void, fingerprint del carrito, cliente demo, snapshots de subtotal/descuento/IVA/total; CHECK aritmético e índice fecha |
| sale_items | FK venta/variante; snapshots nombre, variante, cantidad, precio y receta JSON validado |
| payment_attempts | FK venta; clave idempotente UNIQUE, hash de solicitud, método/resultado CHECK; recibido, vuelto y referencia; índice UNIQUE parcial para un solo aprobado por venta |
| invoices | FK venta UNIQUE y pago UNIQUE; número UNIQUE, estado, motivo/actor/fecha/clave de anulación; CHECK de consistencia de anulación |
| invoice_sequences | Contador entero positivo por serie; serie interna inicial 1 |
| promotions | Título, descripción y estado activo CHECK; informativas, sin descuentos automáticos en esta fase |
| promotion_products | FK promoción/producto, vínculo UNIQUE |
| settings | Clave PK, valor; tax_bps inicial 1500, modo demo y contacto pendiente |
| audit_events | FK actor, acción, entidad, detalles JSON y fecha; índice por fecha |
| login_attempts | Hash de username como PK; contador y bloqueo temporal persistente |

## Invariantes comerciales
1. Moneda USD en centavos enteros; stock/recetas en unidades base enteras. CHECK de tipo integer evita decimales guardados por afinidad SQLite. Importes acotados a 2.147.483.647. Entradas de API validadas con Zod, longitudes y límites.
2. El cliente envía variante/cantidad/descuento/cliente/pago; nunca precio, total, impuesto ni rol confiable. El servidor obtiene el catálogo y tax_bps de BD. Zod rechaza campos extra. El descuento es un monto, no porcentaje; lo pueden aplicar ambos roles dentro del subtotal (sin política adicional inventada).
3. Base imponible = subtotal − descuento; IVA redondeado al centavo más cercano, empate hacia arriba: floor((base × tax_bps + 5000) / 10000). Total = base + IVA. Valor inicial 15%; solo admin puede cambiarlo; no altera ventas anteriores.
4. Transacción de escritura libSQL: crear/reutilizar venta pendiente y snapshots → validar intento → verificar demanda agregada de insumos compartidos → consumir lotes por FEFO → registrar pago aprobado → incrementar secuencia → emitir factura → completar venta → auditar → COMMIT. El orden de inserción del intento precede al consumo dentro de la misma transacción; no es observable hasta commit. Cualquier error revierte todo.
5. Un rechazo de tarjeta, efectivo insuficiente o falta de stock persiste como intento rechazado; venta pendiente, sin factura ni movimiento de salida. Las entradas inválidas o peticiones sin permiso se rechazan antes de ser intentos de pago. No se simula cobro si no se puede persistir la transacción.
6. Idempotencia: clave global única + hash del cuerpo canónico + identidad del cajero. Mismo intento devuelve su resultado; cambiar cuerpo/actor con la misma clave da 409. Otro intento de venta cerrada da 409. Un reintento rechazado usa nueva clave y saleId, mantiene carrito y snapshots originales; cambiar carrito requiere nueva venta. No hay reserva de stock mientras esté pendiente.
7. Stock útil: solo lotes con expires_on >= fecha de Ecuador (America/Guayaquil). Demanda se agrega antes de consumir. Cada decremento es condicional `remaining_units >= usado`; CHECK impide saldo negativo incluso ante error del servicio. No se crean recetas implícitas: un producto sin receta no puede venderse.
8. Numeración: SELECT + incremento del contador dentro de la misma transacción de escritura, con número UNIQUE y venta UNIQUE. No se calcula MAX()+1 fuera de transacción. Las anulaciones conservan el número y no reutilizan secuencias.
9. Anular (solo administrador) requiere motivo y clave. Restaura cada consumo desde movimientos originales a su lote original, con mismo costo/nombre/unidad; nunca consulta la receta o precio actual para reconstruirlo. Movimiento restaurado referencia consumo mediante UNIQUE. Misma anulación repetida devuelve resultado; una clave/motivo/actor diferente para factura anulada da 409. Estado, restauración y auditoría atómicos. Un lote restaurado ya vencido seguirá no disponible para venta.
10. Snapshots históricos en sale_items, sales y movimientos: modificar producto, receta, costo o IVA no reescribe la historia. No hay APIs de edición/borrado de ventas cerradas o movimientos. CRUD de producto usa desactivación lógica al eliminar, preserva FK.
11. Dashboard filtra ventas completadas del día de Ecuador; excluye anuladas y pagos rechazados, agrupa formas de pago y cantidades vendidas. Stock bajo usa saldo no vencido. Historial completo y analítica avanzada fuera de esta fase.
12. Permisos se verifican en páginas/API y de nuevo dentro de servicios de escritura consultando usuario activo/rol en BD. Token opaco de 256 bits, solo hash persistido, cookie HttpOnly/SameSite=Lax/Secure en producción, expiración a 8 horas y logout revocando sesión.

## libSQL local, producción y concurrencia
Desarrollo: `file:.local/rosinelda.db`; migraciones locales habilitan WAL. Pruebas usan archivos temporales y conexiones independientes. Producción: se exige TURSO_DATABASE_URL libsql:// y TURSO_AUTH_TOKEN; nunca fallback local. No se creó ni probó una base remota en esta fase.

Se usa Drizzle para esquema/migraciones y consultas tipadas del catálogo/usuarios. Operaciones comerciales usan SQL parametrizado sobre transacciones `@libsql/client` para controlar el límite atómico y condiciones de actualización explícitamente. No se interpolan entradas de usuario en SQL.

Corrección de compatibilidad versionada: `patches/@libsql__client@0.18.0.patch` cambia solo BEGIN interactivo del driver local (ESM/CJS) a `db.exec` a través de executeMultiple, para finalizar correctamente un BEGIN fallido por SQLITE_BUSY. El fallo original y esta causa están descritos en [incidencia oficial #352](https://github.com/tursodatabase/libsql-client-ts/issues/352). Es una corrección del fallo de adquisición, no una afirmación de resolver todos los errores posibles del driver. No altera HRANA/Turso remoto. `write()` reintenta solo adquisición de lock (8 intentos con espera acotada); nunca reejecuta un commit ambiguo ni toda la venta automáticamente. Siempre intenta rollback y cierra transacción ante error.

Operaciones de administración, seed, sesiones y cobros usan el mismo helper transaccional. Migraciones requieren ejecución exclusiva sin servidor local escribiendo. No escribir directamente al archivo con herramientas externas mientras esté en uso. Las pruebas de concurrencia comprueban numeración única, misma clave, último stock y doble anulación sobre conexiones distintas.

## Límites actuales
La integridad entre estado de venta, pago aprobado y factura se garantiza por el servicio transaccional y sus pruebas; no se declara que acceso SQL arbitrario pueda preservar todas las invariantes. CHECK/FK/UNIQUE sí cubren integridad estructural y límites monetarios/stock. No se implementó contabilidad SRI, pagos reales, reglas de promociones automáticas, reservas, multiempresa ni Zero Waste. Interfaces avanzadas de variantes/recetas/insumos y políticas comerciales posteriores requieren dirección del supervisor.

## Infraestructura 006
Migración 0003_public_demo_limits: request_limits con id hash, window_start, hits, expires_at e índice de expiración; 22 tablas. Snapshot Drizzle coherente verificado con generación sin cambios. Límite por sujeto/ventana atómico; purga de expirados, sin almacenar IP sin hash. No hay nuevas entidades comerciales. Seed remoto agrupado en una transacción y limitado por inicializador CLI a una base dedicada vacía, sin seed en build o endpoints. Aplicación real de migraciones/Turso pendiente por autenticación.

## Turso real — verificado 2026-12-13
BD rosinelda-360-demo-006 y rosinelda-360-test-006, Starter gratuito/sobrecostes desactivados, aws-us-east-1, 64 MB máximo cada una. Migraciones 0000–0003 aplicadas e inicialización vacía controlada. Nueve casos remotos PASS en test; nueve comprobaciones desde URL production PASS. Lectura independiente encuentra factura1 void, un pago aprobado y otro rechazado, seis lotes restaurados a50000 unidades cada uno. Tokens DB90 días en variables sensitive, no se exportan sus valores; fechas en evidencia. Ninguna BD local se usa en Vercel y LOCAL_PRODUCTION_PREVIEW está ausente. Registros de validación permanecen, sin reset público.

## Tarea007 — cierre2026-12-13
Migración0004_soft_zodiak crea commercial_promotions, promotion_redemptions, zero_waste_allocations y zero_waste_discards:26 tablas verificadas en Turso. Cupos reservados/liberados en transacciones existentes; snapshots de precio/costo, asignaciones por movimiento/lote y riesgo al vender. Descartes explícitos/idempotentes. Read transaction coherente para análisis/métricas. DDL probado en test antes de producción; sin reinicializar datos. Venta10 void, dos consumos/dos restauraciones, redención histórica retenida, cupo usado0, expirado600g y riesgo1200g al verificar. Ver runtime-proof y método007.

### Relaciones de la extensión007
```mermaid
erDiagram
 PROMOTIONS ||--o| COMMERCIAL_PROMOTIONS : reglas
 PRODUCT_VARIANTS ||--o{ COMMERCIAL_PROMOTIONS : variante
 INVENTORY_BATCHES ||--o{ COMMERCIAL_PROMOTIONS : lote_objetivo
 COMMERCIAL_PROMOTIONS ||--o{ PROMOTION_REDEMPTIONS : uso
 SALE_ITEMS ||--o| PROMOTION_REDEMPTIONS : snapshot
 INVENTORY_MOVEMENTS ||--o| ZERO_WASTE_ALLOCATIONS : atribucion
 COMMERCIAL_PROMOTIONS ||--o{ ZERO_WASTE_ALLOCATIONS : campana
 INVENTORY_MOVEMENTS ||--o| ZERO_WASTE_DISCARDS : clasificacion
```
