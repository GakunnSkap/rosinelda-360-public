# Rosinelda 360
Fundamentos locales de una solución comercial y promocional para Rosinelda (Ibarra, desde 1988), VibeThon 2026. Tarea 003: monolito modular con datos **demostrativos**, sin despliegue ni repositorio remoto todavía. Requisitos comunicados por el supervisor tras verificar las bases; PDF original y Vibe Pack exacto pendientes.

## Stack
Next.js 16.5.1 App Router, React 19.3.1, TypeScript 6.0.3 estricto, pnpm 11.25.0, Tailwind 4.3.5, componentes propios y Lucide 1.89.0, Drizzle ORM 0.45.4, @libsql/client 0.18.0, Zod 4.6.7, Vitest 5.1.2 y Playwright 1.65.2. Node usado: 24.18.0. Versiones reproducibles en `pnpm-lock.yaml`.

TypeScript 6 y ESLint 9.39.5 se mantienen por compatibilidad declarada de los plugins de Next; `pnpm peers check` sin conflictos. ESLint 9 muestra aviso de fin de soporte: actualizar cuando el conjunto de plugins admita 10, sin saltar verificaciones. Webpack es el compilador soportado seleccionado para este entorno; Turbopack falló al abrir su puerto de procesamiento CSS. No se omiten lint ni comprobación de tipos.

## Inicio local
Desde la raíz del proyecto, con Node y pnpm disponibles:
```bash
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm db:seed
pnpm dev
```
Abrir `http://127.0.0.1:3000`. La URL local predeterminada es `file:.local/rosinelda.db`; no se necesita configurar secretos para desarrollo. Los scripts usan variables del proceso; si se desean otras, exportarlas en terminal. Next carga sus archivos .env según su convención; no versionarlos. `.env.example` documenta variables sin credenciales. No ejecutar migraciones contra un archivo que esté recibiendo escrituras del servidor.

En producción se exige `TURSO_DATABASE_URL=libsql://...` y `TURSO_AUTH_TOKEN`; una URL local o falta de configuración causa error explícito. Backend y frontend se destinarán a Vercel, imágenes a Vercel Blob. No se provisionan esos recursos en esta fase. `pnpm start` aplica el modo producción y requiere Turso; para demostración local usar `pnpm dev`.

## Acceso demostrativo
| Usuario | Contraseña de prueba pública | Rol |
|---|---|---|
| admin.demo | RosineldaDemo2026! | Administrador |
| cajero.demo | RosineldaDemo2026! | Cajero |

Son cuentas ficticias expresamente previstas para demostración; no usar para un despliegue comercial. La BD contiene hashes scrypt con sal aleatoria, nunca estas contraseñas en claro. Seed idempotente: no sobrescribe usuarios existentes, no repone lotes consumidos ni borra ventas. Se prohíbe seed con NODE_ENV=production. Nombres de productos proceden de BRAND_GUIDELINES; precios, categorías de demostración, recetas, costos y lotes son ficticios y están señalados como tales en la interfaz. No hay datos personales ni números de tarjeta.

## Funcionalidades y rutas
- `/`, `/menu`: presentación, catálogo, promociones y contacto desde la misma BD. Contacto pendiente, sin dirección/teléfono inventados.
- `/login`: login, sesión HttpOnly, permisos en servidor y cierre de sesión.
- `/pos`: cantidades, descuento, subtotal, IVA y total; efectivo/vuelto, tarjeta aprobada o rechazada y transferencia con referencia, todos simulados. Errores de red permiten reintentar la misma clave.
- `/admin`: resumen diario de Ecuador, formas de pago, productos vendidos y stock bajo.
- `/admin/catalogo`: crear/consultar/editar/desactivar productos y su variante inicial. Borrado lógico. Nuevos productos requieren receta por API antes de venderse. El esquema soporta múltiples variantes; editor avanzado pendiente.
- `/admin/inventario`: consulta, ingresos de lotes y salidas motivadas; recetas y movimientos por API.
- `/admin/facturas`, `/admin/facturas/[id]`: consulta para ambos roles, impresión por navegador, anulación motivada solo por administrador. Comprobantes internos sin validez tributaria.
- `/admin/promociones`, `/admin/usuarios`: consulta/creación básica, reservadas al administrador. Gestión avanzada pendiente.

Cajero consulta catálogo, stock y facturas y vende; no altera catálogo, precio, inventario, promociones o usuarios. Las APIs verifican sesión y rol, no dependen de ocultar botones. Las mutaciones validan origen contra Host/protocolo (compatible con proxy), Zod, límites de cuerpo y SQL parametrizado. Cookies Secure en producción; se usa HTTP local solo para desarrollo.

API propia: `/api/catalog`, `/api/promotions` públicas; `/api/session`, `/api/checkout`, `/api/stock`, `/api/tax`, `/api/invoices` autenticadas. Administración: products, categories, inventory/intake, inventory/output, batches, movements, recipes, settings/tax, admin/promotions y users. Ver código del Route Handler para métodos soportados. Categorías/insumos/variantes avanzadas se configuran mediante seed/migraciones en esta fase; no se anuncia CRUD visual completo de esas entidades.

## Modelo y pruebas
[ERD, tablas e invariantes](docs/DATABASE.md). Dinero/stock enteros, transacciones de escritura, snapshots históricos, numeración concurrente, FEFO, claves idempotentes y restauración por movimientos originales.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```
Playwright usa Chromium y servidor local en puerto 3103, BD separada `.local/e2e.db`. Si no está disponible el navegador, instalarlo explícitamente con `pnpm exec playwright install chromium`. Los casos crean datos de prueba. Tests unitarios/integración usan bases temporales y prueban seed repetido/persistencia, login/logout/expiración, roles, CHECK/FK/UNIQUE, centavos/IVA, pagos rechazados, stock vencido/compartido, FEFO, snapshots, anulación repetida/concurrente, rollback por fallo inyectado y cobros concurrentes (claves y numeración). Pruebas de navegador recorren móvil, autenticación, POS/factura, permisos, CSRF, sincronización pública y respuesta perdida de cobro.

Parche mínimo reproducible de libSQL en `patches/`, aplicado por pnpm al instalar. Corrige adquisición de transacción local tras SQLITE_BUSY; no cambia Turso remoto. Justificación, fuente y límites en DATABASE.md. No eliminar el parche sin repetir las pruebas de concurrencia.

## Uso de IA y estado de entrega
Codex implementó esquema, lógica, pruebas y documentación bajo dirección del usuario y supervisor externo. Se usaron documentación oficial y ejecución local para verificar; no se enviaron recursos originales a servicios de generación ni se añadieron fotografías, fuentes propietarias o APIs de datos/pagos externos. Vibe Pack SVG/colores/interacción exactos, pulido visual y pitch pendientes. Diferenciadores del supervisor registrados; no implementados.

Los recursos originales y auxiliares de auditoría están excluidos de Git. Repositorio público solo al autorizar la entrega. No hay recursos remotos, pagos reales, facturación SRI, upload Blob ni adaptación definitiva del Vibe Pack.
