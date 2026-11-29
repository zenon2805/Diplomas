/**
 * Sistema de diplomas - Primer Encuentro Académico
 * Google Apps Script. Ejecutar configurarSistema() una sola vez.
 *
 * IMPORTANTE:
 * 1) Reemplace las actividades de CONFIG.ACTIVIDADES.
 * 2) Configure PLANTILLA_DOC_ID con el ID de una plantilla de Google Docs
 *    que conserve el diseño original y contenga los marcadores indicados abajo.
 * 3) Configure FECHA_EVENTO y, si corresponde, el nombre de la carpeta.
 *
 * Marcadores admitidos en la plantilla:
 * {{NOMBRE}}, {{ACTIVIDAD}}, {{TIPO}}, {{FECHA}}, {{EVENTO}}
 */

const CONFIG = {
  EVENTO: 'Primer Encuentro Académico: Liderazgo y Gestión en la Era Digital',
  FECHA_EVENTO: '28 de noviembre de 2026',
  PLANTILLA_DOC_ID: 'PEGAR_AQUI_ID_DE_LA_PLANTILLA_GOOGLE_DOCS',
  CARPETA_SALIDA: 'Diplomas - Primer Encuentro Académico',
  TITULO_FORMULARIO: 'Registro para emisión de diplomas - Primer Encuentro Académico',
  TITULO_NOMBRE: 'Nombre completo (tal como debe aparecer en el diploma)',
  TITULO_PONENCIAS: 'Seleccione las ponencias a las que asistió',
  TITULO_TALLERES: 'Seleccione los talleres a los que asistió',
  ACTIVIDADES: {
    PONENCIAS: [
      'PENDIENTE: sustituir por el título de la ponencia 1',
      'PENDIENTE: sustituir por el título de la ponencia 2'
    ],
    TALLERES: [
      'PENDIENTE: sustituir por el título del taller 1',
      'PENDIENTE: sustituir por el título del taller 2'
    ]
  }
};

const TITULOS_HOJAS = {
  CONTROL: 'Control de diplomas'
};

/**
 * Crea formulario, hoja de respuestas, carpeta y activador.
 * Ejecutar manualmente desde Apps Script y autorizar permisos.
 */
function configurarSistema() {
  validarConfiguracionBasica_();

  const form = FormApp.create(CONFIG.TITULO_FORMULARIO);
  form.setDescription(
    'Complete sus datos y seleccione todas las ponencias y talleres a los que asistió. ' +
    'La emisión se realizará automáticamente con base en la información declarada. ' +
    'Envíe una sola respuesta con su nombre y correo correctos.'
  );
  form.setCollectEmail(true);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    'Su registro fue recibido. Si seleccionó actividades, recibirá los diplomas correspondientes en el correo registrado.'
  );

  form.addTextItem()
    .setTitle(CONFIG.TITULO_NOMBRE)
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle(CONFIG.TITULO_PONENCIAS)
    .setChoiceValues(CONFIG.ACTIVIDADES.PONENCIAS)
    .setRequired(false);

  form.addCheckboxItem()
    .setTitle(CONFIG.TITULO_TALLERES)
    .setChoiceValues(CONFIG.ACTIVIDADES.TALLERES)
    .setRequired(false);

  const ss = SpreadsheetApp.create('Respuestas - Diplomas Primer Encuentro Académico');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  const carpeta = obtenerOCrearCarpeta_(CONFIG.CARPETA_SALIDA);
  const control = ss.insertSheet(TITULOS_HOJAS.CONTROL);
  control.appendRow([
    'Fecha de registro', 'Correo', 'Nombre', 'Tipo', 'Actividad',
    'Estado', 'Archivo PDF', 'ID de respuesta', 'Observación'
  ]);
  control.setFrozenRows(1);

  // El trigger se instala sobre el formulario y ejecuta con la cuenta autorizada.
  ScriptApp.newTrigger('procesarRespuesta')
    .forForm(form)
    .onFormSubmit()
    .create();

  PropertiesService.getScriptProperties().setProperties({
    FORM_ID: form.getId(),
    SPREADSHEET_ID: ss.getId(),
    OUTPUT_FOLDER_ID: carpeta.getId()
  });

  Logger.log('FORMULARIO (compartir con participantes): ' + form.getPublishedUrl());
  Logger.log('EDICIÓN DEL FORMULARIO: ' + form.getEditUrl());
  Logger.log('HOJA DE RESPUESTAS: ' + ss.getUrl());
  Logger.log('CARPETA DE DIPLOMAS: ' + carpeta.getUrl());
}

/**
 * Activador instalable: se ejecuta al enviar el formulario.
 * Crea un PDF separado por cada ponencia y taller seleccionado.
 */
