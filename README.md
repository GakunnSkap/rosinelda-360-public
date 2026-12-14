# Rosinelda 360

**Del ingrediente en riesgo a una decisión con margen.** Una experiencia para Rosinelda, heladería, frutería y cafetería de Ibarra desde1988: sitio público con fotografías oficiales, operación de caja y Zero Waste conectados a la misma base Turso.

**[Abrir la demo](https://rosinelda-360.vercel.app)** · [Recorrido del pitch](docs/DEMO_WALKTHROUGH.md) · [Auditoría crítica009](docs/SUPERVISOR_REPORT_009.md) · [ERD](docs/ERD_009.md)

> Concurso VibeThon2026. Precios, recetas, cuentas, inventario, ventas y pagos son simulados. Los comprobantes son internos, sin validez tributaria. No se procesan pagos reales ni datos personales.

![Flujo comercial Rosinelda 360: diagrama propio](docs/FLOW_010.svg)

## Evidencia visual
[Ver la aplicación de producción y sus fotografías oficiales](https://rosinelda-360.vercel.app). Las capturas con medios oficiales se omiten de este repositorio público; los informes privados del supervisor conservan la evidencia. El diagrama FLOW_010.svg es propio y sí se incluye.

## Evalúa en tres minutos
El dashboard y Zero Waste muestran la oportunidad real seleccionada desde Turso. La guía **Recorrido de 2 minutos** abre enlaces reales y se puede descartar; no ejecuta operaciones automáticamente.

1. Entra a la URL y pulsa **Acceso al equipo**. Las credenciales demo y botones para rellenarlas aparecen en el login.
2. Abre **Zero Waste**, selecciona la copa de temporada y mueve el descuento. El margen, costo y porciones explican la propuesta; publicar exige aprobación explícita.
3. Comprueba la promoción en el menú y POS. Cotiza, paga de forma simulada, consulta la factura e inventario. La guía muestra importes y cómo anular sin duplicar restauraciones.

| Cuenta ficticia | Contraseña pública, exclusivamente demo | Acceso |
|---|---|---|
| admin.demo | RosineldaDemo2026! | Ocho módulos, Zero Waste y configuración |
| cajero.demo | RosineldaDemo2026! | POS, facturas e inteligencia de sabores; sin costos Zero Waste ni edición administrativa |

No reutilizar estas claves. EVALUATION_DEMO_MODE protege identidades: crear/editar usuarios, resetear contraseñas y subir archivos arbitrarios están deshabilitados en la demo pública. CRUD de usuarios se verifica en pruebas aisladas. Sesiones de2h HttpOnly/SameSite=Lax/Secure en HTTPS; límites persistentes por red/sesión. No existe reset público. La demo es compartida: otros evaluadores pueden modificar existencias/promociones.

## Ocho módulos obligatorios
| Módulo | Comportamiento implementado |
|---|---|
| Catálogo | Productos, variantes, categorías, precio, imagen, estado; sincronización pública/POS |
| POS | Búsqueda, cantidades, descuento, IVA, cotización y reconfirmación de cambios |
| Pagos simulados | Efectivo/vuelto, tarjeta aprobada o rechazada, transferencia; intentos persistidos |
| Facturas | Numeración transaccional, snapshots, impresión y anulación motivada |
| Inventario | Ingredientes, recetas, lotes/caducidad, FEFO, movimientos, stock mínimo y rechazo sin stock |
| Dashboard | Ventas completadas, medios de pago, productos vendidos y stock bajo calculados desde BD |
| Roles y usuarios | Administrador/cajero verificados en backend y servicios; protección del último administrador |
| Sitio público | Historia, catálogo, promociones, contacto con fuente, recomendador y menú QR |

## Zero Waste: datos, no promesas ambientales
Detecta vencimientos, exceso y rotación con reglas deterministas de Turso, sin APIs de IA. Cruza recetas y lotes utilizables: capacidad limitada por todos los ingredientes, costo, margen sin IVA y descuento seguro. Aprobación explícita de promociones por variante con vigencia/cupo; sincronización catálogo/POS y revalidación transaccional.

**Potencial** es inventario que podría aprovecharse. **Resultado** son movimientos efectivos de ventas promocionales, ingreso neto y costo reales; anulaciones revierten indicadores y cupos. No se declara CO₂ evitado ni desperdicio evitado a partir de estimaciones. Los caducados nunca se consumen. El helado del día distingue popularidad de aprovechamiento.

Una cesta con ingredientes compartidos se planifica y consume en el mismo orden FEFO; otra línea no puede prometer de nuevo el mismo lote barato/en riesgo. [Método y límites](docs/ZERO_WASTE_METHOD_007.md).

Opcionales implementados: recomendador sobre productos existentes (sin inventar combinaciones), QR descargable del catálogo y SEO/OG. No hay constructor libre, fidelización, turnos ni cuentas cliente.

## Arquitectura y stack
Monolito modular **Next.js16 App Router / React19 / TypeScript estricto**, pnpm, Tailwind, Lucide; **Drizzle + libSQL/Turso**, Zod, Vitest y Playwright. Vercel Hobby y Blob; recursos gratuitos. Versiones y parche local libSQL fijados en package.json/lock/patches.

```mermaid
flowchart LR
 PUBLICO[Web pública / recomendador] --> APP[Next.js páginas y API]
 EQUIPO[Admin / POS] --> APP
 APP --> AUTH[Sesión / roles / validación Zod]
 AUTH --> SERVICES[Servicios comerciales / Zero Waste]
 SERVICES --> TX[Transacciones libSQL]
 TX --> TURSO[(Turso)]
 APP --> BLOB[Imágenes oficiales en Blob]
```

`src/app`: páginas y límites HTTP. `src/lib/services`: cotización, venta, FEFO, promociones y analítica. `src/lib/db`: conexiones/esquema/transacciones. `src/components`: interfaces. `scripts`: migración y verificaciones explícitas. No hay tokens en cliente ni fallback local en Vercel. [ERD legible](docs/ERD_009.md) cubre26 tablas; [invariantes y migraciones](docs/DATABASE.md).

## Instalación local
Node24 y pnpm11.25.0. Ejecuta en un checkout propio:
```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm db:migrate
pnpm db:seed
pnpm exec tsx scripts/prepare-zero-waste-demo.ts
pnpm dev
```
Abrir http://127.0.0.1:3000. El seed es local/demostrativo, no debe ejecutarse sobre producción. `.local/` y `.env*` privados se ignoran. Sin derivados locales autorizados habrá fallbacks; no se distribuyen originales. Preparación opcional de medios mediante scripts existentes, nunca por descarga indiscriminada de recursos ajenos.

## Variables (nombres, nunca valores privados)
| Variable | Uso |
|---|---|
| TURSO_DATABASE_URL | file:.local/rosinelda.db en desarrollo; libsql:// en Vercel |
| TURSO_AUTH_TOKEN | Token privado obligatorio remoto |
| EVALUATION_DEMO_MODE | 1 en demo pública; protección de identidades y límites |
| MEDIA_PUBLICATION_AUTHORIZED | 1 para publicación autorizada de recursos oficiales del concurso |
| BLOB_READ_WRITE_TOKEN | Credencial privada de operador/almacenamiento; nunca navegador |
| LOCAL_PRODUCTION_PREVIEW | Solo local explícito; debe estar ausente en Vercel |

No hay migraciones/seed en build ni endpoints públicos. La preparación remota exige destino dedicado y confirmación explícita; jamás resetear una demo activa. [Procedimiento estable CLI](docs/DEPLOYMENT_006.md). GitHub–Vercel automático pendiente; el despliegue CLI está operativo.

## Pruebas y evidencia
```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright test
```
Instalar Chromium de Playwright si el entorno no lo tiene (`pnpm exec playwright install chromium`). Las pruebas E2E crean su propia BD local, requieren build previo y no operan sobre producción.

Cierre010: **58 pruebas de servicios y21 E2E**, lint/typecheck/build aprobados; caso nuevo de cinco invariantes en Turso de pruebas separado. Evidencia inicial reproduce el fallo de lotes compartidos antes de corregirlo. Historial007:21 escenarios remotos;008:10 grupos comerciales de producción con factura11 anulada y restauración exacta. No se suman pruebas solapadas como cobertura porcentual. Validación010 navega producción sin crear ventas ni aprobar promociones.

Lighthouse008 de laboratorio: rendimiento93 móvil/90 escritorio, accesibilidad/buenas prácticas/SEO100. No es certificación WCAG ni métrica de campo. Solo Chromium probado; no se afirma compatibilidad física con impresoras ni carga masiva.

## Recursos, proceso e IA
Logo raster y fotografías oficiales del Drive, publicación para el concurso autorizada por organizador en Vercel/YouTube. Paleta oficial de siete colores, Open Sans OFL incluida; no fuentes propietarias. Menú lateral animado aceptado como interacción Vibe Pack. **SVG oficial no suministrado**: no se inventó ni se convirtió un recurso para presentarlo como original.

Codex colaboró en código, diseño, pruebas, infraestructura y documentación bajo dirección del usuario/supervisor. Las fotografías no fueron generadas por IA. El motor runtime no consulta modelos externos. Historial progresivo conservado, informe de auditoría y evidencia de fallos/correcciones disponibles. No hay vídeo del pitch grabado/verificado todavía.

## Publicación saneada y límites
Esta copia elimina de TODO su historial capturas con medios oficiales y tres derivados de marca/foto. Conserva los39 commits progresivos permitidos, con hashes reescritos por el saneamiento. El respaldo privado mantiene239e00d y el historial original. La aplicación desplegada no cambia ni se vuelve a desplegar desde esta copia.

Los originales y derivados excluidos no se redistribuyen aquí. Fotos y logo permanecen en Vercel Blob. Sus referencias públicas están en docs/MEDIA_MANIFEST.json. Para reproducir los medios localmente, ejecuta `node scripts/restore-contest-media.mjs`; descarga solo derivados publicados desde Blob, prepara iconos/OG con sharp y guarda archivos ignorados. No requiere tokens y no modifica Turso. Es opcional: sin medios locales hay fallbacks; producción conserva los originales desplegados autorizados.

No SRI, pagos reales, modo offline ni predicción de demanda. Costos enteros por unidad base limitan precisión fraccionaria. Demo compartida: revisar lotes/cupo antes del pitch. SVG oficial no suministrado. Uso de IA y credenciales exclusivamente demo documentados arriba. [Procedencia y saneamiento](docs/PUBLICATION_011.md).
