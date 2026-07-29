window.Suzana = window.Suzana || {};

(function() {
  var STATE = {
    currentTheme: 0,
    currentStage: 0,        // 0 inicio · 1 convite · 2 recusa · 3 camara · 4 revelacao · 5 pos-foto · 6 transicao · 7 fim
    noCount: 0,
    noCountTheme: 0,
    themeVisited: [false, false, false, false, false]
  };

  var S = window.Suzana.Scroll;
  var M = window.Suzana.Mimo;
  var T = window.Suzana.THEMES;
  var FX = window.Suzana.FX;
  var MEDIA = window.Suzana.MEDIA || {};
  var FINAL = window.Suzana.FINAL;
  var MUSIC = window.Suzana.MUSIC;
  var PROPOSAL = window.Suzana.PROPOSAL;

  // Índices das secções: 0-4 temas · 5 final · 6 música · 7 pedido
  var IDX_FINAL = T.length;
  var IDX_MUSIC = T.length + 1;
  var IDX_PROPOSAL = T.length + 2;

  function getThemeId(index) { return T[index].id; }
  function getCurrentTheme() { return T[STATE.currentTheme]; }

  // ---- Imagem de recurso caso um ficheiro falhe ----
  function makeFallbackImage(theme) {
    var c = document.createElement('canvas');
    c.width = 800; c.height = 1000;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 800, 1000);
    g.addColorStop(0, theme.colors.accent);
    g.addColorStop(1, '#1a1a1a');
    x.fillStyle = g;
    x.fillRect(0, 0, 800, 1000);
    x.font = '220px serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(theme.emoji, 400, 480);
    x.font = 'italic 48px serif';
    x.fillStyle = 'rgba(255,255,255,0.85)';
    x.fillText(theme.name, 400, 720);
    return c.toDataURL('image/png');
  }

  function guardImage(img, theme) {
    img.onerror = function() {
      img.onerror = null;
      img.src = makeFallbackImage(theme);
    };
  }

  // ---- Fundo com imagem (Ken Burns) se existir; senão, gradiente ----
  function applyBackground(section, theme) {
    var bg = section.querySelector('.section-bg');
    if (!bg) return;
    bg.style.background = theme.colors.bg;

    if (!theme.bgImage) return;
    var probe = new Image();
    probe.onload = function() {
      bg.style.background = theme.colors.overlay + ', url("' + theme.bgImage + '")';
      bg.classList.add('has-image');
    };
    probe.src = theme.bgImage;
  }

  // ---- Inicializar secções ----
  function initAllSections() {
    for (var i = 0; i < T.length; i++) {
      var theme = T[i];
      var section = document.getElementById('section-' + theme.id);
      if (!section) continue;

      applyBackground(section, theme);

      var glow = section.querySelector('.section-glow');
      if (glow) glow.style.setProperty('--glow', theme.colors.glow);

      var photo = section.querySelector('.reveal-photo');
      if (photo) {
        guardImage(photo, theme);
        photo.src = theme.image;
      }

      section.style.color = theme.colors.text;
      var bubble = section.querySelector('.mimo-bubble');
      if (bubble) {
        bubble.style.background = theme.colors.bubble;
        bubble.style.color = theme.colors.bubbleText;
      }
      var styleId = 'bubble-arrow-' + theme.id;
      if (!document.getElementById(styleId)) {
        var style = document.createElement('style');
        style.id = styleId;
        style.textContent =
          '#section-' + theme.id + ' .mimo-bubble::after { border-bottom-color: ' + theme.colors.bubble + '; }';
        document.head.appendChild(style);
      }
    }

    var finalTitle = document.querySelector('.final-title');
    if (finalTitle) finalTitle.textContent = FINAL.title;

    // Textos das secções extra
    document.getElementById('music-kicker').textContent = MUSIC.kicker;
    document.getElementById('music-question').textContent = MUSIC.question;
    document.getElementById('music-continue').textContent = MUSIC.continueBtn;
    document.getElementById('ask-title').textContent = PROPOSAL.ask;
    document.getElementById('ask-yes').textContent = PROPOSAL.yesBtn;
    document.getElementById('ask-no').textContent = PROPOSAL.noBtn;
    document.getElementById('yes-title').textContent = PROPOSAL.yesTitle;
    document.getElementById('yes-message').textContent = PROPOSAL.yesMessage;
  }

  // ---- Bloqueio de scroll ----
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

  // ---- Revelação da foto (polaroid + scanline + revelação química) ----
  var photoModal = document.getElementById('photo-modal');
  var photoModalImg = document.getElementById('photo-modal-img');
  var photoModalScanline = document.getElementById('photo-modal-scanline');
  var photoModalHint = document.getElementById('photo-modal-hint');
  var photoSweep = document.getElementById('photo-sweep');
  var polaroidCaption = document.getElementById('polaroid-caption');
  var polaroid = document.getElementById('polaroid');
  var photoRevealDone = false;
  var scanAnimationId = null;

  function developFilter(f) {
    var gray = 1 - f;
    var sepia = 0.5 * (1 - f);
    var blur = 7 * (1 - f);
    var bright = 1.25 - 0.25 * f;
    return 'grayscale(' + gray.toFixed(3) + ') sepia(' + sepia.toFixed(3) + ') blur(' + blur.toFixed(2) + 'px) brightness(' + bright.toFixed(3) + ')';
  }

  function showPhotoModal(themeId) {
    if (!photoModal || !photoModalImg) return;

    var theme = getCurrentTheme();
    guardImage(photoModalImg, theme);
    photoModalImg.src = theme.image;
    photoModalImg.style.clipPath = 'inset(100% 0 0 0)';
    photoModalImg.style.filter = developFilter(0);
    if (photoSweep) photoSweep.classList.remove('run');
    if (polaroidCaption) polaroidCaption.textContent = theme.name + ' · para a Suzana 💛';
    photoModalHint.classList.remove('visible');
    photoRevealDone = false;
    photoModal.classList.add('active');

    setTimeout(function() {
      runScanAnimation(0, 4);
    }, 500);
  }

  function runScanAnimation(pass, totalPasses) {
    if (!photoModalScanline || !photoModalImg || STATE.currentStage !== 4) return;

    var frame = photoModalScanline.parentElement;
    if (!frame) return;

    var height = frame.clientHeight;
    var duration = 600;
    var startTime = null;
    var scanline = photoModalScanline;
    var img = photoModalImg;

    scanline.style.display = 'block';

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var t = Math.min(elapsed / duration, 1);

      scanline.style.top = (t * height) + 'px';

      var revealFraction = (pass + t) / totalPasses;
      img.style.clipPath = 'inset(' + ((1 - revealFraction) * 100) + '% 0 0 0)';
      img.style.filter = developFilter(revealFraction);

      if (t >= 1) {
        scanline.style.display = 'none';
        var nextPass = pass + 1;
        if (nextPass < totalPasses) {
          setTimeout(function() { runScanAnimation(nextPass, totalPasses); }, 180);
        } else {
          img.style.clipPath = 'inset(0 0 0 0)';
          img.style.filter = 'none';
          photoRevealDone = true;
          photoModalHint.classList.add('visible');
          if (photoSweep) photoSweep.classList.add('run');
          FX.buzz(25);
          if (polaroid) {
            var r = polaroid.getBoundingClientRect();
            FX.heartBurst(r.left + r.width / 2, r.top + r.height / 2);
          }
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

  photoModal.addEventListener('click', function() {
    if (STATE.currentStage === 4 && photoRevealDone) {
      hidePhotoModal();
      onPhotoFullyRevealed(getThemeId(STATE.currentTheme));
    }
  });

  function onPhotoFullyRevealed(themeId) {
    if (STATE.currentStage !== 4) return;
    STATE.currentStage = 5;
    M.positionMimo(themeId, 'center');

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

    var isLast = STATE.currentTheme >= T.length - 1;
    var msgs;

    if (liked) {
      FX.heartBurst();
      msgs = ['Fico tão feliz que tenhas gostado, Suzana!'];
      msgs.push(isLast
        ? 'Esta foi a nossa última paragem... prepara-te para algo muito especial.'
        : 'Vamos continuar a nossa viagem? O próximo destino é especial...');
    } else {
      msgs = ['Oh... entendo. Nem todos os momentos são perfeitos.', 'Mas sabes que mais? O próximo vai ser ainda melhor!'];
      msgs.push(isLast
        ? 'Mesmo assim, guardo algo especial para ti.'
        : 'Confia em mim — o próximo tema vai surpreender-te.');
    }

    M.show(themeId, msgs, 'center', function(btnContainer) {
      var nextBtn = document.createElement('button');
      nextBtn.textContent = isLast
        ? (liked ? 'Estou pronta...' : 'Vamos lá então...')
        : (liked ? 'Vamos! ✨' : 'Ok, vamos! 🌟');
      nextBtn.className = 'mimo-btn yes';
      nextBtn.onclick = function() {
        M.hide(themeId);
        if (isLast) {
          goToSection(IDX_FINAL, '#ffd970');
        } else {
          startTunnel();
        }
      };
      btnContainer.appendChild(nextBtn);
    });
  }

  // ---- Entrada numa secção ----
  S.onSectionChange(function(newIndex) {
    if (newIndex >= T.length) {
      FX.setTheme(window.Suzana.FINAL_FX);
      if (newIndex === IDX_FINAL) revealFinal();
      if (newIndex === IDX_MUSIC) initMusic();
      return;
    }
    FX.setTheme(T[newIndex].fx);

    if (STATE.themeVisited[newIndex]) return;
    STATE.themeVisited[newIndex] = true;
    STATE.currentTheme = newIndex;
    STATE.currentStage = 0;
    STATE.noCountTheme = 0;

    startThemeDialogue(newIndex);
  });

  function startThemeDialogue(index) {
    var themeId = getThemeId(index);
    var theme = T[index];
    var msgs = theme.storyParts.concat([theme.photoQuestion]);

    M.show(themeId, msgs, 'center', function(btnContainer) {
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

  // ---- Foto aceite: câmara ----
  function onPhotoAccepted(themeId) {
    STATE.currentStage = 3;
    M.hide(themeId);
    M.positionMimo(themeId, 'distant');
    showCamera(themeId);
  }

  // ---- Foto recusada: insistir com humor ----
  function onPhotoRefused(themeId) {
    STATE.currentStage = 2;
    STATE.noCount++;
    STATE.noCountTheme++;
    FX.buzz(15);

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

  // ---- Câmara (viewfinder) ----
  var cameraOverlay = document.getElementById('camera-overlay');
  var focusBox = document.getElementById('focus-box');
  var vfStatus = document.getElementById('vf-status');

  function showCamera(themeId) {
    if (!cameraOverlay) return;
    lockScroll();
    document.body.classList.add('camera-active');

    cameraOverlay.classList.add('active');
    cameraOverlay.classList.remove('dissolve');
    if (focusBox) focusBox.className = 'focus-box';
    if (vfStatus) vfStatus.textContent = 'A focar…';

    requestAnimationFrame(function() {
      cameraOverlay.classList.add('visible');
    });

    setTimeout(function() {
      if (focusBox) focusBox.classList.add('seeking');
    }, 350);

    setTimeout(function() {
      if (focusBox) {
        focusBox.classList.remove('seeking');
        focusBox.classList.add('locked');
      }
      if (vfStatus) vfStatus.textContent = 'Focado ✓';
      FX.buzz(30);
    }, 1550);

    setTimeout(function() {
      if (vfStatus) vfStatus.textContent = 'Sorri, Suzana! 📸';
    }, 2050);

    setTimeout(function() {
      cameraOverlay.classList.add('flash');
      FX.buzz([40, 60, 40]);
      setTimeout(function() {
        cameraOverlay.classList.remove('flash');
        cameraOverlay.classList.add('dissolve');
        setTimeout(function() {
          cameraOverlay.classList.remove('active', 'visible', 'dissolve');
          document.body.classList.remove('camera-active');
          STATE.currentStage = 4;
          showPhotoModal(themeId);
        }, 450);
      }, 350);
    }, 2700);
  }

  // ---- Navegação com túnel ----
  function goToSection(index, toAccent) {
    lockScroll();
    var fromTheme = getCurrentTheme();

    FX.tunnel(
      fromTheme.colors.accent,
      toAccent,
      function onMid() {
        unlockScroll();
        S.scrollToSection(index, 'instant');
        lockScroll();
      },
      function onDone() {}
    );
  }

  function startTunnel() {
    var next = STATE.currentTheme + 1;
    lockScroll();
    var fromTheme = getCurrentTheme();

    FX.tunnel(
      fromTheme.colors.accent,
      T[next].colors.accent,
      function onMid() {
        STATE.currentTheme = next;
        STATE.currentStage = 0;
        STATE.noCountTheme = 0;

        unlockScroll();
        S.scrollToSection(next, 'instant');
        lockScroll();
      },
      function onDone() {}
    );
  }

  // ---- Mensagem final (parágrafo a parágrafo, toque acelera) ----
  var finalRevealed = false;
  var finalTimers = [];

  function revealFinal() {
    if (finalRevealed) return;
    finalRevealed = true;

    var title = document.querySelector('.final-title');
    var msgEl = document.querySelector('.final-message');
    var heart = document.querySelector('.final-heart');
    var contBtn = document.getElementById('final-continue');
    var content = document.querySelector('.final-content');
    var scrollHint = document.getElementById('final-scroll-hint');

    function updateScrollHint() {
      if (!content || !scrollHint) return;
      var overflowing = content.scrollHeight - content.clientHeight > 24;
      var atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 32;
      scrollHint.classList.toggle('shown', overflowing && !atBottom);
    }
    if (content) content.addEventListener('scroll', updateScrollHint);
    window.addEventListener('resize', updateScrollHint);

    msgEl.innerHTML = '';
    var blocks = [];
    FINAL.paragraphs.forEach(function(p) {
      var sp = document.createElement('span');
      sp.className = 'w';
      sp.style.display = 'block';
      sp.style.marginBottom = '1rem';
      sp.textContent = p;
      msgEl.appendChild(sp);
      blocks.push(sp);
    });

    var fast = FX.isReduced();
    finalTimers.push(setTimeout(function() { title.classList.add('shown'); }, 400));

    var per = fast ? 120 : 2400;
    blocks.forEach(function(sp, idx) {
      finalTimers.push(setTimeout(function() {
        sp.classList.add('shown');
        updateScrollHint();
      }, 1400 + idx * per));
    });

    var endAt = 1400 + blocks.length * per + 300;
    finalTimers.push(setTimeout(finishFinal, endAt));

    function finishFinal() {
      finalTimers.forEach(clearTimeout);
      blocks.forEach(function(sp) { sp.classList.add('shown'); });
      title.classList.add('shown');
      if (!heart.classList.contains('shown')) {
        heart.classList.add('shown');
        contBtn.classList.add('shown');
        setTimeout(updateScrollHint, 100);
        FX.heartBurst(window.innerWidth / 2, window.innerHeight * 0.7, ['#ffd970', '#ff9eb5', '#ffffff']);
        FX.buzz([30, 80, 30, 80, 60]);
      }
    }

    // toque em qualquer sítio da mensagem revela tudo
    document.getElementById('final-section').addEventListener('click', finishFinal);

    contBtn.onclick = function(e) {
      e.stopPropagation();
      goToSection(IDX_MUSIC, '#d6336c');
    };
  }

  // ---- Música (YouTube com deteção de fim) ----
  var musicInited = false;

  function showMusicAfter() {
    var after = document.getElementById('music-after');
    if (after.classList.contains('shown')) return;
    after.classList.add('shown');
    document.getElementById('music-skip').classList.add('hidden');
    FX.heartBurst();
    FX.buzz(25);
  }

  function initMusic() {
    if (musicInited) return;
    musicInited = true;

    var skip = document.getElementById('music-skip');
    var warning = document.getElementById('yt-warning');
    var playerDiv = document.getElementById('yt-player');

    document.getElementById('music-continue').onclick = function() {
      goToSection(IDX_PROPOSAL, '#ff6b8a');
    };

    skip.onclick = showMusicAfter;

    // "Já ouvi" aparece como rede de segurança passado um tempo
    setTimeout(function() {
      if (!document.getElementById('music-after').classList.contains('shown')) {
        skip.classList.remove('hidden');
      }
    }, 20000);

    // Preferir vídeo local; fallback para YouTube
    if (MEDIA.musicVideo) {
      var vid = document.createElement('video');
      vid.src = MEDIA.musicVideo;
      vid.preload = 'metadata';
      vid.playsInline = true;
      vid.controls = true;
      vid.style.cssText = 'width:100%;height:100%;display:block;';
      vid.addEventListener('ended', showMusicAfter);
      vid.addEventListener('error', function() {
        warning.textContent = MUSIC.missingId;
        warning.classList.remove('hidden');
        skip.classList.remove('hidden');
      });
      try { playerDiv.appendChild(vid); } catch (e) {
        warning.textContent = MUSIC.missingId;
        warning.classList.remove('hidden');
        skip.classList.remove('hidden');
      }
      return;
    }

    // Fallback: YouTube via iframe
    var id = MEDIA.youtubeId;
    var linkMatch = id.match(/(?:youtu\.be\/|watch\?v=|embed\/|v\/)([a-zA-Z0-9_-]{11})/);
    if (linkMatch) id = linkMatch[1];

    if (!id || id === 'COLOCA_AQUI_O_ID') {
      warning.textContent = MUSIC.missingId;
      warning.classList.remove('hidden');
      skip.classList.remove('hidden');
      return;
    }

    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube.com/embed/' + id + '?si=mnom022cymdlghz4';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.allowFullscreen = true;
    iframe.style.cssText = 'width:100%;height:100%;border:none;';
    iframe.onerror = function() {
      warning.textContent = MUSIC.missingId;
      warning.classList.remove('hidden');
      skip.classList.remove('hidden');
    };
    try { playerDiv.appendChild(iframe); } catch (e) {
      warning.textContent = MUSIC.missingId;
      warning.classList.remove('hidden');
      skip.classList.remove('hidden');
    }
  }

  // ---- Pedido ----
  var proposalVideo = document.getElementById('proposal-video');
  var proposalPlay = document.getElementById('proposal-play');
  var proposalSkip = document.getElementById('proposal-skip');
  var videoWarning = document.getElementById('video-warning');
  var askBox = document.getElementById('proposal-ask');
  var askYes = document.getElementById('ask-yes');
  var askNo = document.getElementById('ask-no');
  var askTease = document.getElementById('ask-tease');
  var yesBox = document.getElementById('proposal-yes');
  var noTries = 0;
  var celebrating = false;

  function showAsk() {
    document.getElementById('video-frame').style.display = 'none';
    proposalSkip.classList.add('hidden');
    askBox.classList.add('shown');
    FX.buzz([20, 60, 20]);
  }

  if (proposalVideo) {
    proposalVideo.src = MEDIA.proposalVideo || '';

    proposalVideo.addEventListener('error', function() {
      videoWarning.textContent = PROPOSAL.missingVideo;
      videoWarning.classList.remove('hidden');
      proposalPlay.style.display = 'none';
      proposalSkip.classList.remove('hidden');
    });

    proposalPlay.onclick = function() {
      proposalPlay.style.display = 'none';
      var p = proposalVideo.play();
      if (p && p.catch) {
        p.catch(function() {
          proposalPlay.style.display = '';
        });
      }
    };

    proposalVideo.addEventListener('ended', showAsk);
    proposalSkip.onclick = showAsk;
  }

  askNo.onclick = function() {
    var tease = PROPOSAL.teases[Math.min(noTries, PROPOSAL.teases.length - 1)];
    noTries++;
    askTease.textContent = tease;
    FX.buzz(20);

    askYes.classList.remove('grow-1', 'grow-2', 'grow-3');
    askYes.classList.add('grow-' + Math.min(noTries, 3));

    if (noTries >= 3) {
      askNo.style.display = 'none';
    } else {
      askNo.classList.remove('shrink-1', 'shrink-2');
      askNo.classList.add('shrink-' + noTries);
    }
  };

  askYes.onclick = function() {
    if (celebrating) return;
    celebrating = true;
    askBox.classList.remove('shown');
    yesBox.classList.add('shown');
    FX.buzz([50, 80, 50, 80, 120]);

    // chuva de corações em vagas
    var waves = 0;
    var iv = setInterval(function() {
      FX.heartBurst(
        window.innerWidth * (0.25 + Math.random() * 0.5),
        window.innerHeight * (0.3 + Math.random() * 0.4),
        ['#ffd970', '#ff9eb5', '#ff6b8a', '#ffffff']
      );
      if (++waves >= 8) clearInterval(iv);
    }, 550);
  };

  // ---- Exportar ----
  window.Suzana.showCamera = showCamera;
  window.Suzana.onPhotoFullyRevealed = onPhotoFullyRevealed;
  window.Suzana.onPostPhotoResponse = onPostPhotoResponse;
  window.Suzana.onPhotoAccepted = onPhotoAccepted;
  window.Suzana.onPhotoRefused = onPhotoRefused;
  window.Suzana.setupPhotoReveal = showPhotoModal;
  window.Suzana.startTunnel = startTunnel;
  window.Suzana.showFinalMessage = function() { goToSection(IDX_FINAL, '#ffd970'); };
  window.Suzana.initAllSections = initAllSections;
  window.Suzana.STATE = STATE;

  // ---- Arranque ----
  initAllSections();
  lockScroll();

  window.Suzana.startIntroComplete = function() {
    var initialIdx = S.getCurrentSectionIndex();
    if (initialIdx < T.length) {
      STATE.themeVisited[initialIdx] = true;
      STATE.currentTheme = initialIdx;
      STATE.currentStage = 0;
      STATE.noCount = 0;
      STATE.noCountTheme = 0;
      FX.setTheme(T[initialIdx].fx);
      startThemeDialogue(initialIdx);
    }
  };

  window.Suzana.startIntro();
})();
