window.Suzana = window.Suzana || {};

window.Suzana.Mimo = (function() {
  var TYPING_SPEED = 30; // ms por carácter
  var activeTyping = null;
  var typewriterCallId = 0;
  var entered = {}; // temas onde o Mimo já fez a entrada grande

  function getElements(themeId) {
    var section = document.getElementById('section-' + themeId);
    if (!section) return null;
    return {
      container: section.querySelector('.mimo-container'),
      bubble: section.querySelector('.mimo-bubble'),
      buttons: section.querySelector('.mimo-buttons'),
      emoji: section.querySelector('.mimo-emoji')
    };
  }

  function setTalking(themeId, on) {
    var els = getElements(themeId);
    if (els && els.emoji) {
      els.emoji.classList.toggle('talking', !!on);
    }
  }

  function typewrite(text, bubbleEl, themeId, onComplete) {
    if (activeTyping) {
      clearInterval(activeTyping.interval);
      activeTyping.bubble.textContent = activeTyping.fullText;
      var cb = activeTyping.onComplete;
      activeTyping = null;
      if (cb) cb();
    }

    var callId = ++typewriterCallId;

    bubbleEl.textContent = '';
    var caret = document.createElement('span');
    caret.className = 'caret';
    bubbleEl.appendChild(caret);
    setTalking(themeId, true);

    var i = 0;
    var interval = setInterval(function() {
      if (i < text.length) {
        bubbleEl.insertBefore(document.createTextNode(text.charAt(i)), caret);
        i++;
      } else {
        clearInterval(interval);
        if (caret.parentNode) caret.parentNode.removeChild(caret);
        setTalking(themeId, false);
        if (activeTyping && activeTyping.callId === callId) {
          activeTyping = null;
          if (onComplete) onComplete();
        }
      }
    }, TYPING_SPEED);

    activeTyping = { interval: interval, bubble: bubbleEl, fullText: text, onComplete: onComplete, callId: callId };

    // Toque para saltar a escrita
    bubbleEl.onclick = function() {
      if (activeTyping && activeTyping.callId === callId) {
        clearInterval(interval);
        bubbleEl.textContent = text;
        setTalking(themeId, false);
        activeTyping = null;
        if (onComplete) onComplete();
      }
    };
  }

  function show(themeId, messages, position, buttonCallback) {
    var els = getElements(themeId);
    if (!els) return;

    var theme = window.Suzana.THEMES.find(function(t) { return t.id === themeId; });
    if (theme && els.emoji) {
      els.emoji.textContent = theme.emoji;
    }

    positionMimo(themeId, position || 'center');

    // Entrada temática na primeira aparição; pop discreto nas seguintes
    var enterClass = 'mimo-enter';
    if (!entered[themeId]) {
      entered[themeId] = true;
      if (theme && theme.fx && theme.fx.enter) {
        enterClass = 'enter-' + theme.fx.enter;
      }
    }
    els.container.classList.remove('mimo-enter', 'enter-bee', 'enter-leaf', 'enter-bloom', 'enter-cloud', 'enter-snap');
    void els.container.offsetWidth; // reinicia a animação
    els.container.classList.add(enterClass);

    els.buttons.innerHTML = '';
    els.bubble.style.display = 'block';

    // Navegação manual: a mensagem seguinte só aparece ao tocar em ▸
    var seenMax = -1;

    function displayMessage(i, instant) {
      els.buttons.innerHTML = '';
      if (instant) {
        // mensagem já lida: mostra logo, sem voltar a escrever
        if (activeTyping) {
          clearInterval(activeTyping.interval);
          activeTyping = null;
        }
        setTalking(themeId, false);
        els.bubble.textContent = messages[i];
        els.bubble.onclick = null;
        onMessageDone(i);
      } else {
        typewrite(messages[i], els.bubble, themeId, function() {
          onMessageDone(i);
        });
      }
    }

    function onMessageDone(i) {
      if (i > seenMax) seenMax = i;
      buildControls(i);
    }

    function buildControls(i) {
      els.buttons.innerHTML = '';
      var isLast = i === messages.length - 1;

      if (messages.length > 1) {
        var nav = document.createElement('div');
        nav.className = 'mimo-nav';

        var back = document.createElement('button');
        back.type = 'button';
        back.className = 'nav-btn';
        back.textContent = '◂';
        back.setAttribute('aria-label', 'Mensagem anterior');
        if (i === 0) back.classList.add('nav-hidden');
        back.onclick = function() { displayMessage(i - 1, true); };
        nav.appendChild(back);

        var counter = document.createElement('span');
        counter.className = 'nav-counter';
        counter.textContent = (i + 1) + ' / ' + messages.length;
        nav.appendChild(counter);

        var fwd = document.createElement('button');
        fwd.type = 'button';
        fwd.className = 'nav-btn nav-next';
        fwd.textContent = '▸';
        fwd.setAttribute('aria-label', 'Mensagem seguinte');
        if (isLast) fwd.classList.add('nav-hidden');
        fwd.onclick = function() { displayMessage(i + 1, i + 1 <= seenMax); };
        nav.appendChild(fwd);

        els.buttons.appendChild(nav);
      }

      if (isLast && buttonCallback) {
        buttonCallback(els.buttons);
      }
    }

    displayMessage(0, false);
  }

  function hide(themeId) {
    var els = getElements(themeId);
    if (!els) return;
    if (activeTyping) {
      clearInterval(activeTyping.interval);
      var cb = activeTyping.onComplete;
      activeTyping = null;
      if (cb) cb();
    }
    setTalking(themeId, false);
    els.bubble.style.display = 'none';
    els.buttons.innerHTML = '';
  }

  function positionMimo(themeId, position) {
    var els = getElements(themeId);
    if (!els) return;
    els.container.className = 'mimo-container ' + position;
  }

  return {
    show: show,
    hide: hide,
    positionMimo: positionMimo,
    getElements: getElements
  };
})();
