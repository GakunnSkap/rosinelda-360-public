# Auditoría competitiva final009
Candidata operativa: https://rosinelda-360.vercel.app . Ver CANDIDATE_009.json para hash y despliegue. Repositorio privado; no se cambió visibilidad. Desarrollo congelado tras correcciones acotadas.

## Dictamen de jurado
La operación transaccional es el punto fuerte. La aplicación puede perder por una demostración sin grabar, complejidad de explicación y una presentación que todavía separa la web de heladería del valor del sistema360. No se concede mérito a módulos futuros ni se interpreta número de pruebas como porcentaje de cobertura.

Pesos oficiales comunicados por supervisor:35/35/20/10 (docs/RUBRIC.md); PDF original/subcriterios detallados no disponibles. Los descuentos siguientes son juicio de esta auditoría, no subreglas oficiales inventadas.

| Criterio | Nota concedida | Deducciones sobre máximo |
|---|---:|---|
| Funcionalidad y BD |31/35|−1: fingerprint incluye todas las promociones/cupos, por lo que cambios ajenos pueden forzar reconfirmación; −0,5: consultas de cotización/analítica cargan conjuntos completos y no se verificó crecimiento masivo; −1: sin inyección remota de fallos de red durante commit ni carga sostenida; −0,5: costo entero por unidad base limita precisión de costos fraccionarios; −1: CRUD de identidades no evaluable en demo pública por protección deliberada, aunque sí probado de forma aislada. |
| UI/UX y responsive |27/35|−1,5: en5s la portada comunica heladería, no la propuesta360; −1: catálogo mezcla fotografía con gráfica Mocaccino/encuadres y texto de origen; −1,5: Zero Waste en móvil muestra menú/título antes de indicadores; −1: administración densa con muchos controles por registro; −1: microinteracciones correctas pero recorrido de negocio sin guía contextual; −1: introducciones/espaciado aún exigen desplazamiento; −1: sin validación independiente con usuarios/lectores ni dispositivos físicos. |
| Pitch |0/20, pendiente|−20 retenidos: no hay vídeo grabado/reproducido verificable. Guion y recorrido no equivalen a pitch ejecutado. |
| Repositorio y proceso |7/10|−1 retenido por visibilidad privada al momento de auditar; −1 por alcance de redistribución GitHub de marca/fotos no explicitado en autorización Vercel/YouTube; −0,5 por código muy comprimido en múltiples archivos; −0,5 por ausencia de CI reproducible hospedado. No se invirtió tiempo en automatizar GitHub–Vercel. |

**65/100 concedidos;65/80 en criterios distintos del pitch.** No se asigna una nota hipotética al vídeo futuro ni se garantiza la nota del jurado. La identidad y seguridad de demo son intencionales; se descuentan barreras de evaluación, no se propone desprotegerlas.

## Hallazgos concretos y correcciones
1. **Crítico, reproducido:** dos variantes con una receta compartida podían cotizar sobre el mismo lote en riesgo/barato de forma independiente. Una línea normal podía consumirlo antes que la promocionada; el margen/atribución previstos dejaban de corresponder al consumo. Evidencia antes: before-shared-batches.json,20 pruebas de archivo aprobadas y1 fallida. Corregido: planificación FEFO virtual de toda cesta sin reservar stock persistente, mismo orden binario de variantes en venta, desempate de lotes coherente con SQLite. No se reejecuta commit ambiguo ni se altera idempotencia. Tres pruebas nuevas cubren caso compartido, ejecución y desempate; Turso de pruebas confirma cinco invariantes y anulación.
2. **Alto impacto evaluador:** login sin credenciales visibles, dependía de encontrar README externo. Ahora muestra credenciales exclusivamente demo, diferencias de rol y botones que rellenan campos; autenticación real conservada, sin bypass/autologin. Nuevo E2E recorre entrada pública→login→admin→Zero Waste.
3. **Visual concreto:** recomendador expandido duplicaba productos y desplazaba el catálogo móvil. Ahora es desplegable nativo accesible; sigue seleccionando/mostrando resumen real. Sin rediseñar catálogo/POS.
4. **Documentación contradictoria:** README anterior decía QR fuera de alcance y promociones editoriales; ERD inicial omitía extensión007. Reescritos README/ERD y cabecera de DATABASE, conservando antecedentes identificados.

## Evidencia y alcance comercial
58 servicios y20 E2E PASS, lint/typecheck/build PASS. Reutilizados casos de dinero/IVA, precio cambiado, expiración de cotización, pago rechazado, stock insuficiente, concurrencia de secuencia, idempotencia, anulación exacta, permisos y dashboard. Tres pruebas nuevas para riesgo real; no se escribieron pruebas cosméticas repetitivas.

