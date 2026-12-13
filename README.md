# Rosinelda 360

**Demo funcional verificada:** https://rosinelda-360.vercel.app (Turso real, Vercel Hobby; evaluación sin pagos reales). Estado actual y evidencia: [informe 006](docs/SUPERVISOR_REPORT_006.md).
Demo de evaluación VibeThon 2026: sitio público, catálogo, inventario, POS, pagos simulados, comprobantes internos, promociones, usuarios y dashboard desde BD. Precios, recetas, existencias y cuentas ficticios; sin pagos reales, datos personales ni validez tributaria. Zero Waste permanece fuera de alcance.

## Stack
Next.js 16 App Router, React 19, TypeScript estricto, pnpm, Tailwind, Lucide, Drizzle y libSQL/Turso; Zod, Vitest, Playwright. Versiones fijadas en package.json y pnpm-lock.yaml. Node 24. Webpack explícito; se conserva el parche libSQL local documentado en [DATABASE.md](docs/DATABASE.md).

## Inicio local
```sh
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm db:seed
pnpm dev
```
http://127.0.0.1:3000. Base local ignorada `.local/rosinelda.db`. Para las fotografías locales se requiere el inventario/recursos originales autorizados: `pnpm media:prepare` y `pnpm media:apply`. Sin ellos se muestran fallbacks. Los originales y derivados no están publicados. Open Sans incluida bajo OFL; no contiene fuentes propietarias.

## Acceso demo público
| Usuario ficticio | Contraseña pública de demo | Rol |
|---|---|---|
| admin.demo | RosineldaDemo2026! | Administrador |
| cajero.demo | RosineldaDemo2026! | Cajero |

Son credenciales públicas de evaluación, nunca reutilizarlas en un negocio real. En `EVALUATION_DEMO_MODE=1` los accesos son inmutables por API/servicios: no se crean usuarios, alteran cuentas ni cambian o resetean contraseñas; carga de imágenes bloqueada. La operación comercial simulada permanece disponible. Límite persistente por red de login y por sesión de mutaciones/cotizaciones; sesión de dos horas HttpOnly, SameSite=Lax y Secure en HTTPS. Cliente y referencia de transferencia anonimizados en servidor. No existe reset público de la BD. Compartir el entorno implica que el jurado puede observar cambios hechos por otros evaluadores; no ingresar datos reales.

## Producción de demostración
Vercel Hobby, repositorio privado GitHub y BD dedicada Turso Free; es una demo de concurso, sin operación comercial real. El despliegue exige `TURSO_DATABASE_URL=libsql://...`, `TURSO_AUTH_TOKEN` y `EVALUATION_DEMO_MODE=1` en variables privadas de Vercel. `LOCAL_PRODUCTION_PREVIEW` **ausente**; `MEDIA_PUBLICATION_AUTHORIZED=0`. No se ejecutan seeds/migraciones en build ni en endpoints públicos. Ver [procedimiento remoto](docs/DEPLOYMENT_006.md) y el informe 006 para URLs/estado realmente comprobados.

El seed normal permanece cerrado en producción/remoto. El comando CLI `scripts/initialize-remote-demo.ts --initialize-empty-demo` exige URL dedicada explícita y coincidente, permiso de inicialización y tablas vacías comprobadas dentro de la transacción. Solo se ejecuta una vez por BD nueva; nunca para restablecer una demo en uso. La BD de pruebas separada se valida por URL antes de permitir pruebas con cambios controlados.

## ERD e invariantes
```mermaid
erDiagram
 USERS ||--o{ SESSIONS : autentica
 USERS ||--o{ SALES : registra
 PRODUCTS ||--o{ PRODUCT_VARIANTS : ofrece
 PRODUCT_VARIANTS ||--o{ RECIPES : requiere
 INGREDIENTS ||--o{ RECIPES : compone
 INGREDIENTS ||--o{ INVENTORY_BATCHES : almacena
 SALES ||--|{ SALE_ITEMS : contiene
 SALES ||--o{ PAYMENT_ATTEMPTS : intenta
 SALES ||--o| INVOICES : emite
 INVENTORY_BATCHES ||--o{ INVENTORY_MOVEMENTS : registra
 USERS ||--o{ SALE_QUOTES : cotiza
 USERS ||--o{ CHECKOUT_REQUESTS : deduplica
```
[Esquema completo, tablas y garantías](docs/DATABASE.md). Dinero/stock enteros, FEFO, cotizaciones ligadas al usuario y reconfirmadas dentro de la escritura, idempotencia, numeración serializada, snapshots y restauración por movimientos originales. Permisos comprobados en backend. Las promociones son editoriales; descuentos manuales explícitos, sin reglas inventadas.

## Pruebas
```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
```
La evidencia local 005 se reutiliza. Las nuevas pruebas se concentran en seguridad y Turso real; el script `scripts/verify-remote.ts` rechaza cualquier URL fuera de la BD dedicada de pruebas y requiere confirmación explícita del destino. No ejecutar contra datos reales. Chromium, otras plataformas y límites detallados en los informes.

## Uso de IA
Codex implementó y verificó código, interfaces, documentación e infraestructura bajo dirección del usuario y del supervisor. Herramientas: terminal, scripts deterministas, Vitest y Playwright; documentación oficial de Next.js, Turso, Vercel, GitHub y Google Fonts. No se generaron fotografías ni se enviaron originales a generadores. Se conserva el historial progresivo. No se declara conformidad definitiva del Vibe Pack: SVG oficial pendiente.

## Estado de infraestructura 006
Turso Starter gratuito con sobrecostes desactivados; BD demo/test separadas en aws-us-east-1. Nueve escenarios remotos y nueve verificaciones de producción aprobados. Blob vacío, autorización de imágenes pendiente; se muestran fallbacks. La conexión GitHub–Vercel aún requiere Login Connection; el deploy actual se hizo por CLI y los pushes no despliegan automáticamente. Para futuras iteraciones, completar la conexión oficial o usar `vercel deploy --prod` desde el proyecto vinculado, con las variables privadas existentes; no ejecutar seed/migraciones en build. Repo continúa privado.
