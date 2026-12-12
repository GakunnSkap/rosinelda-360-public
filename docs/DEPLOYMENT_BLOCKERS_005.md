# Bloqueos y preparación de despliegue — Tarea 005
No se desplegó, publicó ni creó un recurso remoto.

1. Autorización y configuración de Turso, Vercel y Blob para la siguiente fase; credenciales únicamente en variables privadas. No compartir secretos por chat. Se necesitan migraciones 0000/0001/0002 en la BD autorizada y prueba real de transacciones/concurrencia remotas.
2. Publicación de recursos oficiales: derivados locales preparados e ignorados por Git; manifiesto con origen/hashes. `MEDIA_PUBLICATION_AUTHORIZED=0` por defecto. Confirmar alcance de publicación antes de ponerlo en 1 y ejecutar carga real. El script es reanudable, verifica hashes y DB antes de subir; el objeto remoto/URLs no se probaron sin recursos.
3. Vibe Pack: organizador confirmó Drive oficial. SVG aún no suministrado y no se ha descrito una interacción específica adicional; logo raster provisional expresamente autorizado, no redibujado. No declarar conformidad definitiva del Pack.
4. Contacto institucional: calle, teléfono y horarios no confirmados; UI/configuración preparadas, campos en blanco/pendientes. No se inventaron datos.
5. Antes de publicar: revisar cuentas demo, permisos, política de descuentos y datos comerciales con el supervisor. Seed bloqueado en producción; precios/recetas/costos/stock actuales son DEMO. Promociones son editoriales vinculables a productos; no hay reglas de descuentos automáticos no especificadas.
6. Validaciones aún externas: Safari/Firefox, dispositivos/teclado virtual, impresión física, accesibilidad integral y rendimiento con carga real. No se presentan como comprobaciones realizadas.

## Vista de producción local (solo para pruebas)
`LOCAL_PRODUCTION_PREVIEW=1` requiere URL file: explícita y no puede usarse con VERCEL. `pnpm start` se enlaza a 127.0.0.1. Cookie Secure se desactiva solo para esta vista HTTP local; producción normal exige Turso y usa Secure. Sin flag y URL/token remotos correctos la aplicación falla explícitamente; no elige una BD local silenciosa.

## Preparación de medios para la fase remota
- `pnpm media:prepare`: selecciona IDs del inventario existente y escribe WebP, sin nueva búsqueda ni modificación de originales.
- `pnpm media:apply`: asigna derivados solo a productos demo sin sobrescribir URLs Blob ya presentes.
- `pnpm media:upload`: simulación sin red/escrituras remotas.
- Tras autorización: `pnpm media:upload -- --execute`, con variables privadas correspondientes. Verificar argumentos del gestor; también puede ejecutarse `pnpm exec tsx scripts/upload-media.ts --execute`.
- El script actualiza imágenes de producto y claves media_* para hero, historia y logo. El frontend consume esas URLs; no depende de empaquetar los originales.
