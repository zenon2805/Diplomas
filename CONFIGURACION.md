# Configuración e instalación

## 1. Actividades oficiales

El formulario incluye cuatro opciones de ponencias y cuatro de talleres, ya incorporadas en `Code.gs`. Cada pregunta permite seleccionar varias actividades.

### Ponencias
1. Legislación Educativa, Proyección Social y Desafíos Actuales de la Comunidad Educativa en El Salvador.
2. Ética e Inteligencia Artificial para la Calidad Educativa.
3. Evaluación Institucional y Calidad Educativa con Enfoque Ético.
4. Liderazgo e Innovación en la Administración Escolar.

### Talleres
1. LEGISLACION RELATIVA AL EJERCICIO DE LA DOCENCIA EN EL ORDENAMIENTO JURIDICO SALVADOREÑO.
2. Liderazgo y gestión en la era digital.
3. IA generativa en el diseño de instrumentos de evaluación.
4. Retos actuales de la legislación educativa en El Salvador.

## 2. Preparar la plantilla del diploma

El script actual utiliza una plantilla editable de Google Docs. Debe contener los marcadores:
- `{{NOMBRE}}`
- `{{ACTIVIDAD}}`
- `{{TIPO}}`
- `{{FECHA}}`
- `{{EVENTO}}`

Suba o convierta la plantilla a Google Docs, conserve el diseño y sustituya los campos variables por esos marcadores. Copie el ID desde la URL del documento.

**Nota sobre el diploma original:** el archivo gráfico JPEG compartido en el repositorio no es por sí solo una plantilla editable de Google Docs. Para conservar exactamente ese diseño y sobreimprimir los datos, hace falta preparar una plantilla editable equivalente (o adaptar el código para trabajar con Google Slides y la imagen de fondo). No se debe asumir que el JPEG ya está integrado en el flujo actual.

## 3. Instalar Apps Script

1. Abra [Google Apps Script](https://script.google.com/) con la cuenta autorizada para enviar los diplomas.
2. Cree un proyecto y copie el contenido de `Code.gs`.
3. En el objeto `CONFIG`, reemplace `PLANTILLA_DOC_ID` por el ID de la plantilla.
4. Guarde el proyecto.
5. Seleccione `configurarSistema`, pulse **Ejecutar** y autorice Forms, Sheets, Drive y Gmail.
6. Consulte el registro de ejecución: aparecerán los enlaces del formulario, hoja de respuestas y carpeta de salida.

## 4. Prueba obligatoria

1. Envíe una respuesta de prueba usando un correo que pueda revisar.
2. Seleccione, por ejemplo, una ponencia y dos talleres.
3. Compruebe que se crean tres PDF, que cada uno identifica la actividad correcta y que los tres llegan como adjuntos.
4. Revise la hoja **Control de diplomas** y la sección de ejecuciones de Apps Script.
5. Solo después de verificar la prueba, comparta el formulario con participantes.

## 5. Consideraciones

- Cada envío se procesa mediante el ID único de respuesta para evitar procesar dos veces respuestas ya marcadas como completadas.
- Se genera un diploma por actividad seleccionada.
- El correo sale desde la cuenta que instaló y autorizó el activador.
- La selección del formulario es una declaración del participante, no una verificación independiente de asistencia.
- No comparta públicamente la hoja de respuestas ni la carpeta de diplomas.
- Revise Apps Script > Ejecuciones ante cualquier error y compruebe archivos/correos antes de reintentar para evitar duplicados.

**Estado:** los títulos oficiales ya están incorporados en el código fuente. La creación del formulario y el envío de correos aún deben ejecutarse y probarse desde una cuenta Google autorizada.
