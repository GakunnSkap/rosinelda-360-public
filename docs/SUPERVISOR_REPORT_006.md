# SUPERVISOR REPORT 006 — Primer despliegue funcional
Actualización: 2026-12-13, America/Guayaquil. Sustituye el estado parcial del 12 de diciembre.

**Aplicación funcional con Turso real:** https://rosinelda-360.vercel.app . Despliegue Vercel production READY, validado desde Chromium sin login de Vercel. No es operación comercial real: datos, pagos y comprobantes de demostración. No se implementó Zero Waste ni se rediseñó la aplicación.

## Matriz de entrega
| Apartado | Estado | Evidencia |
|---|---|---|
| A. Autenticación GitHub/Turso/Vercel | Cumplido | CLI autenticadas; Turso resuelto con config set token por el director en su terminal, sin valor en chat/historial. |
| B. BD dedicadas, migración e inicialización controlada | Cumplido | turso-resources.json; migraciones 0000–0003, 22 tablas; BD demo y test aisladas. |
| B. Transacciones, reconfirmación, concurrencia, idempotencia, stock, anulación y roles | Cumplido | remote-tests.json: 9 escenarios PASS en BD test separada. |
| C. Repositorio dedicado privado e historial | Cumplido | https://github.com/GakunnSkap/rosinelda-360 ; commits y escaneo de todos los blobs históricos. |
| D. Despliegue HTTPS real, variables privadas, sin fallback local | Cumplido | production-tests.json y runtime-verification.json; cinco Secrets, LOCAL_PRODUCTION_PREVIEW ausente. |
| D. Vinculación automática GitHub–Vercel | Parcial | Vercel rechaza git connect (400): falta Login Connection GitHub. Desplegado por CLI; repo y commits existen, pushes no despliegan automáticamente. |
| E. Blob y publicación de fotografías | Parcial / bloqueado visual | Store vacío, flag 0; fallbacks comprobados en catálogo/POS/hero/historia/logo. No se autorizó ni subió ninguna fotografía. |
| F. Protección de cuentas demo | Cumplido con límites | Seis nuevas pruebas locales; producción deniega edición/creación/reset de identidades, roles y CSRF verificados. Sin prueba de carga/abuso distribuido. |
| G. Venta, rechazo, factura, inventario, dashboard, recarga y otra sesión | Cumplido | 9 comprobaciones de producción PASS, lectura independiente de Turso, 10 capturas reales. |
| G. Rendimiento inicial | Cumplido como muestra inicial | Una navegación Chromium desktop sin throttling; no es Lighthouse ni benchmark de carga. |
| H. Informe, commits, ZIP sanitizado | Cumplido | Paquete con documentos, URLs, evidencia, capturas y hashes. |

## A. Autorización y planes
Director autorizó expresamente bases demo/test, repositorio privado y despliegue público, solo gratuitos. Se reutilizó DEPLOYMENT_BLOCKERS_005.md; no se repitieron auditorías visuales locales ni recursos originales. GitHub y Vercel tenían sesión; Turso se autenticó mediante el mecanismo oficial, con entrada oculta del token por el director y sin imprimirlo. CLI Turso 1.0.34 / Vercel 69.1.0 en /tmp.

Turso informa **Plan: starter**, el nivel gratuito, **Overages disabled**. Cuotas: 100 BD, 5 GB, 500M filas leídas, 10M escritas y 3 GB sync. Solo se crearon dos BD limitadas a 64 MB cada una. Vercel confirma **Hobby**, construcción basic de dos cores; Blob incluido y vacío. No se contrató pago ni se habilitaron sobrecostes. GitHub no expuso el plan de la cuenta mediante API; únicamente se usó repositorio privado incluido en Free, sin servicios pagados. Hobby se limita a esta demo de evaluación no comercial.

## B. Turso real y garantías
Bases `rosinelda-360-demo-006` y `rosinelda-360-test-006`, región **aws-us-east-1** (Virginia, próxima a Vercel iad1). El identificador antiguo iad fue rechazado sin crear recursos; se consultó y usó la región válida. Se aplicaron las cuatro migraciones e inicializó una sola vez cada BD vacía, con datos ficticios existentes. No se importó la BD local ni datos personales.

