/**
 * Sistema de diplomas - Primer Encuentro Académico
 * Google Apps Script. Ejecutar configurarSistema() una sola vez.
 *
 * Antes de ejecutar: configure PLANTILLA_DOC_ID con el ID de una plantilla
 * editable de Google Docs que contenga los marcadores indicados.
 *
 * Marcadores: {{NOMBRE}}, {{ACTIVIDAD}}, {{TIPO}}, {{FECHA}}, {{EVENTO}}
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
      'Legislación Educativa, Proyección Social y Desafíos Actuales de la Comunidad Educativa en El Salvador',
      'Ética e Inteligencia Artificial para la Calidad Educativa',
      'Evaluación Institucional y Calidad Educativa con Enfoque Ético',
      'Liderazgo e Innovación en la Administración Escolar'
    ],
    TALLERES: [
      'LEGISLACION RELATIVA AL EJERCICIO DE LA DOCENCIA EN EL ORDENAMIENTO JURIDICO SALVADOREÑO',
      'Liderazgo y gestión en la era digital',
      'IA generativa en el diseño de instrumentos de evaluación',
      'Retos actuales de la legislación educativa en El Salvador'
    ]
  }
};

const TITULOS_HOJAS = { CONTROL: 'Control de diplomas' };

function configurarSistema() {
  validarConfiguracionBasica_();

  const form = FormApp.create(CONFIG.TITULO_FORMULARIO);
  form.setDescription(
    'Complete sus datos y seleccione todas las ponencias y talleres a los que asistió. ' +
    'La emisión se realizará con base en las actividades declaradas. Envíe una sola respuesta.'
  );
  form.setCollectEmail(true);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    'Su registro fue recibido. Si seleccionó actividades, recibirá los diplomas correspondientes en el correo registrado.'
  );

  form.addTextItem().setTitle(CONFIG.TITULO_NOMBRE).setRequired(true);
  form.addCheckboxItem().setTitle(CONFIG.TITULO_PONENCIAS)
    .setChoiceValues(CONFIG.ACTIVIDADES.PONENCIAS).setRequired(false);
  form.addCheckboxItem().setTitle(CONFIG.TITULO_TALLERES)
    .setChoiceValues(CONFIG.ACTIVIDADES.TALLERES).setRequired(false);

  const ss = SpreadsheetApp.create('Respuestas - Diplomas Primer Encuentro Académico');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  const carpeta = obtenerOCrearCarpeta_(CONFIG.CARPETA_SALIDA);
  const control = ss.insertSheet(TITULOS_HOJAS.CONTROL);
  control.appendRow([
    'Fecha de registro', 'Correo', 'Nombre', 'Tipo', 'Actividad',
    'Estado', 'Archivo PDF', 'ID de respuesta', 'Observación'
  ]);
  control.setFrozenRows(1);

  ScriptApp.newTrigger('procesarRespuesta').forForm(form).onFormSubmit().create();

  PropertiesService.getScriptProperties().setProperties({
    FORM_ID: form.getId(),
    SPREADSHEET_ID: ss.getId(),
    OUTPUT_FOLDER_ID: carpeta.getId()
  });

  Logger.log('FORMULARIO: ' + form.getPublishedUrl());
  Logger.log('EDICIÓN DEL FORMULARIO: ' + form.getEditUrl());
  Logger.log('HOJA DE RESPUESTAS: ' + ss.getUrl());
  Logger.log('CARPETA DE DIPLOMAS: ' + carpeta.getUrl());
}

/** Activador instalable al enviar el formulario. */
function procesarRespuesta(e) {
  if (!e || !e.response) {
    throw new Error('Ejecute esta función mediante el activador de envío del formulario.');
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
    respuesta.getItemResponses().forEach(function(ir) {
      respuestas[ir.getItem().getTitle()] = ir.getResponse();
    });

    const nombre = String(respuestas[CONFIG.TITULO_NOMBRE] || '').trim();
    if (!nombre) throw new Error('El nombre completo está vacío.');

    const actividades = []
      .concat(normalizarSeleccion_(respuestas[CONFIG.TITULO_PONENCIAS])
        .map(function(a) { return {tipo: 'Ponencia', nombre: a}; }))
      .concat(normalizarSeleccion_(respuestas[CONFIG.TITULO_TALLERES])
        .map(function(a) { return {tipo: 'Taller', nombre: a}; }));

    if (!actividades.length) {
      registrar_(correo, nombre, '—', 'Sin actividades seleccionadas', 'SIN EMISIÓN',
        '', responseId, 'No seleccionó ponencias ni talleres.');
      props.setProperty(key, new Date().toISOString());
      return;
    }

    const adjuntos = [];
    actividades.forEach(function(a) {
      const pdf = generarDiploma_(nombre, a.nombre, a.tipo);
      adjuntos.push(pdf.getBlob());
      registrar_(correo, nombre, a.tipo, a.nombre, 'PDF GENERADO',
        pdf.getUrl(), responseId, 'Pendiente de confirmar entrega del correo.');
    });

    GmailApp.sendEmail(correo, 'Sus diplomas - ' + CONFIG.EVENTO,
      'Estimado/a ' + nombre + ':\n\nAdjuntamos los diplomas de las actividades que declaró haber asistido.\n\n' +
      actividades.map(function(a) { return a.tipo + ': ' + a.nombre; }).join('\n') +
      '\n\nAtentamente,\nComisión organizadora\n' + CONFIG.EVENTO,
      {attachments: adjuntos, name: 'Comisión organizadora - Primer Encuentro Académico'});

    props.setProperty(key, new Date().toISOString());
  } finally {
    lock.releaseLock();
  }
}

