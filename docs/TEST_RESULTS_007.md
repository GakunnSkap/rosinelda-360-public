# Pruebas y evidencia007
## Servicios e integración
55/55, 36 existentes y19 Zero Waste/cierre. Incluye FEFO/caducados, unidades/porciones, costos faltantes/cero, margen, aprobación idempotente/stale, no acumulación, vigencia/cupo concurrente, rechazos, rollback inyectado, anulación exacta, descartes, lectura concurrente coherente, DTO privado y fecha válida de exceso.
## Navegador local
17/17 Chromium, 14 existentes y3 nuevos. Último build y corrida completos aprobados, sin omitidos. Incluye flujo Zero Waste, margen, autorización, sincronización, teclado, reduced-motion, móvil y rol. Un selector ambiguo con el anunciador de Next se ajustó durante desarrollo; resultado final sin fallos. Las repeticiones no se cuentan como casos extra.
## Turso remoto aislado
9 escenarios existentes +12 específicos =21/21. Migración/demo y pruebas en base test antes de producción. Pruebas con modificación de fixture/concurrencia nunca contra producción. Lectura coherente también comprobada en la base remota.
## Producción
10/10 grupos, 24 imágenes oficiales HTTP/MIME/SHA256, 14 capturas. Detección/simulación/aprobación, precios, roles/sesiones, privacidad quote/requote, pedido/pago/factura, FEFO/consumo/costos/ingresos, idempotencia, rechazo, anulación y menú/móvil. Ciclo repetido al cerrar la revisión: última factura10 anulada. Lectura independiente Turso confirma26 tablas, redención/asignaciones y restauración. No se midió porcentaje de líneas, carga masiva o certificación de accesibilidad.
## Comprobaciones estáticas
Lint, typecheck y build correctos. Comandos locales: pnpm lint, pnpm typecheck, pnpm test, pnpm test:e2e. En remoto los scripts de verificación exigen URL test explícita; no ejecutar contra la BD demo. No se introdujeron dependencias nuevas ni IA externa.
