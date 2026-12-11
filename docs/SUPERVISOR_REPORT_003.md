# Informe al supervisor — Tarea 003
Fecha: 2026-12-11, America/Guayaquil.

## Estado y procedencia
Fundamentos implementados y validados localmente. Se actualizó la fuente de requisitos como **bases oficiales verificadas por supervisor externo** (comunicación Tarea 003); el PDF original aún no está disponible localmente, por lo que no se inventan números de página. Rúbrica registrada: funcionalidad/BD 35%, UI/UX 35%, pitch 20%, repositorio 10%. Pack obligatorio SVG/tres colores/interacción con contenido exacto pendiente. Se conservaron documentos 001 como históricos sin repetir auditorías ni leer originales.

## Implementación
- Stack aprobado: Next.js App Router 16.5.1, React 19.3.1, TypeScript 6.0.3 estricto, pnpm, Tailwind 4, UI personalizada y Lucide; Drizzle 0.45.4, @libsql/client 0.18.0, Zod, Vitest y Playwright. Versiones exactas resueltas en lockfile.
- Esquema/migración Drizzle: 19 tablas con PK/FK/UNIQUE/CHECK/índices, variantes, recetas, lotes caducables, movimientos, intentos, facturas/secuencia, sesiones, promociones, configuración y auditoría. ERD e invariantes en DATABASE.md.
- Seed idempotente de 21 productos nombrados en BRAND_GUIDELINES, 6 categorías, 6 insumos, 6 lotes y usuarios admin.demo/cajero.demo. Precios, recetas, cantidades, costos y usuarios ficticios, explícitamente DEMO; contraseñas scrypt. No repone stock consumido ni sobreescribe cuentas al repetir.
- Sesión opaca con cookie HttpOnly/SameSite=Lax, Secure en producción, expiración y logout; solo hash del token persistido. Autorización por rol en servidor y dentro de servicios. Validación Zod/SQL parametrizado, comprobación Origin/Host y protocolo para mutaciones, límite de cuerpo y bloqueo de login por intentos.
- API propia y catálogo público conectado a BD; administración básica de catálogo (crear/leer/editar/desactivar), lotes/ingresos/salidas, consulta de movimientos y edición de recetas por API, IVA configurable solo admin, promociones y usuarios básicos.
- POS con cantidades, descuento, IVA y total; efectivo/vuelto, tarjeta simulada aprobada/rechazada y transferencia con referencia. Cada intento comercial válido persiste. Errores de red conservan clave de reintento y bloquean cambios ambiguos mientras se recupera resultado.
- Venta aprobada, intento, factura, secuencia, inventario y auditoría en una sola transacción. Rechazo no descuenta stock ni emite factura; puede reintentarse sobre venta pendiente conservando snapshots. Numeración y claves protegidas ante concurrencia.
- Facturas internas consultables, impresión por navegador y anulación motivada solo admin; restauración única por movimientos originales, aunque cambien precio/IVA/receta. Sin integración tributaria SRI.
- Dashboard diario de Ecuador, más vendidos, stock bajo útil y pagos aprobados netos de anulaciones. Sitio público con presentación, menú, promociones y contacto desde BD (contacto pendiente, sin teléfono/dirección inventados).
- Rutas solicitadas funcionales. Diseño base responsive con tokens provisionales del manual y fuentes de sistema; sin fuentes propietarias, imágenes originales, videos ni diseño definitivo.

## Decisiones y correcciones relevantes
Ver DECISIONS.md. Se usa SQL parametrizado en servicios de transacción para expresar condiciones y límites atómicos; Drizzle modela/migra y consulta catálogo/usuarios. Se agregó promotion_products y login_attempts como normalización y control de acceso.

