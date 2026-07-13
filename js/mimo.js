window.Suzana = window.Suzana || {};

window.Suzana.Mimo = (function() {
  var TYPING_SPEED = 60; // ms per char
  var activeTyping = null;
  var typewriterCallId = 0;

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

  function typewrite(text, bubbleEl, onComplete) {
    if (activeTyping) {
      clearInterval(activeTyping.interval);
      activeTyping.bubble.textContent = activeTyping.fullText;
      activeTyping.bubble.classList.remove('typing');
      var cb = activeTyping.onComplete;
      activeTyping = null;
      if (cb) cb();
    }

    var callId = ++typewriterCallId;

    bubbleEl.textContent = '';
    bubbleEl.classList.add('typing');
    var i = 0;
    var interval = setInterval(function() {
      if (i < text.length) {
        bubbleEl.textContent += text.charAt(i);
        i++;
      } else {
        clearInterval(interval);
        bubbleEl.classList.remove('typing');
        if (activeTyping && activeTyping.callId === callId) {
          activeTyping = null;
          if (onComplete) onComplete();
        }
      }
    }, TYPING_SPEED);

    var typingObj = { interval: interval, bubble: bubbleEl, fullText: text, onComplete: onComplete, callId: callId };
    activeTyping = typingObj;

    // Click to skip
    bubbleEl.onclick = function() {
      if (activeTyping && activeTyping.callId === callId) {
        clearInterval(interval);
        bubbleEl.textContent = text;
        bubbleEl.classList.remove('typing');
        activeTyping = null;
        if (onComplete) onComplete();
      }
    };
  }

  function show(themeId, messages, position, buttonCallback) {
    var els = getElements(themeId);
    if (!els) return;

    // Set emoji
    var theme = window.Suzana.THEMES.find(function(t) { return t.id === themeId; });
    if (theme && els.emoji) {
      els.emoji.textContent = theme.emoji;
    }

    // Position
    positionMimo(themeId, position || 'center');

    // Clear buttons
    els.buttons.innerHTML = '';

    // Show bubble
    els.bubble.style.display = 'block';

    // Play messages in sequence
    var msgIndex = 0;
    var PAUSE_AFTER_MSG = 3000; // ms to wait after typewriter completes

    function playNext() {
      if (msgIndex < messages.length) {
        typewrite(messages[msgIndex], els.bubble, function() {
          msgIndex++;
          setTimeout(playNext, PAUSE_AFTER_MSG);
        });
      } else {
        // All messages done — show buttons after a short pause
        setTimeout(function() {
          if (buttonCallback) {
            buttonCallback(els.buttons);
          }
        }, 400);
      }
    }
    playNext();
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
    els.bubble.style.display = 'none';
    els.buttons.innerHTML = '';
    els.bubble.classList.remove('typing');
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