El seed normal sigue prohibido en producción/remoto. Inicializador CLI exige destino dedicado explícito/coincidente y comprueba vacío **dentro de la transacción**. Escrituras agrupadas en batch; no se debilitan guardas, no hay seed/migración en build, endpoint de reset ni reposición pública. Tokens de BD con caducidad 90 días; fechas en turso-resources.json, valores privados excluidos.

Pruebas ejecutadas **solo en la BD test**:
1. Escritura transaccional y rollback controlado.
2. Persistencia entre clientes independientes.
3. Cotización 503→575 centavos: reconfirmación sin efectos comerciales y vuelto 425 al aceptar efectivo 1000.
4. Cobro duplicado concurrente: misma factura y un solo descuento de stock.
5. Numeración concurrente: dos números únicos.
6. Pago rechazado persistido, sin factura/consumo.
7. Stock insuficiente rechazado sin inventario negativo.
8. Anulación concurrente: restauración exacta una sola vez.
9. Roles del cajero y autenticación/sesiones remotas.

**9/9 PASS.** Ninguna prueba destructiva se ejecutó sobre la BD demo publicada; el recorrido público solo creó registros simulados y anuló su factura de forma normal, sin borrar evidencia.

## C. GitHub y publicación
Repositorio privado: https://github.com/GakunnSkap/rosinelda-360 . Rama master; historial progresivo conservado y nuevos commits de infraestructura/evidencia. Escaneo de todos los blobs históricos por patrones de JWT, claves privadas, tokens y archivos prohibidos: sin hallazgos. No contiene bases, fotografías originales ni tipografías propietarias. Open Sans incluida bajo OFL. Un escaneo por patrones no equivale a prueba matemática de ausencia de secretos.

README actualizado con stack, ERD, instalación, cuentas demo públicas, uso de IA y límites. La contraseña de demo documentada es deliberadamente pública, ficticia e inmutable en el modo de evaluación; no es una credencial privada de infraestructura. No se cambió la visibilidad del repositorio a público. No se enviaron recursos originales a servicios de generación.

## D. Vercel
Proyecto `rosinelda-360`, cuenta/equipo `gabriel-vallejo`, región **iad1**. Deploy **production READY**, URL pública verificada https://rosinelda-360.vercel.app . Build remoto correcto; paquete inspeccionado antes de subir: 108 archivos, sin secretos/DB/dependencias/medios originales. Se excluyeron .audit, .local, .env privados y public/media.

Cinco variables production verificadas por metadatos como **sensitive**: TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, EVALUATION_DEMO_MODE, MEDIA_PUBLICATION_AUTHORIZED, BLOB_READ_WRITE_TOKEN. Sus valores no se exportan. Modo de evaluación habilitado, publicación de recursos deshabilitada. **LOCAL_PRODUCTION_PREVIEW ausente**; producción exige libsql:// y token y rechaza ese preview bajo VERCEL. Lectura por un cliente independiente encontró en Turso la misma factura y pagos del navegador, descartando dependencia de una BD local para ese recorrido.

Cookies comprobadas en HTTPS: **Secure, HttpOnly, SameSite=Lax**. Rutas públicas, acceso autenticado, permisos de cajero y origen/CSRF comprobados. Catálogo, inventario, promociones, usuarios, configuración y facturas abren en el contexto correspondiente.

**Integración Git pendiente:** `vercel git connect` sigue rechazado por falta de Login Connection GitHub (400). El usuario debe resolverla en https://vercel.com/account/authentication y, si corresponde, autorizar solo rosinelda-360. No se ampliaron permisos a otros repositorios. El despliegue CLI funciona; los futuros pushes todavía no generan despliegues automáticos. La URL específica de deployment puede tener protección Vercel; el alias de producción anterior se comprobó sin esa autenticación.

## E. Blob y estado visual real
Store `rosinelda-360-media`, iad1, **0 archivos / 0 bytes**, vinculado a production. Token Secret, MEDIA_PUBLICATION_AUTHORIZED=0 y upload bloqueado también por el modo demo. No se subieron fotografías originales ni derivados. No se habilitó autorización por inferencia.

