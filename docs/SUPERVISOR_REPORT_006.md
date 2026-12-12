# SUPERVISOR REPORT 006 — Infraestructura y primer despliegue
Fecha: 2026-12-12, America/Guayaquil.

**Estado: PARCIAL; producción funcional todavía no disponible.** Autorización explícita del director recibida para recursos gratuitos y despliegue público de evaluación. El paso pendiente es autenticación de Turso. No se declara una URL funcional, conexión remota ni pruebas de producción que no se hayan realizado.

## A. Preparación
Se reutilizó DEPLOYMENT_BLOCKERS_005.md y la documentación del proyecto; no se repitió la auditoría visual. GitHub y Vercel autenticados y verificados con red autorizada. CLI oficiales Turso 1.0.34 y Vercel 69.1.0 instaladas en /tmp, sin cambiar perfiles. Vercel confirma Hobby. Turso aún no autentica: el usuario informó error en el enlace de retorno. Se solicitó el mecanismo oficial alternativo `turso auth login --headless` en su terminal, sin secretos por chat.

## B. Turso — pendiente
No se creó ninguna BD por falta de autenticación; no hay migración/seed remoto ni persistencia/transacciones remotas verificadas. Preparados un destino demo y otro test separados, Free y límite 64 MB, sujetos a verificar plan/cuota antes de crearlos. Script CLI de inicialización exige URL dedicada explícita coincidente y tablas vacías comprobadas dentro de la transacción. El seed normal sigue cerrado en producción y remoto. No existe endpoint de reset ni seed de build. Se agrupan las escrituras para evitar exceder el plazo de transacción remota; conserva idempotencia local comprobada. Tokens deben expirar y permanecer privados.

Preparado `scripts/verify-remote.ts`, **todavía no ejecutado contra Turso**: transacción/rollback, persistencia con otro cliente, cotización 503→575/reconfirmación, cobro repetido concurrente, numeración concurrente, pago rechazado, stock insuficiente, restauración exacta/anulación concurrente y roles. Rechaza URLs fuera de la BD dedicada test y exige coincidencia explícita; no borra producción.

## C. GitHub — repositorio privado creado
Repositorio verificado: https://github.com/GakunnSkap/rosinelda-360 . Rama master, historial progresivo conservado. No se cambió su visibilidad a público. Escaneo de todos los blobs históricos por patrones de credenciales, claves y JWT: sin hallazgos; sin DB, fotografías originales ni fuentes propietarias. Es comprobación por patrones, no garantía matemática. Open Sans está bajo OFL. README actualizado con stack, ERD, instalación, cuentas ficticias públicas, límites y uso de IA; no contiene credenciales privadas. Sin funciones pagadas contratadas; la API de GitHub no expuso el plan de la cuenta.

## D. Vercel — proyecto preparado, sin despliegue funcional
Proyecto `rosinelda-360`, equipo `gabriel-vallejo`, **Hobby**, región iad1. CLI local vinculada al proyecto. La conexión automática al repo fue rechazada con «add a Login Connection to your GitHub account first (400)»; el usuario informó que no puede completarla. Se solicitó únicamente el texto del error por el mecanismo oficial, sin secretos. El futuro primer deploy puede hacerse por CLI mientras esa integración permanece pendiente.

Variables de production verificadas como **sensitive**: EVALUATION_DEMO_MODE, MEDIA_PUBLICATION_AUTHORIZED y BLOB_READ_WRITE_TOKEN. Valores establecidos: modo de evaluación habilitado y publicación de imágenes deshabilitada. No se configuró LOCAL_PRODUCTION_PREVIEW ni tokens/URL Turso aún. Configuración de build sin migración/seed. Se mantiene la exigencia de libsql:// y token en producción; VERCEL impide el preview local. Build optimizado y TypeScript correctos. Cookies Secure y comportamiento real HTTPS todavía no verificados porque no existe deploy.

