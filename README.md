# Fiscal Inmobiliario

Abre index.html en Chrome o Edge actualizado. El archivo contiene interfaz, fuentes, índices, lector PDF y exportadores. Puedes copiarlo por separado. No requiere servidor. Los cambios viven en memoria hasta cerrar o recargar. Un caso nuevo reemplaza la captura actual.

1. Edita la operación o carga un PDF con texto seleccionable. Contrasta los datos extraídos, indica los titulares y confirma. Para escaneos usa la captura manual. La detección reconoce etiquetas comunes, fechas numéricas y cantidades con punto decimal. Verifica el reparto inicial, tipo, gastos y tasas.
2. En Operación abre Configuración fiscal para ajustar la tasa, proporción de base y tolerancia. La tasa se toma del catálogo 2026. Confirma las condiciones de la ficha de la entidad.
3. En Costos e INPC captura fechas, gastos y mejoras. Los índices son compartidos por mes. Puedes importar CSV con una fila por mes como 2025-12,143.042. La serie secundaria de BPS tiene precisión limitada en años antiguos. Verifica los valores con INEGI. No se proyectan índices faltantes.
4. Define participaciones y acreditación individual. El modo casa habitación presupone que el inmueble completo cumple los requisitos de uso y superficie. La UDI de un caso aleatorio es ficticia.
5. En Auditoría ingresa los importes del presupuesto. Los indicios de error son hipótesis. Compara gastos sin cedular e ISR provisional antes de dividir el entero entre SAT y entidad. El semáforo compara la cifra capturada menos la calculada.
6. En Resultados puedes imprimir con el botón de impresión del informe, descargar PDF o Excel. El Excel es una memoria de la captura con fórmulas parciales. Recalcula escenarios en la aplicación.

## Alcance

Modelo provisional para personas físicas, en pesos mexicanos, con tarifa de 2026. No determina la declaración anual, regímenes empresariales, no residentes ni pérdidas de otros ejercicios. En pérdidas cruzadas se usa el supuesto indicado en la memoria. Las mejoras tienen actualización y depreciación propias y se incluyen en el rubro de construcción. Se usa un mínimo de un año para dividir la ganancia. La depreciación sólo se aplica por años completos.

## ISR federal y actualización

El escenario inicial usa el INPC del mes anterior a la venta dividido entre el del mes de adquisición, terminación o erogación. Si aún no se ha publicado el índice final, confirma la fecha de cálculo y activa la opción del último publicado. El mes anterior al origen queda únicamente para comparar presupuestos. La disminución de la obra y las mejoras precede a la actualización. Los gastos notariales, derechos, avalúos y comisiones se actualizan de forma predeterminada. Desactivar la actualización marca una simulación.

También se puede elegir la tabla completa del Anexo 9 para toda la operación. El modelo usa la tabla 2025 prorrogada hasta el 17 de julio de 2026 y la de 2026 desde el 18 de julio, según la fecha de venta y el criterio general de vigencia posterior a publicación. No contempla aplicación anticipada. No suma ambos factores.

En Copropietarios el valor inicial es Sin pago acreditado. Para deducir un importe elige Pago comprobado por titular y registra la erogación efectiva y su fecha. El modelo admite un pago individual en el ejercicio de venta hasta el monto determinado. Integra sólo pagos que ya sean procedentes al determinar el ISR. Si se conoce la porción documentada del terreno, indícala. En blanco se distribuye por precios de venta de ese titular. No vuelvas a registrar el impuesto local en gastos. El modo de simulación de pago íntegro ilustra la deducción y deja el saldo local sin liquidar.

La carga total incluye el ISR provisional y el cedular causado. El saldo excluye el pago local registrado. El entero a la entidad del artículo 127 se acredita dentro del ISR. El ajuste a pesos se presenta por separado bajo el supuesto de enteros individuales por destino. La memoria distingue los importes determinados de los pagos estimados. El libro es una memoria de una captura, con fórmulas de comprobación en Operación, Memoria e ISR federal. Realiza los cambios de escenario en la aplicación.

Revisa el [informe de validación](Validacion-federal-2026.md) y los vínculos de Resultados. La estimación no sustituye el documento ni el acuse de un fedatario. No se presume que el costo mínimo del 10% permita omitir comprobación.

## Desarrollo

Con Node 24 y npm, ejecuta npm ci y npm run build. npm test prueba el motor. node browser.mjs requiere Chrome y realiza una prueba local con descargas en pruebas/. Los archivos de código, package.json y package-lock.json permiten reconstruir el HTML.

## Catálogo estatal 2026

En Operación, debajo del desglose, la ficha de la entidad muestra la base, exenciones y enlaces oficiales. Abre Consultar las 32 entidades para comparar. Los estados sin cedular identificado no generan cargo adicional en este modelo. Es una conclusión de la revisión del catálogo fiscal para ventas particulares, no una exención ni una tasa legal del 0%. Se excluyen adquisición, traslado de dominio, registro, gravámenes municipales y operaciones empresariales. El ISR del artículo 127 permanece separado.

Chihuahua, Guanajuato, Quintana Roo y Yucatán tienen una tasa general del 5%. Morelos y San Luis Potosí tienen una tasa del 3%. En Chihuahua confirma que se causa y paga en 2026 para aplicar el estímulo por precio total. En San Luis Potosí captura el valor catastral o comercial del avalúo. El sistema compara el mayor valor de la operación con el límite estricto de 6,447 UMA y permite sustituir las deducciones locales por participante. La ley y la regla sexta difieren para adultos mayores. El modelo sólo aplica el beneficio individual si se confirman ambas condiciones. Confirma la aplicabilidad de las reglas de 2024 bajo su segundo transitorio.

En Copropietarios marca únicamente supuestos acreditados. Al seleccionar casa habitación la acreditación estatal se vincula inicialmente con la federal donde procede. Puedes desmarcarla para cada titular. Si el terreno excede el límite de superficie permitido, separa la parte no elegible antes de usar este supuesto. Para derechos parcelarios se presupone que toda la participación corresponde a la primera transmisión elegible. El Excel incluye una hoja Entidades y el PDF la ficha de la jurisdicción seleccionada. Las modificaciones manuales de tasa o proporción se indican en los entregables. El catálogo es una fotografía normativa del ejercicio y no recibe futuras reformas automáticamente.
