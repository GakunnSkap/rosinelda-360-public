# Recorrido final010 — versión congelada
1. Portada: fotografía oficial y enlace «Rosinelda360: del inventario a la próxima venta». Abrir acceso demo.
2. Ingresar admin.demo con la clave demo ya documentada. En dashboard, señalar «La próxima decisión», no confundir cantidad potencial con venta real.
3. Opcional: abrir «Recorrido de2minutos», pulsar enlace Zero Waste y descartar guía. Solo navega.
4. Zero Waste: bloque superior identifica ingrediente, motivo y vencimiento; la secuencia muestra cantidad potencial, porciones seleccionadas, beneficio bruto estimado sin IVA y resultado registrado global. Cambiar el slider actualiza proyección, no guarda promoción.
5. Continuar con el flujo comercial documentado abajo: aprobación explícita, catálogo, POS, pago simulado y factura. Antes de grabar revisar campaña/cupo/fechas. La validación010 NO consume este escenario.
6. Mostrar inventario y resultados netos reales; no afirmar que una estimación sea desperdicio evitado. El lote demo sigue venciendo14-dic-2026.

---
# Entrada del jurado009 y preparación de grabación
1. Abrir la URL sin sesión. Acceso al equipo lleva al login con credenciales demo visibles. Pulsar Usar administrador y después Iniciar sesión. No existe login automático ni bypass.
2. En Resumen indicar que ventas son registros de BD demo. Abrir Zero Waste desde el menú principal. La navegación lateral se puede contraer y respeta reduced motion.
3. En móvil el recomendador público es desplegable; primero se ve el catálogo, y se abre para preferencias.
4. Ensayar las instrucciones siguientes antes de grabar. Pitch aún NO grabado/verificado. No afirmar desperdicio evitado: mostrar consumo real e ingreso neto con IVA separado.
5. No repetir pruebas destructivas sobre producción. La auditoría009 solo navega/cotiza; la venta nueva crítica se ejecutó en Turso de pruebas. Factura11 de008 permanece anulada. Si se graba una venta demo, conservarla o anularla motivadamente, nunca resetear datos.

# DEMO_WALKTHROUGH — Tarea 008
## Preparación antes del pitch
Abrir https://rosinelda-360.vercel.app en una ventana pública y otra de equipo. Ir al menú y demostrar el recomendador por categoría/presupuesto; elegir un producto sin crear pedidos. En administración, Menú QR permite descargar SVG/PNG para imprimir.
1. Sitio público: fotografías oficiales de Blob y contacto con fuente municipal. Precios y recetas identificados como demo.
2. Ingresar admin.demo; abrir Resumen para mostrar agregados reales de ventas de la BD demostrativa, no facturación real de Rosinelda.
3. Seguir el flujo Zero Waste abajo (detección, simulación, aprobación, sincronización, POS, pago, factura, inventario e indicadores).
4. Para mostrar la aprobación, pausar la campaña de validación antes de aprobar una nueva. No vender sin comprobar campaña activa y cupo; no hay reset público.

# Recorrido del pitch 008
URL: https://rosinelda-360.vercel.app . Acceso de prueba deliberadamente público: admin.demo o cajero.demo; contraseña RosineldaDemo2026! . No son credenciales privadas de infraestructura. Datos/pagos/comprobantes simulados, no ingresar datos reales.

1. Ingresar como administrador y abrir Zero Waste en el menú lateral. Identificar lote próximo y caducado; este último no se utiliza.
2. Elegir «Copa de temporada · Demo Zero Waste». Ver receta120g fruta+100g helado, costo2,20, precio6,00 y diez porciones potenciales del lote; los otros ingredientes limitan la capacidad total mostrada. Simular20%: precio4,80 sin IVA, margen54,16%. Un descuento demasiado alto deshabilita aprobación.
3. La campaña de validación ya está aprobada, cupo5 y uso neto0 al cierre. Puede usarse directamente. Para mostrar una nueva aprobación, pausar primero la anterior en la tabla, actualizar análisis y confirmar una nueva campaña; así no se confunden dos campañas de igual precio. El servidor revalida el análisis al aprobar.
4. En menú público buscar «Copa de temporada» y comprobar imagen oficial, precio normal tachado y promocional. En POS agregar una unidad; cotizar y confirmar total5,52 con IVA, pago simulado. Factura e inventario persistirán.
5. Volver a Zero Waste: ver una porción registrada, 120g fruta en riesgo consumidos, ingreso4,80 y beneficio bruto2,60. Los100g helado estable también aparecen como consumo, sin clasificarlos como riesgo. Potencial y consumo real permanecen separados.
6. Como administrador anular motivadamente la factura. Comprobar restauración exacta de lotes/cupo e indicadores netos. Historial y documentos quedan; no se reinicia la base. Las capturas11–12 muestran ambos estados.

Preparación local, después de migrar/seed local: `pnpm exec tsx scripts/prepare-zero-waste-demo.ts`. En remoto solo un operador con variables privadas puede ejecutarlo con URL dedicada, CONFIRM_ZERO_WASTE_DEMO_DATABASE coincidente y argumento `--append-controlled-demo`. Nunca pegar tokens en chat ni usar seed general de producción. Marcador/idempotencia impiden duplicar historia o reponer lotes al repetir. Se agregan únicamente IDs zw007 y ventas generadas por este procedimiento, sin reescribir datos previos.

El escenario se preparó13-dic-2026 con siete ventas simuladas/14 porciones en días anteriores, lote próximo1200g que vence14-dic y caducado600g del12-dic. Las fechas envejecen de verdad; no hay reset público ni renovación automática para ocultar caducidad. Después del14 se deben registrar nuevos lotes controlados para otro ensayo, conservando historia. El recomendador y el QR del catálogo están disponibles; no hay constructor libre, fidelización ni turnos.

## Identificadores e importes para el operador
Producto `zw007-product`, variante `zw007-variant`. Ingredientes `zw007-fruta` y `zw007-helado`; lote próximo `zw007-risk`1200g vence2026-12-14; lote caducado `zw007-expired`600g vence2026-12-12. Ver los nombres e IDs actuales en Inventario antes de vender; no consumir caducado. Receta120g fruta+100g helado. Fuente: fixture scripts/prepare-zero-waste-demo.ts y comprobación producción008.
Validación008 produjo factura11 y la dejó anulada; no reutilizar su número ni esperar que el próximo sea12 si hubo otras ventas. En el pitch usar el número que entregue el servidor.
