window.Suzana = window.Suzana || {};

(function() {
  var STATE = {
    currentTheme: 0,        // 0-4 (index into THEMES)
    currentStage: 0,        // 0: inicio, 1: convite, 2: recusa, 3: camara, 4: revelacao, 5: pos-foto, 6: transicao, 7: fim
    noCount: 0,             // how many times she said "no" globally (for message continuity)
    noCountTheme: 0,        // per-theme refusal counter (max 3, then force advance)
    themeVisited: [false, false, false, false, false]
  };

  var S = window.Suzana.Scroll;
  var M = window.Suzana.Mimo;
  var T = window.Suzana.THEMES;

  function getThemeId(index) {
    return T[index].id;
  }

  function getCurrentTheme() {
    return T[STATE.currentTheme];
  }

  // ---- Initialize all sections ----
  function initAllSections() {
    for (var i = 0; i < T.length; i++) {
      var theme = T[i];
      var section = document.getElementById('section-' + theme.id);
      if (!section) continue;

      // Apply background
      var bg = section.querySelector('.section-bg');
      if (bg) {
        bg.style.background = theme.colors.bg;
      }

      // Set photo src
      var photo = section.querySelector('.reveal-photo');
      if (photo) {
        photo.src = theme.image;
      }

      // Apply bubble colors
      var mimoSection = document.getElementById('section-' + theme.id);
      if (mimoSection) {
        mimoSection.style.color = theme.colors.text;
        var bubble = mimoSection.querySelector('.mimo-bubble');
        if (bubble) {
          bubble.style.background = theme.colors.bubble;
          bubble.style.color = theme.colors.bubbleText;
        }
        // Bubble arrow color
        var styleId = 'bubble-arrow-' + theme.id;
        if (!document.getElementById(styleId)) {
          var style = document.createElement('style');
          style.id = styleId;
          style.textContent =
            '#section-' + theme.id + ' .mimo-bubble::after { border-bottom-color: ' + theme.colors.bubble + '; }';
          document.head.appendChild(style);
        }
      }
    }

    // Apply final section
    var finalBg = document.querySelector('.final-bg');
    if (finalBg) {
      finalBg.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)';
    }
    var finalMsg = document.querySelector('.final-message');
    if (finalMsg) {
      finalMsg.textContent = T[T.length - 1].finalMessage;
    }
    var finalTitle = document.querySelector('.final-title');
    if (finalTitle) {
      finalTitle.textContent = 'Para Sempre, Suzana';
    }
  }

  // ---- Scroll lock utility ----
  var scrollLocked = false;
  function lockScroll() {
    if (!scrollLocked) {
      S.getWrapper().style.overflowY = 'hidden';
      scrollLocked = true;
    }
  }
  function unlockScroll() {
    if (scrollLocked) {
      S.getWrapper().style.overflowY = 'scroll';
      scrollLocked = false;
    }
  }

  // ---- Photo reveal via modal with scanline ----
  var photoModal = document.getElementById('photo-modal');
  var photoModalImg = document.getElementById('photo-modal-img');
  var photoModalScanline = document.getElementById('photo-modal-scanline');
  var photoModalHint = document.getElementById('photo-modal-hint');
  var scanAnimationId = null;

  function showPhotoModal(themeId) {
    if (!photoModal || !photoModalImg) return;

    var theme = getCurrentTheme();
    photoModalImg.src = theme.image;
    photoModalImg.style.clipPath = 'inset(100% 0 0 0)';
    photoModalHint.classList.remove('visible');
    photoModal.classList.add('active');

    setTimeout(function() {
      runScanAnimation(0, 4);
    }, 300);
  }

  function runScanAnimation(pass, totalPasses) {
    if (!photoModalScanline || !photoModalImg || STATE.currentStage !== 4) return;

    var frame = photoModalScanline.parentElement;
    if (!frame) return;

    var height = frame.clientHeight;
    var duration = 600; // ms per pass
    var startTime = null;
    var scanline = photoModalScanline;
    var img = photoModalImg;

    scanline.style.display = 'block';

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var t = Math.min(elapsed / duration, 1);

      var scanY = t * height;
      scanline.style.top = scanY + 'px';

      // Reveal portion: each pass reveals 1/totalPasses of the image
      var revealFraction = (pass + t) / totalPasses;
      var hiddenTop = (1 - revealFraction) * 100;
      img.style.clipPath = 'inset(' + hiddenTop + '% 0 0 0)';

      if (t >= 1) {
        scanline.style.display = 'none';
        var nextPass = pass + 1;
        if (nextPass < totalPasses) {
          setTimeout(function() {
            runScanAnimation(nextPass, totalPasses);
          }, 200);
        } else {
          // All passes done
          img.style.clipPath = 'inset(0 0 0 0)';
          photoModalHint.classList.add('visible');
        }
        return;
      }

      scanAnimationId = requestAnimationFrame(step);
    }

    scanAnimationId = requestAnimationFrame(step);
  }

  function hidePhotoModal() {
    if (scanAnimationId) {
      cancelAnimationFrame(scanAnimationId);
      scanAnimationId = null;
    }
    if (!photoModal) return;
    photoModal.classList.remove('active');
    if (photoModalScanline) photoModalScanline.style.display = 'none';
  }

  photoModalImg.addEventListener('click', function() {
    if (STATE.currentStage === 4 && photoModalImg.style.clipPath === 'inset(0 0 0 0)') {
      hidePhotoModal();
      onPhotoFullyRevealed(getThemeId(STATE.currentTheme));
    }
  });

  photoModal.addEventListener('click', function(e) {
    if (e.target === photoModal && STATE.currentStage === 4 && photoModalImg.style.clipPath === 'inset(0 0 0 0)') {
      hidePhotoModal();
      onPhotoFullyRevealed(getThemeId(STATE.currentTheme));
    }
  });

  function onPhotoFullyRevealed(themeId) {
    if (STATE.currentStage !== 4) return;
    STATE.currentStage = 5;

    var theme = getCurrentTheme();
    M.show(themeId, [theme.likedQuestion], 'center', function(btnContainer) {
      var yesBtn = document.createElement('button');
      yesBtn.textContent = 'Adorei! ❤️';
      yesBtn.className = 'mimo-btn yes';
      yesBtn.onclick = function() { onPostPhotoResponse(themeId, true); };

      var noBtn = document.createElement('button');
      noBtn.textContent = 'Mais ou menos...';
      noBtn.className = 'mimo-btn no';
      noBtn.onclick = function() { onPostPhotoResponse(themeId, false); };

      btnContainer.appendChild(yesBtn);
      btnContainer.appendChild(noBtn);
    });
  }

  function onPostPhotoResponse(themeId, liked) {
    STATE.currentStage = 6;
    M.hide(themeId);

    var theme = getCurrentTheme();
    var isLast = STATE.currentTheme >= T.length - 1;

    if (liked) {
      var msgs = ['Fico tão feliz que tenhas gostado, Suzana!'];
      if (!isLast) {
        msgs.push('Vamos continuar a nossa viagem? O próximo destino é especial...');
      } else {
        msgs.push('Esta foi a nossa última paragem... prepara-te para algo muito especial.');
      }
      M.show(themeId, msgs, 'center', function(btnContainer) {
        var nextBtn = document.createElement('button');
        nextBtn.textContent = isLast ? 'Estou pronta...' : 'Vamos! ✨';
        nextBtn.className = 'mimo-btn yes';
        nextBtn.onclick = function() {
          M.hide(themeId);
          if (isLast) {
            showFinalMessage();
          } else {
            startTunnel(themeId);
          }
        };
        btnContainer.appendChild(nextBtn);
      });
    } else {
      var msgs = ['Oh... entendo. Nem todos os momentos são perfeitos.', 'Mas sabes que mais? O próximo vai ser ainda melhor!'];
      if (!isLast) {
        msgs.push('Confia em mim — o próximo tema vai surpreender-te.');
      } else {
        msgs.push('Mesmo assim, guardo algo especial para ti.');
      }
      M.show(themeId, msgs, 'center', function(btnContainer) {
        var nextBtn = document.createElement('button');
        nextBtn.textContent = isLast ? 'Vamos lá então...' : 'Ok, vamos! 🌟';
        nextBtn.className = 'mimo-btn yes';
        nextBtn.onclick = function() {
          M.hide(themeId);
          if (isLast) {
            showFinalMessage();
          } else {
            startTunnel(themeId);
          }
        };
        btnContainer.appendChild(nextBtn);
      });
    }
  }

  // ---- Section entry: start dialogue ----
  S.onSectionChange(function(newIndex) {
    // Ignore final section index (5)
    if (newIndex >= T.length) return;

    // Only trigger on first visit
    if (STATE.themeVisited[newIndex]) return;
    STATE.themeVisited[newIndex] = true;
    STATE.currentTheme = newIndex;
    STATE.currentStage = 0;
    STATE.noCountTheme = 0;

    var themeId = getThemeId(newIndex);
    var theme = T[newIndex];

    M.show(themeId, [theme.story, theme.spoiler, theme.photoQuestion], 'center', function(btnContainer) {
      STATE.currentStage = 1;
      var yesBtn = document.createElement('button');
      yesBtn.textContent = 'Sim! 📸';
      yesBtn.className = 'mimo-btn yes';
      yesBtn.onclick = function() { onPhotoAccepted(themeId); };

      var noBtn = document.createElement('button');
      noBtn.textContent = 'Não...';
      noBtn.className = 'mimo-btn no';
      noBtn.onclick = function() { onPhotoRefused(themeId); };

      btnContainer.appendChild(yesBtn);
      btnContainer.appendChild(noBtn);
    });
  });

  // ---- Photo accepted: show camera ----
  function onPhotoAccepted(themeId) {
    STATE.currentStage = 3;
    M.hide(themeId);
    M.positionMimo(themeId, 'distant');
    showCamera(themeId);
  }

  // ---- Photo refused: insist with humor ----
  function onPhotoRefused(themeId) {
    STATE.currentStage = 2;
    STATE.noCount++;
    STATE.noCountTheme++;

    var noMessages = [
      ['Ah, Suzana... eu disse que não podias recusar!', 'O dono do passeio foi muito claro sobre isso.'],
      ['A sério? Outra vez não?', 'Vá lá, só uma fotografia! Prometo que é bonita.'],
      ['Ok, ok... mas olha, não tenho escolha. O patrão é exigente!', 'Vamos tirar a foto? Por favorzinho? 🥺'],
      ['Lembras-te da última vez? Disseste que não e a foto ficou linda!', 'Desta vez vai ser ainda melhor, confia em mim.'],
      ['Já vamos em ' + STATE.noCount + ' nãos, Suzana... isso é um recorde!', 'Mas eu tenho paciência infinita. Vamos lá?'],
      ['Tu não desistes de dizer não, e eu não desisto de ti.', 'É assim que funciona o amor. Foto? 💛'],
      ['Sabes, cada não teu só me faz gostar ainda mais de ti.', 'És única, Suzana. Vamos capturar este momento?'],
      ['Ok, ok... Mas olha, o dono do passeio está a olhar para mim.', 'Ele disse que se não tirares a foto, eu fico de castigo! 🥺'],
      ['Bem, acho que já percebeste que eu não vou desistir.', 'Então que tal um sim para alegrar o Mimo?'],
      ['Já perdemos a conta aos nãos, mas eu continuo aqui.', 'O amor é persistente. Sempre. 📸']
    ];

    var idx = Math.min(STATE.noCount - 1, noMessages.length - 1);
    var isForced = STATE.noCountTheme >= 3;

    if (isForced) {
      STATE.noCountTheme = 0;
      M.show(themeId, ['Pronto, já percebi que és teimosa. Mas sabes que mais? O amor também é teimoso. Vamos!'], 'center', function(btnContainer) {
        var yesBtn = document.createElement('button');
        yesBtn.textContent = 'Está bem, está bem... 📸';
        yesBtn.className = 'mimo-btn yes';
        yesBtn.onclick = function() { onPhotoAccepted(themeId); };
        btnContainer.appendChild(yesBtn);
      });
    } else {
      M.show(themeId, noMessages[idx], 'center', function(btnContainer) {
        var yesBtn = document.createElement('button');
        yesBtn.textContent = 'Sim! 📸';
        yesBtn.className = 'mimo-btn yes';
        yesBtn.onclick = function() { onPhotoAccepted(themeId); };

        var noBtn = document.createElement('button');
        noBtn.textContent = 'Não...';
        noBtn.className = 'mimo-btn no';
        noBtn.onclick = function() { onPhotoRefused(themeId); };

        btnContainer.appendChild(yesBtn);
        btnContainer.appendChild(noBtn);
      });
    }
  }

  // ---- Camera overlay ----
  var cameraOverlay = document.getElementById('camera-overlay');

  function showCamera(themeId) {
    if (!cameraOverlay) return;
    lockScroll();
    document.body.classList.add('camera-active');
    cameraOverlay.classList.add('active');
    cameraOverlay.classList.remove('dissolve');

    // Flash after 800ms (give time to see the lens)
    setTimeout(function() {
      cameraOverlay.classList.add('flash');
      setTimeout(function() {
        cameraOverlay.classList.remove('flash');
        cameraOverlay.classList.add('dissolve');
        // Start photo reveal
        setTimeout(function() {
          cameraOverlay.classList.remove('active');
          document.body.classList.remove('camera-active');
          STATE.currentStage = 4;
          showPhotoModal(themeId);
        }, 500);
      }, 300);
    }, 800);
  }

  // ---- Tunnel transition ----
  var tunnelOverlay = document.getElementById('tunnel-overlay');

  function startTunnel(fromThemeId) {
    if (!tunnelOverlay) return;
    lockScroll();
    tunnelOverlay.classList.add('expand');

    setTimeout(function() {
      STATE.currentTheme++;
      STATE.currentStage = 0;
      STATE.noCountTheme = 0;

      unlockScroll();
      S.scrollToSection(STATE.currentTheme, 'instant');
      lockScroll();

      setTimeout(function() {
        tunnelOverlay.classList.remove('expand');
        tunnelOverlay.classList.add('contract');
        setTimeout(function() {
          tunnelOverlay.classList.remove('contract');
        }, 400);
      }, 300);
    }, 400);
  }

  // ---- Final message ----
  function showFinalMessage() {
    startTunnelToFinal();
  }

  function startTunnelToFinal() {
    if (!tunnelOverlay) return;
    lockScroll();
    tunnelOverlay.classList.add('expand');

    setTimeout(function() {
      unlockScroll();
      S.scrollToSection(T.length, 'instant');
      lockScroll();

      setTimeout(function() {
        tunnelOverlay.classList.remove('expand');
        tunnelOverlay.classList.add('contract');
        setTimeout(function() {
          tunnelOverlay.classList.remove('contract');
        }, 400);
      }, 300);
    }, 400);
  }

  // Make functions available externally
  window.Suzana.showCamera = showCamera;
  window.Suzana.onPhotoFullyRevealed = onPhotoFullyRevealed;
  window.Suzana.onPostPhotoResponse = onPostPhotoResponse;
  window.Suzana.onPhotoAccepted = onPhotoAccepted;
  window.Suzana.onPhotoRefused = onPhotoRefused;
  window.Suzana.setupPhotoReveal = showPhotoModal;
  window.Suzana.startTunnel = startTunnel;
  window.Suzana.showFinalMessage = showFinalMessage;
  window.Suzana.initAllSections = initAllSections;
  window.Suzana.STATE = STATE;

  // ---- Bootstrap: initialize and start first section ----
  initAllSections();
  lockScroll();

  var initialIdx = S.getCurrentSectionIndex();
  if (initialIdx < T.length) {
    STATE.themeVisited[initialIdx] = true;
    STATE.currentTheme = initialIdx;
    STATE.currentStage = 0;
    STATE.noCount = 0;
    STATE.noCountTheme = 0;

    var themeId = getThemeId(initialIdx);
    var theme = T[initialIdx];

    M.show(themeId, [theme.story, theme.spoiler, theme.photoQuestion], 'center', function(btnContainer) {
      STATE.currentStage = 1;
      var yesBtn = document.createElement('button');
      yesBtn.textContent = 'Sim! 📸';
      yesBtn.className = 'mimo-btn yes';
      yesBtn.onclick = function() { onPhotoAccepted(themeId); };

      var noBtn = document.createElement('button');
      noBtn.textContent = 'Não...';
      noBtn.className = 'mimo-btn no';
      noBtn.onclick = function() { onPhotoRefused(themeId); };

      btnContainer.appendChild(yesBtn);
      btnContainer.appendChild(noBtn);
    });
  }
})();
