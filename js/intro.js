window.Suzana = window.Suzana || {};

(function() {
  var INTRO = window.Suzana.INTRO;
  if (!INTRO) return;

  var overlay, starsCanvas, ctx;
  var stars = [];
  var animId = null;
  var rising = false;
  var introDone = false;
  var revealProgress = 0;
  var audioCtx = null;
  var audioStarted = false;

  function Star() {
    this.reset();
  }

  Star.prototype.reset = function() {
    this.x = Math.random() * (starsCanvas ? starsCanvas.width : window.innerWidth);
    this.y = Math.random() * (starsCanvas ? starsCanvas.height : window.innerHeight);
    this.size = Math.random() * 2.2 + 0.4;
    this.baseOpacity = Math.random() * 0.7 + 0.3;
    this.twinkleSpeed = Math.random() * 0.015 + 0.004;
    this.twinkleOffset = Math.random() * Math.PI * 2;
  };

  Star.prototype.update = function() {
    if (rising) {
      var speedFactor = this.size > 1.5 ? 1.8 : this.size > 0.8 ? 1.2 : 0.7;
      this.y -= speedFactor + Math.random() * 0.6;
      if (this.y < -20) {
        this.y = (starsCanvas ? starsCanvas.height : window.innerHeight) + 20;
        this.x = Math.random() * (starsCanvas ? starsCanvas.width : window.innerWidth);
      }
    }
  };

  Star.prototype.draw = function(time) {
    var twinkle = 0.4 + 0.6 * Math.sin(time * this.twinkleSpeed + this.twinkleOffset);
    var alpha = this.baseOpacity * twinkle * revealProgress;
    if (alpha < 0.005) return;

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
    ctx.fill();

    if (this.size > 1.4) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 3.5, 0, Math.PI * 2);
      var g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 3.5);
      g.addColorStop(0, 'rgba(180,210,255,' + (alpha * 0.25).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(180,210,255,0)');
      ctx.fillStyle = g;
      ctx.fill();
    }
  };

  function createStars(count) {
    stars.length = 0;
    for (var i = 0; i < count; i++) {
      stars.push(new Star());
    }
  }

  function initCanvas() {
    starsCanvas = document.getElementById('stars-canvas');
    if (!starsCanvas) return;
    starsCanvas.width = window.innerWidth;
    starsCanvas.height = window.innerHeight;
    ctx = starsCanvas.getContext('2d');
    var count = window.innerWidth < 768 ? 100 : 180;
    createStars(count);
  }

  function drawNightSky() {
    var grad = ctx.createLinearGradient(0, 0, 0, starsCanvas.height);
    grad.addColorStop(0, '#020218');
    grad.addColorStop(0.5, '#060625');
    grad.addColorStop(1, '#0c0c30');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, starsCanvas.width, starsCanvas.height);
  }

  var timeRef = 0;
  function animate(timestamp) {
    timeRef = timestamp || 0;
    if (!ctx || introDone) return;

    ctx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);
    drawNightSky();

    if (revealProgress < 1) {
      revealProgress += 0.0035;
      if (revealProgress > 1) revealProgress = 1;
    }

    for (var i = 0; i < stars.length; i++) {
      stars[i].update();
      stars[i].draw(timeRef);
    }

    if (rising) {
      ctx.fillStyle = 'rgba(2,2,24,' + (0.03).toFixed(3) + ')';
      ctx.fillRect(0, 0, starsCanvas.width, starsCanvas.height);
    }

    animId = requestAnimationFrame(animate);
  }

  // ---- Typewriter ----
  var fullText, button, scrollArea;

  function typeParagraph(el, text, speed, callback) {
    var i = 0;
    el.textContent = '';

    function tick() {
      if (i < text.length) {
        el.textContent += text.charAt(i);
        i++;
        if (scrollArea) {
          scrollArea.scrollTop = scrollArea.scrollHeight;
        }
        setTimeout(tick, speed);
      } else {
        if (scrollArea) {
          scrollArea.scrollTop = scrollArea.scrollHeight;
        }
        if (callback) setTimeout(callback, INTRO.paragraphPause || 550);
      }
    }
    tick();
  }

  function startTypewriter() {
    fullText = document.getElementById('intro-full-text');
    button = document.getElementById('intro-btn');
    scrollArea = document.getElementById('intro-scroll');
    if (!fullText) return;

    var idx = 0;
    function next() {
      if (idx >= INTRO.paragraphs.length) {
        if (button) {
          button.classList.add('visible');
          button.style.pointerEvents = 'auto';
        }
        if (window.Suzana.FX) {
          window.Suzana.FX.buzz(25);
          setTimeout(function() {
            window.Suzana.FX.heartBurst(
              window.innerWidth / 2,
              window.innerHeight * 0.55,
              ['#ffd970', '#ff9eb5', '#87ceeb', '#ffffff']
            );
          }, 500);
        }
        return;
      }

      var p = INTRO.paragraphs[idx];
      var div = document.createElement('div');
      div.className = 'intro-paragraph typing';
      fullText.appendChild(div);

      if (!p || p.trim() === '') {
        div.classList.remove('typing');
        div.style.height = '0.7em';
        idx++;
        if (scrollArea) {
          scrollArea.scrollTop = scrollArea.scrollHeight;
        }
        next();
        return;
      }

      typeParagraph(div, p, INTRO.typewriterSpeed || 40, function() {
        div.classList.remove('typing');
        idx++;
        next();
      });
    }
    next();
  }

  // ---- Audio (Web Audio API) ----
  var cricketInterval = null;
  function initAudio() {
    if (audioStarted) return;
    audioStarted = true;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      var bufferSize = 4096;
      var brownNode = audioCtx.createScriptProcessor(bufferSize, 1, 1);
      var lastOut = 0;

      brownNode.onaudioprocess = function(e) {
        var out = e.outputBuffer.getChannelData(0);
        for (var i = 0; i < bufferSize; i++) {
          var white = Math.random() * 2 - 1;
          out[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = out[i];
          out[i] *= 2.5;
        }
      };

      var lpFilter = audioCtx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.value = 320;
      lpFilter.Q.value = 0.3;

      var gain = audioCtx.createGain();
      gain.gain.value = 0.022;

      brownNode.connect(lpFilter);
      lpFilter.connect(gain);
      gain.connect(audioCtx.destination);

      cricketInterval = setInterval(function() {
        if (!audioCtx || audioCtx.state === 'closed') { clearInterval(cricketInterval); return; }
        if (!overlay || overlay.style.display === 'none') { clearInterval(cricketInterval); return; }

        var osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 2100 + Math.random() * 700;

        var env = audioCtx.createGain();
        env.gain.setValueAtTime(0, audioCtx.currentTime);
        env.gain.linearRampToValueAtTime(0.007, audioCtx.currentTime + 0.02);
        env.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.06);

        osc.connect(env);
        env.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.08);
      }, 700 + Math.random() * 500);
    } catch(e) {
      audioCtx = null;
    }
  }

  // ---- Transição: estrelas sobem + nascer do sol ----
  var sunrise;
  function startTransition() {
    if (rising) return;
    rising = true;

    initAudio();

    sunrise = document.getElementById('intro-sunrise');
    if (sunrise) sunrise.classList.add('active');

    if (button) {
      button.style.opacity = '0';
      button.style.pointerEvents = 'none';
    }

    setTimeout(function() {
      overlay.classList.add('fade-out');

      setTimeout(function() {
        overlay.style.display = 'none';
        if (cricketInterval) clearInterval(cricketInterval);
        if (audioCtx) {
          audioCtx.close().catch(function(){});
          audioCtx = null;
        }
        introDone = true;
        if (animId) cancelAnimationFrame(animId);

        if (window.Suzana.startIntroComplete) {
          window.Suzana.startIntroComplete();
        }
      }, 900);
    }, 2800);
  }

  // ---- Init ----
  function init() {
    overlay = document.getElementById('intro-overlay');
    if (!overlay) return;

    initCanvas();
    if (ctx) {
      drawNightSky();
      animId = requestAnimationFrame(animate);
    }

    setTimeout(function() {
      var line1 = document.getElementById('intro-line1');
      if (line1) line1.classList.add('visible');

      setTimeout(function() {
        var line2 = document.getElementById('intro-line2');
        if (line2) line2.classList.add('visible');
      }, 700);
    }, 1500);

    setTimeout(function() {
      startTypewriter();
    }, 3600);

    button = document.getElementById('intro-btn');
    if (button) {
      button.onclick = function() {
        if (rising) return;
        startTransition();
      };
    }

    var resume = function() {
      if (!audioStarted) initAudio();
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    };
    document.addEventListener('click', resume, { once: true });
    document.addEventListener('touchstart', resume, { once: true });
  }

  window.addEventListener('resize', function() {
    if (starsCanvas && !introDone) {
      starsCanvas.width = window.innerWidth;
      starsCanvas.height = window.innerHeight;
      if (ctx) drawNightSky();
    }
  });

  window.Suzana.startIntro = init;
  window.Suzana.isIntroDone = function() { return introDone; };
})();