Contención de dos conexiones expuso un fallo del driver libSQL local al adquirir BEGIN, documentado en [incidencia oficial #352](https://github.com/tursodatabase/libsql-client-ts/issues/352). Se resolvió el caso con parche mínimo versionado de BEGIN ESM/CJS a exec y retry acotado de adquisición, sin mutex en memoria ni replay de commits ambiguos. Pruebas concurrentes posteriores aprobadas. No se afirma corrección de todos los defectos posibles del driver. No afecta transporte remoto de Turso. Downgrades explorados no solucionaron el caso; no permanecen en la versión final.

Webpack seleccionado para dev/build tras fallo de procesamiento CSS/puerto de Turbopack en este entorno. TypeScript 6 y ESLint 9 por compatibilidad real de plugins; peer dependencies sin conflictos. Aviso de fin de soporte de ESLint 9 documentado como deuda de actualización compatible, sin suprimir lint.

## Validaciones
- Instalación y reinstalación congelada con lockfile y parche: aprobadas.
- Migración local y seed ejecutado dos veces: aprobados; pruebas adicionales confirman no reponer stock ni cambiar hashes de cuentas.
- Lint: aprobado, sin errores ni avisos de código propio.
- Typecheck estricto: aprobado.
- Vitest: **17/17 aprobadas**. Incluye persistencia tras reabrir archivo, hash/sesión/logout/expiración, rate limit, roles/rol falsificado, CHECK/FK/UNIQUE, modo producción sin fallback, centavos/IVA/descuento, rechazo/reintento, efectivo insuficiente, idempotencia, stock agregado/vencido, FEFO, históricos, anulación repetida/concurrente y fallo de factura con rollback completo.
- Playwright Chromium: **4/4 aprobadas**; cubre catálogo móvil sin overflow, acceso protegido, cookie HttpOnly, venta/factura como cajero, prohibición de administración, CSRF, logout, CRUD/sincronización pública, navegación administrativa y recuperación de respuesta perdida sin duplicar factura.
- Build Next.js de producción: compilación y rutas aprobadas; validación final repetida con el código entregado. No se ejerció Turso remoto en runtime ni se desplegó.
- Capturas de menú móvil y POS desktop revisadas; auxiliares en .audit/ excluidos de Git.

Los fallos intermedios (sandbox/IPC, Turbopack, versiones incompatibles, concurrencia y origen normalizado de Next) se corrigieron y no se presentan como pruebas aprobadas antes de su corrección. Logs finales en `.audit/`.

## Alcance y límites explícitos
Esta es la fase de fundamentos, no una entrega comercial completa. CRUD visual cubre producto/variante inicial; múltiples variantes, editor visual de recetas/insumos, edición avanzada de usuarios/promociones, paginación y tratamiento comercial definitivo de descuentos quedan pendientes de dirección. Recetas y movimientos ya están accesibles por API. Promociones son informativas, sin motor automático de descuentos. Las facturas son internas de demostración. Los nombres de categorías/asignaciones del seed son organizativos de prueba, no una taxonomía real aprobada.

No hay fotos/fonts originales, integración upload Blob, pagos reales, datos personales, API externa de datos, diferenciadores, recursos remotos, despliegue ni publicación. Producción exige URL libsql:// y token Turso; nunca cae silenciosamente a archivo local.

## Bloqueos y pendientes del supervisor
- Aportar PDF oficial y Pack exacto para evidencia primaria y posterior adaptación visual/interacción.
- Confirmar derechos de publicación de recursos/fuentes si se van a incorporar.
- Revisión posterior de políticas comerciales, alcance UI y datos reales; datos seed no autorizan precios ni recetas comerciales.
- Accesos y autorización para fase Turso/Vercel/Blob remota aún pendientes; no se reauditaron credenciales ni se crearon recursos.
Ninguno impide ejecutar los fundamentos locales entregados.

## Entrega y arranque
Directorio: `/home/gakunn/Documents/ChatGPT/Gabriel - Proyectos/rosinelda-360/`.
README.md: instalación, stack, uso de IA, cuentas demo, pruebas y límites. DATABASE.md: ERD y garantías. REQUIREMENTS/RUBRIC/contexto/AGENTS actualizados; decisiones y avance registrados. Git local con commits por hito, sin remote/publicación. Historial verificable con `git log --oneline`; hashes de entrega registrados en el cierre del chat y log local.

Inicio: `pnpm dev` desde raíz (migraciones y seed ya aplicados localmente). Para reproducir desde checkout: `pnpm install --frozen-lockfile`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm dev`. URL `http://127.0.0.1:3000`. Credenciales demo públicas autorizadas en README, no secretos reales.
