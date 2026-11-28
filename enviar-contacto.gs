function doPost(e) {
  const fields = e && e.parameter ? e.parameter : {};
  const nombre = String(fields.nombre || '').trim();
  const correo = String(fields.correo || '').trim();
  const mensaje = String(fields.mensaje || '').trim();
  const honeypot = String(fields.sitio || '').trim();

  if (honeypot) {
    return crearRespuestaContacto(false, 'No se pudo enviar el mensaje. Inténtalo de nuevo.');
  }

  if (!nombre || nombre.length > 120 || !mensaje || mensaje.length > 5000) {
    return crearRespuestaContacto(false, 'Revisa el nombre y el mensaje. El mensaje debe tener menos de 5000 caracteres.');
  }

  if (correo.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return crearRespuestaContacto(false, 'Escribe una dirección de correo electrónico válida.');
  }

  try {
    guardarMensajeContacto(nombre, correo, mensaje);
  } catch (error) {
    Logger.log('No se pudo guardar el mensaje de contacto: ' + error.message);
    return crearRespuestaContacto(
      false,
      'No fue posible guardar su mensaje. Inténtelo de nuevo más tarde o contáctenos por WhatsApp.'
    );
  }

  try {
    MailApp.sendEmail({
      to: 'creciendoconproposito26@gmail.com',
      replyTo: correo,
      subject: 'Nuevo mensaje desde el formulario de contacto',
      body: 'Nombre: ' + nombre + '\nCorreo: ' + correo + '\n\nMensaje:\n' + mensaje
    });
  } catch (error) {
    Logger.log('El mensaje quedó guardado, pero no se pudo enviar la notificación: ' + error.message);
    return crearRespuestaContacto(
      true,
      'Su mensaje quedó guardado correctamente. Nuestro equipo revisará su solicitud y se contactará con usted.'
    );
  }

  return crearRespuestaContacto(
    true,
    'SU MENSAJE HA SIDO ENVIADO CON ÉXITO. NUESTRO EQUIPO SE CONTACTARÁ CON USTED.'
  );
}

function guardarMensajeContacto(nombre, correo, mensaje) {
  const sheetId = PropertiesService.getScriptProperties().getProperty('PSICOTALENTOS_SHEET_ID');
  if (!sheetId) {
    throw new Error('Falta configurar PSICOTALENTOS_SHEET_ID con la hoja de respuestas de inscripción.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.openById(sheetId);
    const sheetName = 'Mensajes de contacto';
    const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Fecha', 'Nombre', 'Correo electrónico', 'Mensaje']);
    }

    sheet.appendRow([
      new Date(),
      textoSeguroParaHoja(nombre),
      textoSeguroParaHoja(correo),
      textoSeguroParaHoja(mensaje)
    ]);
  } finally {
    lock.releaseLock();
  }
}

function textoSeguroParaHoja(valor) {
  return /^[=+\-@]/.test(valor) ? "'" + valor : valor;
}

function crearRespuestaContacto(exito, mensaje) {
  const color = exito ? '#287b83' : '#a14949';
  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + (exito ? 'Mensaje enviado' : 'No se pudo enviar') + '</title>' +
    '<style>body{margin:0;padding:32px;font:16px Arial,sans-serif;background:#f2f8f6;color:#31545e}' +
    'main{max-width:560px;margin:10vh auto;padding:32px;border-radius:16px;background:#fff;' +
    'box-shadow:0 8px 24px rgba(35,72,88,.12);text-align:center}h1{color:' + color + ';font-size:24px}' +
    'p{line-height:1.6}</style></head><body><main><h1>' +
    (exito ? 'Mensaje enviado' : 'No se pudo enviar') + '</h1><p>' + mensaje +
    '</p></main></body></html>';

  return HtmlService.createHtmlOutput(html)
    .setTitle(exito ? 'Mensaje enviado' : 'No se pudo enviar');
}