## E. Blob y bloqueo visual
Almacén `rosinelda-360-media` creado y conectado a production, iad1, **0 bytes / 0 archivos**, incluido en Hobby. Token protegido como sensitive; no se subió ninguna fotografía, original ni derivado. MEDIA_PUBLICATION_AUTHORIZED permanece 0. Carga también bloqueada en la demo pública. ProductImage conserva fallback; se añadió fallback textual de marca si falta el logo, sin inventar un logo oficial. Catálogo/POS/hero/historia/logo deben validarse desde la URL real con fallbacks cuando Turso permita desplegar. Derechos y SVG oficial siguen pendientes.

## F. Protección de evaluación
EVALUATION_DEMO_MODE=1 no permite crear usuarios, cambiar roles/cuentas, resetear contraseñas ni cambiar la propia contraseña desde accesos públicos compartidos; mantiene esas funciones en el entorno normal. Protecciones en API y servicios de identidad. Así un evaluador no puede bloquear al jurado apropiándose de las cuentas. Sesiones de demo de dos horas, tokens aleatorios guardados como hash, permisos de backend y origen/CSRF preservados. No hay reset público.

Migración 0003 añade request_limits (22 tablas): límites durables/atómicos de login por red y de mutaciones/cotizaciones por sesión. Solo se guarda hash del sujeto; en Vercel se usa x-forwarded-for sobrescrito por la plataforma. Fallos de login demo se separan por red para que un tercero no bloquee globalmente la cuenta del jurado. Ventanas expiradas se purgan. Cliente y referencia de transferencia se anonimizan en servidor. No hay pagos reales ni seed con datos personales. Las cuentas y BD son compartidas: pueden alterarse precios/stock ficticios y consumir cuota; no es infraestructura comercial ni protección absoluta contra abuso distribuido.

## G. Resultados reales
- Suite de servicios/integración: **36/36 aprobadas**, incluidas seis nuevas de seguridad. Tras fijar la bandera definitiva se repitieron únicamente las seis afectadas: **6/6**.
- Lint y TypeScript: correctos. Build Next.js optimizado: correcto, rutas dinámicas.
- Drizzle: 22 tablas y snapshot coherente; generación confirma «No schema changes».
- Se reutilizan las 14 E2E y 20 capturas de la tarea 005 como antecedentes locales; **no** se presentan como producción ni se repitieron.
- Pruebas Turso remotas: **no ejecutadas**. Venta desde URL de producción/pago/factura/stock/dashboard/recarga/otra sesión/rechazo/anulación: **no verificados**.
- Capturas principales de producción: **0**, porque aún no existe URL desplegada. Rendimiento público remoto: **no medido**.

Preparado `scripts/verify-production.ts` con guardas de URL explícita: recorrido UI de venta, comprobación HTTP de cookies/roles/CSRF y cuentas demo, snapshots de stock/dashboard antes/después, rechazo, anulación y lectura en otra sesión. Capturas WebP y primera navegación Chromium desktop sin throttling; todavía no ejecutado. No simula resultados.

## H. Bloqueos y próximos pasos
1. Completar Turso CLI por login oficial alternativo. Verificar Free/cuota, crear BD demo/test, migrar e inicializar una vez; probar únicamente en test los escenarios de concurrencia/stock.
2. Configurar Turso URL/token como production Secrets y desplegar por CLI. Comprobar desde URL HTTPS todos los puntos de G; medir navegación inicial y capturas.
3. Resolver login connection GitHub–Vercel; continuar con repo privado hasta autorizar cambio de visibilidad. No conceder acceso a otros repositorios innecesarios.
4. Mantener imágenes deshabilitadas hasta autorización explícita; SVG y contacto institucional siguen pendientes. Hobby no permite operación comercial real: la presente autorización y preparación se limitan a evaluación simulada.
5. No se implementó Zero Waste ni se rediseñó la aplicación. No se contrató plan pagado ni se presentaron resultados remotos ficticios.

Evidencia sanitizada en ZIP: metadatos de recursos, escaneo del historial, resumen de pruebas y commits. Se excluyen secretos/variables con valores privados, DB, dependencias, archivos de autenticación y medios originales. No se incluyen capturas locales como si fueran de producción.