Turso de pruebas: fixture propia audit009, dos variantes, fruta compartida120g de lote en riesgo y lote posterior más caro. La cesta cotiza sin oferta falsa, cobra el total explícito, consume el lote según orden previsto, no gasta cupo promocional y anula/restaura. Se desactiva únicamente el producto propio; no reset de BD ni borrado de historia. No se ejecutó prueba destructiva ni nueva venta en producción. Producción008 ya evidenció factura11/venta/anulación; no se presenta como venta nueva009. Recorrido009 de producción adjunto, de solo lectura/cotización, verifica accesos, imágenes, rutas y roles.

Métricas ambientales: código zero-waste.ts suma movimientos de ventas completadas y redenciones, resta efecto neto por estado anulado y separa descartes. UI declara potencial frente a consumo real, no evita-desperdicio/CO₂ inventados. Ingresos/márgenes sin IVA. No hay prueba contrafactual de que cada gramo se habría desperdiciado; no se afirma.

## Lectura visual de producción
- Portada: fotografía oficial amplia, contraste marrón/amarillo y tipografía consistente. En5s se reconoce comida y marca; no se entiende la conexión inventario→promoción→venta. Es una desventaja de narrativa, no ausencia de módulo.
- Móvil: marca y fotos reales, sin desbordamiento en verificaciones. Catálogo más directo tras plegar recomendador; Zero Waste sigue teniendo mucho contenido antes del primer resultado. No se disimula con captura recortada.
- POS: búsqueda, fotos, botones táctiles y resumen; regresión verifica objetivos44px. Tablet es el formato más sólido. No se afirma lector de códigos, offline ni impresión física.
- Zero Waste: diferenciador funcional fuerte, simulador explicable y aprobación real; densidad de fórmulas/lotes/métricas puede abrumar al evaluador sin narración.
- Apariencia IA: encabezados aspiracionales repetidos y bloques administrativos densos siguen pareciendo interfaz generada en partes. Fotografías/paleta oficiales la distinguen, pero no igualan dirección de arte hecha a medida en toda pantalla.

Contraste técnico con Web Interface Guidelines: fuente https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md consultada009. Revisión acotada de login, navegación, menú, POS y Zero Waste, no certificado de conformidad total. Hallazgos por archivo: login-form.tsx:4 acceso demo descubierto/corregido; product-finder.tsx:6 exceso de contenido inicial/corregido; zero-waste.tsx:19–21 jerarquía móvil restante; workbench.tsx controles densos restantes. Foco, labels, alt, reduced motion y cambios de estado tienen evidencia E2E; Lighthouse008 no sustituye auditoría humana009.

## Vibe Pack
Paleta oficial de siete colores documentada y presente en CSS, logo raster oficial y24 derivados WebP publicados con hashes comprobados en008. Menú lateral animado aprobado por organizador y verificable con teclado/reduced motion. **SVG oficial no suministrado.** menu-qr.svg es QR propio, no conversión ni logo oficial. No se atribuye archivo inexistente al organizador.

## Cinco razones por las que otro participante podría superarnos
1. Un vídeo corto, claro y ya grabado puede convertir mejor una solución incluso menos robusta. Hoy hay20 puntos sin evidencia.
2. Una narrativa visual que muestre el beneficio360 desde la primera pantalla puede entenderse antes; aquí se necesita recorrer sitio y administración.
3. Una dirección de arte más consistente y menos densidad móvil puede superar esta UI, pese a fotografías oficiales y buena tabletPOS.
4. Un evaluador con acceso aislado, más intuición sobre el escenario y sin cambios de otros usuarios puede demostrar valor con menos riesgo que esta demo compartida.
5. Un repo público listo, con derechos resueltos, código más legible y CI, ofrece menor fricción de revisión y confianza de proceso.

## Congelación y pendientes
No nuevos módulos. No fidelización, turnos, cuentas cliente ni constructor libre. Hacer pitch/grabación y revisar autorización de apertura GitHub son las prioridades fuera de desarrollo. Mantener CLI estable, no perseguir SVG o automatización. Revalidar lote que vence14-dic y campaña antes de grabar; no cambiar fechas ni resetear para maquillar resultados.

Registro de tiempo: primera lectura local00917:51 Ecuador; lectura posterior del reloj20:40. El límite solicitado45–60min fue excedido; no se presenta como cumplido ni se atribuye la diferencia a una causa no comprobada. Se cierra sin ampliar alcance. Hora final en CANDIDATE_009.json.
