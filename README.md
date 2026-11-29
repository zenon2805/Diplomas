# Sistema automático de diplomas

Sistema para el **Primer Encuentro Académico: Liderazgo y Gestión en la Era Digital**, celebrado el 28 de noviembre de 2026.

## Actividades oficiales cargadas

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

## Flujo previsto

1. El participante registra nombre completo y correo en Google Forms.
2. Selecciona una o varias ponencias y/o talleres.
3. Forms guarda la respuesta en Google Sheets.
4. Un activador instalable de Google Apps Script procesa la respuesta.
5. Se crea un PDF separado por cada actividad seleccionada, a partir de una plantilla de Google Docs.
6. Los PDF se envían como adjuntos al correo registrado y se registra la emisión en la hoja de control.

## Archivos

- [Code.gs](Code.gs): configuración del formulario y automatización.
- [CONFIGURACION.md](CONFIGURACION.md): pasos de instalación y prueba.

## Pendientes antes de operar

- Configurar `PLANTILLA_DOC_ID` con una plantilla editable de Google Docs que contenga los marcadores `{{NOMBRE}}`, `{{ACTIVIDAD}}`, `{{TIPO}}`, `{{FECHA}}` y `{{EVENTO}}`.
- Ejecutar `configurarSistema()` desde la cuenta Google que enviará los diplomas y autorizar los permisos.
- Realizar una prueba real y verificar PDFs, correo y hoja de control antes de compartir el formulario.

**Importante:** el sistema emite diplomas según las actividades declaradas en el formulario; no verifica por sí mismo la asistencia física. La automatización todavía requiere autorización y ejecución en una cuenta Google, por lo que este repositorio no acredita que el formulario o los correos ya estén operativos.