Catálogo/POS usan placeholders con nombre e icono. Hero/historia muestran sus fallbacks y la cabecera usa texto de marca cuando falta el logo. Esto permite operación real mientras se resuelven derechos; **no representa la presentación fotográfica final de 005**. Capturas inspeccionadas: POS tablet y catálogo móvil legibles. Limitación visible: fallback textual del footer tiene contraste deficiente sobre su fondo; se registra, no se inicia rediseño. SVG oficial, dirección, teléfono y horarios siguen pendientes.

## F. Seguridad de la demo
EVALUATION_DEMO_MODE=1 bloquea creación/alteración de usuarios, roles, cambio propio y reset de contraseñas: el jurado no puede perder acceso por cambios de otro evaluador. Comprobado en API/servicios y desde producción. Funciones de identidades permanecen disponibles en el entorno normal; no se eliminaron.

Sesiones demo de dos horas, tokens aleatorios hasheados en BD, roles en backend, validación Zod/origen y consultas parametrizadas preservados. request_limits añade límite durable/atómico de login por red y de mutaciones/cotizaciones por sesión; sujetos hasheados, sin IP sin hash. Fallos por red evitan bloqueo global de la cuenta compartida del jurado. Límites/expiración validados en pruebas locales, no mediante carga masiva en la demo. Cliente y referencia de transferencia se anonimizan en servidor. Sin pagos reales, reset público o datos personales.

Las cuentas y datos son compartidos: pueden modificarse precios/stock ficticios y consumirse cuotas. No se declara protección absoluta frente a abuso distribuido ni idoneidad comercial. Cuenta demo e infraestructura tienen credenciales separadas; la cuenta pública no puede leer las variables privadas.

## G. Producción y rendimiento
Recorrido completo desde la URL pública: pedido mediante UI → cotización → pago efectivo simulado → **factura INT-000001** → descuento de ingredientes → incremento del dashboard. Factura persistió al recargar y leerla en otra sesión de administrador. Pago de tarjeta rechazado registrado sin consumo/factura. Anulación motivada desde UI restauró exactamente stock y dashboard.

Comprobación independiente directa en Turso: factura número 1 en estado void, un intento aprobado y otro rechazado; los seis lotes iniciales volvieron a 50000 unidades base cada uno. Se conservan los movimientos y registros de la validación. **9/9 comprobaciones de producción PASS**.

Primera navegación pública Chromium desktop 1440×900, perfil nuevo, sin throttling:
- TTFB: **87 ms**.
- FCP/LCP observado: **1,384 s**.
- DOMContentLoaded: **1,376 s**; load: **2,099 s**.
- Documento de navegación: 6106 bytes transferidos (no es suma de todos los recursos).
Una sola muestra desde este entorno, con fallbacks sin fotografías; no comparar como carga comercial, Lighthouse ni rendimiento móvil real. No se inició optimización extensa.

Se incluyen **10 capturas WebP reales de producción**: inicio y menú desktop, menú/login móvil 390×844, POS vacío/con productos/pago/factura tablet 1024×768, dashboard y factura anulada desktop. Capturas fullPage pueden superar el alto de viewport. Antecedentes 005: 30 servicios y 14 E2E locales, reutilizados sin presentarlos como producción. Suite de servicios 006: **36/36**, incluidas seis nuevas; las seis afectadas se verificaron con bandera definitiva. Lint/tipos/build correctos; no se repitió auditoría visual local ni suite E2E local completa sin motivo.

## H. Entrega y próximos pasos
ZIP pequeño con informe, URLs verificadas, resultados remotos/producción, capturas, planes/bloqueos y hashes. Sin secretos, DB, archivos de autenticación, originales o dependencias. Fechas de expiración solo metadatos. Proyecto y documentación actualizados con commits; no se declara finalizado el enlace Git automático.

Pendientes concretos: (1) completar Login Connection GitHub–Vercel y vincular el repo; (2) autorización explícita de medios antes de activar el flag/subir el manifiesto; (3) SVG/contacto oficial; (4) renovar tokens antes de sus fechas registradas. No publicar repo a público, ampliar planes, rediseñar o implementar fases futuras sin instrucciones. Esperar al supervisor.
