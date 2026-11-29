# Sistema automático de diplomas

Sistema para el **Primer Encuentro Académico: Liderazgo y Gestión en la Era Digital**.

## Flujo

1. El participante registra nombre y correo en Google Forms.
2. Selecciona una o varias ponencias y/o talleres.
3. Google Forms guarda la respuesta en Google Sheets.
4. Un activador instalable de Google Apps Script procesa la respuesta.
5. Se genera un PDF por cada actividad seleccionada, usando una copia de la plantilla original de Google Docs.
6. Los PDF se envían como adjuntos al correo registrado y se registra la emisión en la hoja de control.

## Archivos

- [Code.gs](Code.gs): crea formulario, hoja de respuestas, carpeta y activador; procesa respuestas y genera/envía diplomas.
- [CONFIGURACION.md](CONFIGURACION.md): pasos de instalación y personalización.

## Requisitos antes de publicar el formulario

- Plantilla original del diploma en formato editable de Google Docs (o DOCX convertido a Google Docs).
- Listado definitivo de ponencias y talleres.
- ID de la plantilla y fecha definitiva configurados en `Code.gs`.

**Integridad de asistencia:** la emisión automática inmediata se basa en la declaración del participante. No verifica presencia física. Si se requiere validar asistencia real, la comisión debe contrastar las respuestas con registros de asistencia antes de habilitar la emisión.

## Privacidad y permisos

El envío se realiza desde la cuenta Google que crea y autoriza el activador. No se debe publicar la hoja de respuestas ni la carpeta de diplomas con acceso público.