function generarDiploma_(nombre, actividad, tipo) {
  const plantilla = DriveApp.getFileById(CONFIG.PLANTILLA_DOC_ID);
  const carpeta = DriveApp.getFolderById(
    PropertiesService.getScriptProperties().getProperty('OUTPUT_FOLDER_ID')
  );
  const base = limpiarNombre_(nombre + ' - ' + tipo + ' - ' + actividad);
  const copia = plantilla.makeCopy(base, carpeta);
  const doc = DocumentApp.openById(copia.getId());
  const body = doc.getBody();

  reemplazarMarcador_(body, '{{NOMBRE}}', nombre);
  reemplazarMarcador_(body, '{{ACTIVIDAD}}', actividad);
  reemplazarMarcador_(body, '{{TIPO}}', tipo);
  reemplazarMarcador_(body, '{{FECHA}}', CONFIG.FECHA_EVENTO);
  reemplazarMarcador_(body, '{{EVENTO}}', CONFIG.EVENTO);
  doc.saveAndClose();

  const pdf = carpeta.createFile(copia.getAs(MimeType.PDF).setName(base + '.pdf'));
  return pdf;
}

function reemplazarMarcador_(body, marcador, valor) {
  body.replaceText(escaparRegex_(marcador), String(valor));
}
function escaparRegex_(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function normalizarSeleccion_(v) {
  if (!v) return [];
  return (Array.isArray(v) ? v : [v]).map(function(x) { return String(x).trim(); }).filter(Boolean);
}
function registrar_(correo, nombre, tipo, actividad, estado, archivo, responseId, observacion) {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
  ss.getSheetByName(TITULOS_HOJAS.CONTROL).appendRow([
    new Date(), correo, nombre, tipo, actividad, estado, archivo, responseId, observacion
  ]);
}
function obtenerOCrearCarpeta_(nombre) {
  const it = DriveApp.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : DriveApp.createFolder(nombre);
}
function validarConfiguracionBasica_() {
  if (!CONFIG.ACTIVIDADES.PONENCIAS.length || !CONFIG.ACTIVIDADES.TALLERES.length) {
    throw new Error('Las listas de ponencias y talleres no pueden estar vacías.');
  }
  if (CONFIG.ACTIVIDADES.PONENCIAS.length !== 4 || CONFIG.ACTIVIDADES.TALLERES.length !== 4) {
    throw new Error('Verifique que se hayan cargado las cuatro ponencias y los cuatro talleres oficiales.');
  }
}
function validarPlantilla_() {
  if (!CONFIG.PLANTILLA_DOC_ID || CONFIG.PLANTILLA_DOC_ID.indexOf('PEGAR_AQUI') === 0) {
    throw new Error('Configure PLANTILLA_DOC_ID con una plantilla editable de Google Docs.');
  }
  DriveApp.getFileById(CONFIG.PLANTILLA_DOC_ID);
}
function limpiarNombre_(s) {
  return String(s).replace(/[\\/:*?"<>|#%{}~&]/g, '-').substring(0, 170);
}
function probarPlantilla() {
  validarPlantilla_();
  Logger.log('Plantilla accesible: ' + DriveApp.getFileById(CONFIG.PLANTILLA_DOC_ID).getName());
}
