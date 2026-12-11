# Decisiones y propuestas
## Decisiones operativas ejecutadas
- D001: usar ruta propuesta; inicialmente inexistente. Se obtuvo permiso de escritura fuera del workspace. Preparación en /tmp y copia sin sobrescribir archivos existentes.
- D002: originales externos en solo lectura; auxiliares y derivados en .audit/, excluidos de Git. Sin publicación ni instalación.
- D003: ausencia de bases significa requisitos sin confirmar; no adoptar los ocho módulos como alcance aprobado.
- D004: documentación Markdown local solicitada, sin crear aplicación ni repositorio Git. No se tomó decisión de producto o arquitectura.

## Propuestas del supervisor pendientes de aprobación técnica
Compatibilidad solo preliminar: no se puede verificar contra bases ausentes.

| Propuesta | Compatibilidad potencial | Dependencias / decisión pendiente |
|---|---|---|
| Zero Waste | Potencial extensión de inventario/promociones, si se permite | Lotes, caducidades, recetas, costos, stock, reglas de seguridad alimentaria, autorización de descuentos; recomendaciones revisadas por personal |
| Smart POS | Potencial extensión de POS | Catálogo y variantes, precios, stock, roles, pagos, dispositivos táctiles; priorización de flujo y complementos por aprobar |
| Rosinelda Insights | Potencial extensión de dashboard | Ventas, costos y recetas fiables, devoluciones, métricas acordadas; distinguir margen de ingresos |
| Encuentra tu sabor ideal | Potencial extensión de sitio público/catálogo | Preferencias, sabores y disponibilidad reales, alérgenos verificados; reglas deterministas o IA por decidir |
| Menú digital QR | Potencial acceso al catálogo público | URL estable, catálogo/precios aprobados y disponibilidad; hosting y mantenimiento por decidir |

No implementadas. No se recomienda priorización definitiva sin rúbrica ni aceptación del supervisor.

## Pendientes del supervisor/director
P001: proporcionar bases, reglamento, reto, rúbrica y Vibe Pack versionados.
P002: confirmar derechos de publicación de recursos y licencias de fuentes; aportar fuentes web autorizadas y logo vectorial si existen.
P003: aprobar nombres comerciales, variantes, precios, recetas, costos, impuestos y datos de operación para el alcance que se confirme.
P004: decidir alcance, stack y arquitectura después de cerrar P001; revisar diferenciadores contra pesos oficiales.
P005: resolver acceso Vercel y Turso cuando sea necesario; GitHub ya autenticado. No requiere compartir secretos por chat.
