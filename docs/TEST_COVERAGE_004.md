# Pruebas y cobertura de auditoría 004

Commit auditado: a460490. Aplicación sin cambios; no se repitió instalación, lint, typecheck, build ni la suite completa. Se reutilizan logs de Tarea 003 porque los hashes de la implementación coinciden. Las cifras antiguas son evidencia histórica local, no pruebas remotas ni ejecuciones nuevas.

- Tarea 003: Vitest **17/17**, Playwright **4/4**, instalación/migración/seed/lint/typecheck/build aprobados (evidencia/task-003-validation.json y extracto).
- Tarea 004: **7 controles nuevos: 5 correctos, 2 fallos funcionales observados**. No incluyen como éxitos los problemas de instrumentación; las esperas/selectores se corrigieron. No se instaló software ni generó cobertura instrumental de líneas/ramas. No se afirma un porcentaje de cobertura.

| Riesgo solicitado | Evidencia reutilizada o nueva | Resultado / límite |
|---|---|---|
| Persistencia después de recarga/reapertura | tests/business.test.ts:19; E2E 003:4; control 004 precio/factura | Correcto: archivo reabierto en 003; recarga de catálogo y factura en 004 |
| Precio en POS / sincronización pública | Controles 004 1, 3, 7 | Correcto tras recargar; falla consistencia de POS que ya estaba abierto |
| Dinero en centavos / IVA / descuento | business:54; control 004 3 | Correcto: 437 + 66 = 503; pruebas antiguas de descuento/redondeo |
| Pago rechazado persistente | business:59,64; control 004 2, BD aislada | Correcto, sin factura ni consumo |
| Venta atómica y rollback | business:94, log 17/17 | Correcto en prueba local con fallo de factura inyectado; no repetido |
| Stock agregado / vencido / insuficiente | business:70, log 17/17 | Correcto en pruebas locales previas; no repetido |
| FEFO, snapshot, anulación exacta | business:75,84,89 | Correcto en 003, incluyendo cambio de receta/precio y anulación simultánea |
| Doble cobro / respuesta perdida | business:65,106; E2E 003:26 | Correcto con misma clave y conexiones; respuesta perdida cubierta |
| Numeración concurrente | business:98 | Correcto con conexiones libSQL locales distintas; Turso remoto no probado |
| Permisos servidor cajero | business:33; E2E 003:9; control 004 5 | Diez rutas de escritura devuelven 403 con sesión de cajero |
| Dashboard desde BD | business:75 (excluye anulación); control 004 4 | API y SQL independiente coinciden con venta/forma de pago/cantidad; frontera de medianoche no probada |
| Imágenes del catálogo | Control 004 6, fuente y DOM | FALLO: URL persistida, cero img en artículo público; POS tampoco usa imagen |
| Carga/error/vacío | Capturas 04,07,13,14,15,17 | Login carga/error real, POS vacío, dashboard vacío, rechazo. Búsqueda sin resultados carece de mensaje específico |
| Datos comerciales en BD | Revisión de servicios, páginas y seed | Precios/stock/métricas consultan BD; seed ficticio y aviso DEMO. Copy institucional es estático |

## Controles nuevos (detalle)

1. **PASS** — Cambio de precio persistente y catálogo/POS sincronizados al recargar. Evidencia estructurada en audit-results.json.

2. **PASS** — Rechazo por UI registrado en BD sin factura ni stock descontado. Evidencia estructurada en audit-results.json.

3. **PASS** — Cambio de precio utilizado por servidor y factura persistente tras recarga. Evidencia estructurada en audit-results.json.

4. **PASS** — Dashboard desde BD: coincidencia de API, cálculo SQL independiente y UI. Evidencia estructurada en audit-results.json.

5. **PASS** — Permisos backend del cajero en todas las familias de escritura. Evidencia estructurada en audit-results.json.

6. **FAIL** — Imagen de catálogo almacenada y representada en UI. Evidencia estructurada en audit-results.json.

7. **FAIL** — Cambio de precio con POS ya abierto: consistencia del importe mostrado y cobrado. Evidencia estructurada en audit-results.json.

## Métodos y límites
La BD de auditoría se creó bajo /tmp y no reemplazó la base existente. Capturas mediante Chromium/Playwright, llamadas a API de la aplicación y consultas SQL independientes solo a la BD aislada. Las rutas de mutación protegidas se probaron como cajero antes de validar el cuerpo; 403 en las diez familias comprobadas. Sin recursos remotos, datos personales, tarjetas reales ni APIs externas de datos.

Fallos de arnés resueltos: espera durante transición de login, ejecución de evaluate en navegación, recarga prematura de factura, selector textbox para input search y alert genérico frente al error de formulario. La primera transición login regresó a /login; en reintento la sesión/API eran válidas. No se concluye defecto persistente de autenticación: queda observación intermitente a investigar. No se cambió la aplicación para capturar.

No hay auditoría WCAG completa, lector de pantalla, zoom 200%, impresora física, varios husos en frontera de día, pruebas remotas ni medición de rendimiento. Los CHECK/FK/UNIQUE y flujos se heredan de la evidencia 003, sin presentar ejecución histórica como nueva.


## Observación de instrumentación de capturas
En la factura completa aparece «1 Issue» del indicador de next dev. El log registra una advertencia de hidratación cuyo diff muestra únicamente style caret-color:transparent añadido al input de motivo, compatible con el ocultamiento del caret durante la captura de Playwright. No se ha probado la causa sin capturas y no se clasifica como defecto funcional confirmado de la aplicación. Se conserva la captura con el indicador y el extracto sanitizado en evidencia/capture-warning.txt; revisar sin instrumentación si se investiga.
