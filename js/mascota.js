(function () {
  if (!document.querySelector(".mascot-widget")) {
    var widgetMarkup = [
      '<aside class="mascot-widget" aria-label="Asistente educativo Cerebrito">',
      '<section id="mascot-panel" class="mascot-panel" aria-labelledby="mascot-title">',
      '<button class="mascot-close" type="button" aria-label="Cerrar bienvenida">×</button>',
      '<div class="mascot-intro"><h2 id="mascot-title">¡Hola! Elige un amigo para aprender</h2>',
      '<p id="mascot-message" aria-live="polite">Conoce a estas mascotas y descubre una idea para aprender cada día.</p></div>',
      '<div class="mascot-choices" role="group" aria-label="Mascotas educativas">',
      '<button class="mascot-choice" type="button" aria-pressed="false"><span class="mascot-choice-art mascot-girl" aria-hidden="true"></span><span>Amiga creativa</span></button>',
      '<button class="mascot-choice" type="button" aria-pressed="false"><span class="mascot-choice-art mascot-explorer" aria-hidden="true"></span><span>Explorador</span></button>',
      '<button class="mascot-choice" type="button" aria-pressed="false"><span class="mascot-choice-art mascot-pencil" aria-hidden="true"></span><span>Lápiz guía</span></button>',
      '</div>',
      '<div class="mascot-actions"><button id="mascot-listen" type="button">Escuchar</button>',
      '<button id="mascot-tip" type="button">Dame un consejo</button></div>',
      '</section>',
      '<button class="mascot-launcher" type="button" aria-expanded="true" aria-controls="mascot-panel" aria-label="Abrir asistente Cerebrito">',
      '<span class="mascot-launcher-art mascot-girl" aria-hidden="true"></span></button>',
      '</aside>'
    ].join("");
    document.body.insertAdjacentHTML("beforeend", widgetMarkup);
  }

  var panel = document.getElementById("mascot-panel");
  var launcher = document.querySelector(".mascot-launcher");
  var closeButton = document.querySelector(".mascot-close");
  var message = document.getElementById("mascot-message");
  var listenButton = document.getElementById("mascot-listen");
  var tipButton = document.getElementById("mascot-tip");
  var mascotChoices = document.querySelectorAll(".mascot-choice");
  var tips = [
    "La creatividad también se aprende: expresa tus emociones dibujando o hablando con alguien de confianza.",
    "Explora con curiosidad: haz una pregunta nueva cada día y busca su respuesta.",
    "Aprender paso a paso funciona: elige una meta pequeña y celebra tus avances."
  ];
  var tipIndex = 0;

  function selectTip(index) {
    tipIndex = index;
    message.textContent = tips[index];
    mascotChoices.forEach(function (choice, choiceIndex) {
      choice.setAttribute("aria-pressed", String(choiceIndex === index));
    });
  }

  function showPanel(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
  }

  launcher.addEventListener("click", function () {
    showPanel(panel.hidden);
  });

  closeButton.addEventListener("click", function () {
    showPanel(false);
    launcher.focus();
  });

  mascotChoices.forEach(function (choice, index) {
    choice.addEventListener("click", function () {
      selectTip(index);
    });
  });

  tipButton.addEventListener("click", function () {
    selectTip(tipIndex);
    tipIndex = (tipIndex + 1) % tips.length;
  });

  listenButton.addEventListener("click", function () {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      listenButton.textContent = "Voz no disponible";
      return;
    }

    window.speechSynthesis.cancel();
    var utterance = new SpeechSynthesisUtterance(message.textContent);
    utterance.lang = "es-CO";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  });

  window.addEventListener("pagehide", function () {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  });
}());
