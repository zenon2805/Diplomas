# Configuración e instalación

## 1. Preparar la plantilla original

1. Suba el diploma original a Google Drive y conviértalo en un documento de Google Docs.
2. Mantenga el diseño, logotipos, colores, firmas y distribución originales.
3. En los lugares correspondientes inserte estos marcadores, respetando mayúsculas y llaves:
   - `{{NOMBRE}}`
   - `{{ACTIVIDAD}}`
   - `{{TIPO}}`
   - `{{FECHA}}`
   - `{{EVENTO}}`
4. Copie el ID del documento desde su URL: `https://docs.google.com/document/d/ID_DEL_DOCUMENTO/edit`.

Si el diploma solo existe como PDF o imagen, primero se necesita una versión editable para sustituir los campos conservando fielmente su diseño.

## 2. Configurar el código

1. Abra [script.google.com](https://script.google.com/) con la cuenta que enviará los diplomas.
2. Cree un proyecto nuevo.
3. Copie el contenido de [Code.gs](Code.gs) y péguelo en el editor.
4. En el objeto `CONFIG`, reemplace:
   - `PLANTILLA_DOC_ID` por el ID del documento original.
   - `FECHA_EVENTO` por la fecha que debe imprimirse.
   - `ACTIVIDADES.PONENCIAS` por los títulos exactos de las ponencias.
   - `ACTIVIDADES.TALLERES` por los títulos exactos de los talleres.
5. Guarde el proyecto.

## 3. Crear el sistema

1. Seleccione la función `configurarSistema`.
2. Pulse **Ejecutar** y autorice los permisos solicitados de Forms, Sheets, Drive y correo.
3. En el registro de ejecución consulte los enlaces del formulario, hoja de respuestas y carpeta de salida.
4. Abra el formulario y revise las opciones antes de compartirlo.

## 4. Prueba controlada

1. Envíe una respuesta de prueba con un correo propio.
2. Seleccione una ponencia y dos talleres.
3. Compruebe que se generan tres PDF, que los nombres y títulos aparecen correctamente y que llegan los tres adjuntos.
4. Revise la hoja **Control de diplomas**.
5. Solo después de verificar la prueba, comparta el formulario con participantes.

## 5. Reglas importantes

- Cada envío se procesa una sola vez mediante el ID único de respuesta.
- Se emite un diploma separado por actividad elegida.
- El correo se envía desde la cuenta que creó y autorizó el activador.
- La emisión inmediata se basa en la declaración del participante; no equivale a una verificación independiente de asistencia.
- No publique la hoja de respuestas ni la carpeta de diplomas con acceso público.
- Evite compartir públicamente información personal de los participantes.

## 6. Reintentos y errores

Revise **Apps Script > Ejecuciones**. Si una ejecución falla, corrija el dato o permiso y gestione el reenvío de forma controlada. Compruebe primero si ya se generaron archivos o se envió el correo para evitar duplicados.
