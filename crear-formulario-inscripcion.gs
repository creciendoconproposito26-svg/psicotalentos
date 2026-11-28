function crearFormularioInscripcion() {
  const properties = PropertiesService.getScriptProperties();
  const formId = properties.getProperty('PSICOTALENTOS_FORM_ID');
  const sheetId = properties.getProperty('PSICOTALENTOS_SHEET_ID');

  const form = formId
    ? FormApp.openById(formId)
    : FormApp.create('Inscripción Psicotalentos 2027');
  properties.setProperty('PSICOTALENTOS_FORM_ID', form.getId());

  const spreadsheet = sheetId
    ? SpreadsheetApp.openById(sheetId)
    : SpreadsheetApp.create('Respuestas de inscripción Psicotalentos 2027');
  properties.setProperty('PSICOTALENTOS_SHEET_ID', spreadsheet.getId());

  if (!formId) {
    form.setDescription(
      'Formulario de preinscripción a los programas de Psicotalentos. ' +
      'Antes de compartirlo, completa y revisa el aviso de privacidad y el ' +
      'tratamiento de datos personales con el acudiente responsable. ' +
      'No incluyas información médica ni otros datos sensibles.'
    );
    form.setConfirmationMessage(
      'Gracias por tu interés. El equipo de Psicotalentos se comunicará con el acudiente.'
    );

    form.addSectionHeaderItem()
      .setTitle('Datos del acudiente y del estudiante');

    form.addTextItem()
      .setTitle('Nombre del acudiente')
      .setRequired(true);

    form.addTextItem()
      .setTitle('Teléfono o WhatsApp de contacto')
      .setHelpText('Incluye el indicativo del país si corresponde.')
      .setRequired(true);

    form.addTextItem()
      .setTitle('Nombre del estudiante')
      .setRequired(true);

    form.addTextItem()
      .setTitle('Edad o curso actual')
      .setHelpText('No escribas la fecha de nacimiento.')
      .setRequired(true);

    form.addListItem()
      .setTitle('Programa de interés')
      .setChoiceValues([
        'Acompañamiento psicosocial',
        'Crecimiento emocional',
        'Desarrollo financiero',
        'Refuerzo académico',
        'Cuidado del medio ambiente'
      ])
      .setRequired(true);

    form.addCheckboxItem()
      .setTitle('Autorización del acudiente')
      .setHelpText('Revisa el aviso de privacidad antes de aceptar.')
      .setChoiceValues([
        'Autorizo el uso de estos datos para gestionar esta solicitud y contactar al acudiente.'
      ])
      .setRequired(true);
  }

  form.setDestination(FormApp.DestinationType.SPREADSHEET, spreadsheet.getId());

  Logger.log('ENLACE PARA RESPONDER: ' + form.getPublishedUrl());
  Logger.log('ENLACE PARA EDITAR: ' + form.getEditUrl());
  Logger.log('HOJA DE RESPUESTAS: ' + spreadsheet.getUrl());
}