function procesarRespuesta(e) {
  if (!e || !e.response) {
    throw new Error('Esta función debe ejecutarse mediante el activador de envío del formulario.');
  }

  validarPlantilla_();

  const respuesta = e.response;
  const responseId = respuesta.getId();
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    const props = PropertiesService.getScriptProperties();
    const key = 'PROCESADA_' + responseId;
    if (props.getProperty(key)) return;

    const correo = respuesta.getRespondentEmail();
    if (!correo) throw new Error('No se recibió el correo electrónico del participante.');

    const respuestas = {};
    respuesta.getItemResponses().forEach(function(itemResponse) {
      respuestas[itemResponse.getItem().getTitle()] = itemResponse.getResponse();
    });

    const nombre = String(respuestas[CONFIG.TITULO_NOMBRE] || '').trim();
    if (!nombre) throw new Error('El nombre completo está vacío.');

    const ponencias = normalizarSeleccion_(respuestas[CONFIG.TITULO_PONENCIAS]);
    const talleres = normalizarSeleccion_(respuestas[CONFIG.TITULO_TALLERES]);
    const actividades = []
      .concat(ponencias.map(function(a) { return { tipo: 'Ponencia', nombre: a }; }))
      .concat(talleres.map(function(a) { return { tipo: 'Taller', nombre: a }; }));

    if (actividades.length === 0) {
      registrar_(correo, nombre, '—', '—', 'Sin actividades seleccionadas', responseId,
        'SIN EMISIÓN', '', 'No seleccionó ponencias ni talleres.');
      props.setProperty(key, new Date().toISOString());
      return;
    }

    const adjuntos = [];
    actividades.forEach(function(actividad) {
      const pdf = generarDiploma_(nombre, actividad.nombre, actividad.tipo, correo, responseId);
      adjuntos.push(pdf);
      registrar_(correo, nombre, actividad.tipo, actividad.nombre, 'EMITIDO',
        pdf.getUrl(), responseId, 'PDF generado y adjuntado al correo.');
    });

    const asunto = 'Sus diplomas - ' + CONFIG.EVENTO;
    const cuerpo =
      'Estimado/a ' + nombre + ':\n\n' +
      'Adjuntamos los diplomas correspondientes a las actividades que declaró haber asistido ' +
      'en el Primer Encuentro Académico.\n\n' +
      'Actividades: ' + actividades.map(function(a) {
        return a.tipo + ': ' + a.nombre;
      }).join('; ') + '\n\n' +
      'Atentamente,\nComisión organizadora\n' + CONFIG.EVENTO;

    GmailApp.sendEmail(correo, asunto, cuerpo, {
      attachments: adjuntos,
      name: 'Comisión organizadora - Primer Encuentro Académico'
    });

    props.setProperty(key, new Date().toISOString());
  } finally {
    lock.releaseLock();
  }
}

function generarDiploma_(nombre, actividad, tipo, correo, responseId) {
  const plantilla = DriveApp.getFileById(CONFIG.PLANTILLA_DOC_ID);
  const carpeta = DriveApp.getFolderById(
    PropertiesService.getScriptProperties().getProperty('OUTPUT_FOLDER_ID')
  );
  const nombreBase = limpiarNombre_(nombre + ' - ' + tipo + ' - ' + actividad);
  const copia = plantilla.makeCopy(nombreBase, carpeta);

  const doc = DocumentApp.openById(copia.getId());
  const body = doc.getBody();
  reemplazarMarcador_(body, '{{NOMBRE}}', nombre);
  reemplazarMarcador_(body, '{{ACTIVIDAD}}', actividad);
  reemplazarMarcador_(body, '{{TIPO}}', tipo);
  reemplazarMarcador_(body, '{{FECHA}}', CONFIG.FECHA_EVENTO);
  reemplazarMarcador_(body, '{{EVENTO}}', CONFIG.EVENTO);
  doc.saveAndClose();

  const pdfBlob = copia.getAs(MimeType.PDF).setName(nombreBase + '.pdf');
  const pdf = carpeta.createFile(pdfBlob);
  // Se conserva el documento fuente para trazabilidad. Puede enviarse solo el PDF.
  return pdf;
}

function reemplazarMarcador_(body, marcador, valor) {
  body.replaceText(escaparRegex_(marcador), String(valor));
}

function escaparRegex_(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizarSeleccion_(valor) {
  if (!valor) return [];
  return (Array.isArray(valor) ? valor : [valor])
    .map(function(v) { return String(v).trim(); })
    .filter(function(v) { return v && v.indexOf('PENDIENTE:') !== 0; });
}

function registrar_(correo, nombre, tipo, actividad, estado, archivo, responseId, observacion) {
  const ssId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  const ss = SpreadsheetApp.openById(ssId);
  const hoja = ss.getSheetByName(TITULOS_HOJAS.CONTROL);
  hoja.appendRow([
    new Date(), correo, nombre, tipo, actividad, estado, archivo, responseId, observacion
  ]);
}

function obtenerOCrearCarpeta_(nombre) {
  const carpetas = DriveApp.getFoldersByName(nombre);
  return carpetas.hasNext() ? carpetas.next() : DriveApp.createFolder(nombre);
}

function validarConfiguracionBasica_() {
  if (!CONFIG.ACTIVIDADES.PONENCIAS.length || !CONFIG.ACTIVIDADES.TALLERES.length) {
    throw new Error('Debe configurar las listas de ponencias y talleres.');
  }
}

function validarPlantilla_() {
  if (!CONFIG.PLANTILLA_DOC_ID ||
      CONFIG.PLANTILLA_DOC_ID.indexOf('PEGAR_AQUI') === 0) {
    throw new Error('Falta configurar PLANTILLA_DOC_ID con una plantilla original de Google Docs.');
  }
  DriveApp.getFileById(CONFIG.PLANTILLA_DOC_ID);
}

function limpiarNombre_(texto) {
  return String(texto).replace(/[\\/:*?"<>|#%{}~&]/g, '-').substring(0, 170);
}

/** Prueba manual: comprueba que la plantilla existe y es accesible. */
function probarPlantilla() {
  validarPlantilla_();
  Logger.log('Plantilla accesible: ' + DriveApp.getFileById(CONFIG.PLANTILLA_DOC_ID).getName());
}
