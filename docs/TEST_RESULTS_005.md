# Resultados de pruebas — Tarea 005
Fecha: 2026-12-12. Ejecución final en el directorio existente, después de instalar las dependencias congeladas, migrar la BD local y aplicar medios de demostración.

**30 pruebas de servicios/integración y 14 recorridos Chromium aprobados. Cero fallos y cero omisiones finales.** Lint y typecheck aprobados. Build de producción aprobado dentro de `pnpm test:e2e`. Capturas contra `next start`, sin indicadores de desarrollo. SDK Blob probado solo en simulación, sin recursos remotos.

## Cobertura significativa
- Se conservan las 17 pruebas comerciales originales y los cuatro recorridos E2E originales; su preparación se adapta al protocolo obligatorio de cotización y a los controles nuevos.
- Regresión exacta 503→575 centavos, rechazo de cobro desactualizado sin intento aprobado/factura/salida; aceptación explícita, cancelación y vuelto recalculado.
- Cambios de IVA, descuento, promociones, caducidad de cotización, dueño de la cotización y ausencia de cotización. Reintento de pago aprobado mantiene el resultado incluso después de cambiar precio y caducar cotización.
- Stock compartido/vencido/insuficiente, FEFO, snapshots, fallo inyectado de factura y rollback, anulación motivada, restauración exacta/repetida/concurrente y numeración/cobro concurrentes en conexiones locales independientes.
- Edición de dos variantes del mismo producto sin afectar el precio de la otra, editor visual de variante/receta, ingreso de insumo/lote, promociones creadas/editadas/desactivadas y sincronización pública.
- Último administrador activo protegido, revocación de sesiones, cambio obligatorio de contraseña, permisos backend del cajero y validación CSRF.
- Validación de firma/MIME/tamaño de imagen, recodificación WebP, imágenes cargadas y fallback ante URL rota. Endpoint remoto deshabilitado (503) sin autorización/configuración.
- Persistencia/seed idempotente, catálogo desde BD, IVA en enteros y límites diarios de Ecuador: 04:59:59Z pertenece al día anterior; 05:00:00Z al día actual.
- Impresión CSS limpia, confirmación de anulación, carga/error/vacío, teclado/foco, acciones POS de 44 px y cobro accesible en 390×844 y 1024×768 sin scroll de toda la página.

## Controles ejecutados
- `pnpm --store-dir /home/gakunn/.local/share/pnpm/store install --frozen-lockfile`: PASS (2.25 s).
- `pnpm db:migrate`: PASS (2.63 s).
- `pnpm db:seed`: PASS (0.93 s).
- `pnpm media:apply`: PASS (1.02 s).
- `pnpm lint`: PASS (3.18 s).
- `pnpm typecheck`: PASS (3.52 s).
- `pnpm test --reporter=json --outputFile=.audit/task-005/vitest-results.json`: PASS (5.32 s).
- `pnpm test:e2e`: PASS (31.14 s).
- `pnpm media:upload`: PASS (0.99 s).

## Límites de la evidencia
No se midió cobertura instrumental de líneas/ramas; no se declara 100% de cobertura. Chromium emulado no sustituye Safari/Firefox ni un dispositivo real con teclado virtual. La impresión fue validada con media print, no impresora física. Subidas reales a Blob, Turso remoto y despliegue no se ejecutaron por restricción de fase. La comparación de contraste comprende combinaciones principales y estados revisados, no una certificación WCAG completa.

Los fallos intermedios fueron selectores ambiguos, coincidencia exacta de etiquetas de select y fixtures persistentes en reejecuciones. Se corrigieron selectores y aislamiento de pruebas. La evidencia final usa una BD E2E nueva por ejecución y no modifica la BD operativa.

Detalle de los 44 escenarios y controles sanitizados: evidence/results.json del paquete. No se incluyen traces, cookies, contraseñas ni reportes brutos que puedan contener datos de sesión.
