/* fx.js — atmosfera viva: partículas por tema, túnel, corações, vibração */
window.Suzana = window.Suzana || {};

window.Suzana.FX = (function () {
  var reduced = false;
  try {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  var canvas = document.getElementById('fx-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var W = 0, H = 0, dpr = 1;

  var particles = [];
  var bursts = [];
  var mode = null;
  var palette = ['#ffffff'];
  var rafId = null;
  var lastT = 0;

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  // ---- Criação de partículas por modo ----
  function makeParticle(m) {
    var p = { x: rand(0, W), y: rand(0, H), c: pick(palette) };
    switch (m) {
      case 'pollen': // pólen dourado a subir com brilho
        p.r = rand(1, 3.2);
        p.vy = -rand(8, 26);
        p.vx = rand(-6, 6);
        p.tw = rand(0, Math.PI * 2);   // fase de cintilação
        p.tws = rand(1.5, 3.5);
        break;
      case 'forest': // folhas a cair + pirilampos
        p.fly = Math.random() < 0.35;  // pirilampo?
        if (p.fly) {
          p.r = rand(1.2, 2.2);
          p.vx = rand(-10, 10);
          p.vy = rand(-6, 6);
          p.tw = rand(0, Math.PI * 2);
          p.tws = rand(0.8, 1.8);
        } else {
          p.r = rand(3, 6);
          p.vy = rand(14, 34);
          p.vx = rand(-14, 6);
          p.rot = rand(0, Math.PI * 2);
          p.rots = rand(-1.5, 1.5);
          p.sw = rand(0, Math.PI * 2); // baloiçar
        }
        break;
      case 'petals': // pétalas brancas suaves
        p.r = rand(2.5, 5);
        p.vy = rand(10, 24);
        p.vx = rand(-8, 8);
        p.rot = rand(0, Math.PI * 2);
        p.rots = rand(-1, 1);
        p.sw = rand(0, Math.PI * 2);
        break;
      case 'cotton': // flocos fofos e lentos
        p.r = rand(8, 26);
        p.vx = rand(4, 14);
        p.vy = rand(-3, 3);
        p.a = rand(0.08, 0.22);
        break;
      case 'dust': // poeira quente em luz fraca
        p.r = rand(0.6, 1.8);
        p.vx = rand(-4, 4);
        p.vy = rand(-6, -1);
        p.tw = rand(0, Math.PI * 2);
        p.tws = rand(0.5, 1.5);
        break;
      case 'finale': // estrelas + corações a subir
        p.heart = Math.random() < 0.25;
        if (p.heart) {
          p.r = rand(5, 11);
          p.y = H + rand(0, H * 0.5);
          p.vy = -rand(16, 34);
          p.vx = rand(-6, 6);
          p.sw = rand(0, Math.PI * 2);
          p.a = rand(0.5, 0.9);
        } else {
          p.r = rand(0.6, 1.8);
          p.vx = 0; p.vy = 0;
          p.tw = rand(0, Math.PI * 2);
          p.tws = rand(0.6, 2);
        }
        break;
    }
    return p;
  }

  function countFor(m) {
    if (reduced) return 0;
    var small = Math.min(W, H) < 480;
    switch (m) {
      case 'pollen': return small ? 42 : 70;
      case 'forest': return small ? 34 : 55;
      case 'petals': return small ? 30 : 50;
      case 'cotton': return small ? 14 : 22;
      case 'dust':   return small ? 40 : 65;
      case 'finale': return small ? 55 : 90;
      default: return 0;
    }
  }

  function setTheme(fx) {
    mode = fx ? fx.mode : null;
    palette = (fx && fx.palette) || ['#ffffff'];
    particles = [];
    var n = countFor(mode);
    for (var i = 0; i < n; i++) particles.push(makeParticle(mode));
    ensureLoop();
  }

  // ---- Desenho ----
  function drawHeart(x, y, s, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 10, s / 10);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.bezierCurveTo(0, 0, -5, -2, -5, 2);
    ctx.bezierCurveTo(-5, 5, 0, 7, 0, 10);
    ctx.bezierCurveTo(0, 7, 5, 5, 5, 2);
    ctx.bezierCurveTo(5, -2, 0, 0, 0, 3);
    ctx.fill();
    ctx.restore();
  }

  function step(t) {
    rafId = requestAnimationFrame(step);
    var dt = Math.min((t - lastT) / 1000, 0.05);
    lastT = t;
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    var i, p, time = t / 1000;

    for (i = 0; i < particles.length; i++) {
      p = particles[i];

      switch (mode) {
        case 'pollen':
          p.x += p.vx * dt + Math.sin(time * 1.2 + p.tw) * 0.4;
          p.y += p.vy * dt;
          if (p.y < -10) { p.y = H + 10; p.x = rand(0, W); }
          var a1 = 0.35 + 0.45 * Math.abs(Math.sin(time * p.tws + p.tw));
          ctx.globalAlpha = a1;
          ctx.fillStyle = p.c;
          ctx.shadowColor = p.c;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          break;

        case 'forest':
          if (p.fly) {
            p.x += p.vx * dt + Math.sin(time + p.tw) * 0.5;
            p.y += p.vy * dt + Math.cos(time * 0.8 + p.tw) * 0.4;
            if (p.x < -10) p.x = W + 10;
            if (p.x > W + 10) p.x = -10;
            if (p.y < -10) p.y = H + 10;
            if (p.y > H + 10) p.y = -10;
            var glow = Math.max(0, Math.sin(time * p.tws + p.tw));
            ctx.globalAlpha = 0.15 + glow * 0.75;
            ctx.fillStyle = '#d9ff8a';
            ctx.shadowColor = '#d9ff8a';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          } else {
            p.rot += p.rots * dt;
            p.x += p.vx * dt + Math.sin(time * 1.4 + p.sw) * 0.6;
            p.y += p.vy * dt;
            if (p.y > H + 12) { p.y = -12; p.x = rand(0, W); }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.globalAlpha = 0.75;
            ctx.fillStyle = p.c;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          break;

        case 'petals':
          p.rot += p.rots * dt;
          p.x += p.vx * dt + Math.sin(time * 1.2 + p.sw) * 0.7;
          p.y += p.vy * dt;
          if (p.y > H + 12) { p.y = -12; p.x = rand(0, W); }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          break;

        case 'cotton':
          p.x += p.vx * dt;
          p.y += p.vy * dt + Math.sin(time * 0.6 + p.x * 0.01) * 0.15;
          if (p.x > W + 40) { p.x = -40; p.y = rand(0, H); }
          ctx.globalAlpha = p.a;
          ctx.fillStyle = p.c;
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          break;

        case 'dust':
          p.x += p.vx * dt + Math.sin(time * 0.8 + p.tw) * 0.25;
          p.y += p.vy * dt;
          if (p.y < -6) { p.y = H + 6; p.x = rand(0, W); }
          ctx.globalAlpha = 0.12 + 0.3 * Math.abs(Math.sin(time * p.tws + p.tw));
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'finale':
          if (p.heart) {
            p.y += p.vy * dt;
            p.x += p.vx * dt + Math.sin(time * 1.1 + p.sw) * 0.5;
            if (p.y < -20) { p.y = H + 20; p.x = rand(0, W); }
            drawHeart(p.x, p.y, p.r, p.c, p.a);
            ctx.globalAlpha = 1;
          } else {
            var a2 = 0.2 + 0.7 * Math.abs(Math.sin(time * p.tws + p.tw));
            ctx.globalAlpha = a2;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
      }
    }
    ctx.globalAlpha = 1;

    // ---- explosões de corações (one-shot) ----
    for (i = bursts.length - 1; i >= 0; i--) {
      p = bursts[i];
      p.life -= dt;
      if (p.life <= 0) { bursts.splice(i, 1); continue; }
      p.vy += 60 * dt; // gravidade suave
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      var la = Math.min(1, p.life / 0.6);
      drawHeart(p.x, p.y, p.r, p.c, la);
    }
    ctx.globalAlpha = 1;

    if (!particles.length && !bursts.length) {
      cancelAnimationFrame(rafId);
      rafId = null;
      ctx.clearRect(0, 0, W, H);
    }
  }

  function ensureLoop() {
    if (rafId == null && (particles.length || bursts.length)) {
      lastT = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  function heartBurst(x, y, colors) {
    if (reduced) return;
    var cols = colors || ['#ff6b8a', '#ffd166', '#ff9eb5'];
    x = (x == null) ? W / 2 : x;
    y = (y == null) ? H / 2 : y;
    for (var i = 0; i < 18; i++) {
      var ang = rand(0, Math.PI * 2);
      var sp = rand(60, 220);
      bursts.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 60,
        r: rand(4, 9),
        c: pick(cols),
        life: rand(0.8, 1.5)
      });
    }
    ensureLoop();
  }

  // ---- Vibração (mobile) ----
  function buzz(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) {}
  }

  // ---- Túnel ----
  var tCanvas = document.getElementById('tunnel-canvas');
  var tCtx = tCanvas ? tCanvas.getContext('2d') : null;

  function resizeTunnel() {
    if (!tCanvas || !tCtx) return;
    tCanvas.width = W * dpr;
    tCanvas.height = H * dpr;
    tCanvas.style.width = W + 'px';
    tCanvas.style.height = H + 'px';
    tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hexToRgb(hex) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return m
      ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]
      : [255, 255, 255];
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function mix(c1, c2, t) {
    return 'rgb(' +
      Math.round(lerp(c1[0], c2[0], t)) + ',' +
      Math.round(lerp(c1[1], c2[1], t)) + ',' +
      Math.round(lerp(c1[2], c2[2], t)) + ')';
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  /**
   * tunnel(fromAccent, toAccent, onMid, onDone)
   * Fase 1: anéis fecham sobre o ecrã (mergulho). onMid → trocar de secção.
   * Fase 2: anéis abrem a revelar o novo tema.
   */
  function tunnel(fromAccent, toAccent, onMid, onDone) {
    if (!tCtx) {
      if (onMid) onMid();
      if (onDone) onDone();
      return;
    }
    resizeTunnel();
    tCanvas.classList.add('active');
    buzz(20);

    var cFrom = hexToRgb(fromAccent || '#222222');
    var cTo = hexToRgb(toAccent || '#222222');
    var dark = [8, 8, 12];
    var maxR = Math.hypot(W, H) / 2 + 40;
    var cx = W / 2, cy = H / 2;
    var D1 = reduced ? 250 : 750;   // mergulho
    var D2 = reduced ? 250 : 650;   // saída
    var start = null;
    var midFired = false;

    function drawRings(prog, opening) {
      tCtx.clearRect(0, 0, W, H);

      // cobertura de fundo: no mergulho cresce do centro; na saída encolhe
      var cover = opening ? (1 - prog) : prog;
      tCtx.fillStyle = mix(dark, opening ? cTo : cFrom, 0.15);
      tCtx.globalAlpha = 1;
      tCtx.beginPath();
      if (opening) {
        // anel exterior: tapa tudo excepto o círculo central que abre
        tCtx.rect(0, 0, W, H);
        tCtx.arc(cx, cy, (1 - cover) * maxR, 0, Math.PI * 2, true);
      } else {
        tCtx.arc(cx, cy, cover * maxR, 0, Math.PI * 2);
      }
      tCtx.fill();

      // anéis em movimento a sugerir profundidade
      var N = 9;
      var spin = prog * (opening ? -0.9 : 0.9);
      for (var i = 0; i < N; i++) {
        var ph = ((i / N) + prog * 1.6) % 1;
        var r = Math.pow(ph, 1.7) * maxR;
        var alpha = Math.sin(ph * Math.PI) * 0.5;
        if (alpha <= 0.01) continue;
        tCtx.globalAlpha = alpha * (opening ? (1 - prog) : Math.min(1, prog * 2));
        tCtx.strokeStyle = mix(cFrom, cTo, opening ? 1 : ph);
        tCtx.lineWidth = 2 + ph * 10;
        tCtx.beginPath();
        tCtx.arc(cx + Math.sin(spin * 6 + i) * 6, cy + Math.cos(spin * 5 + i) * 6, r, 0, Math.PI * 2);
        tCtx.stroke();
      }

      // brilho central
      var g = tCtx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.5);
      var core = mix(cTo, [255, 255, 255], 0.35);
      g.addColorStop(0, core);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      tCtx.globalAlpha = (opening ? (1 - prog) : prog) * 0.5;
      tCtx.fillStyle = g;
      tCtx.fillRect(0, 0, W, H);
      tCtx.globalAlpha = 1;
    }

    function frame(t) {
      if (start == null) start = t;
      var el = t - start;

      if (el < D1) {
        drawRings(easeInOut(el / D1), false);
        requestAnimationFrame(frame);
      } else if (!midFired) {
        midFired = true;
        drawRings(1, false);
        if (onMid) onMid();
        buzz([15, 40, 15]);
        start = null;
        requestAnimationFrame(function open(t2) {
          if (start == null) start = t2;
          var el2 = t2 - start;
          if (el2 < D2) {
            drawRings(easeInOut(el2 / D2), true);
            requestAnimationFrame(open);
          } else {
            tCtx.clearRect(0, 0, W, H);
            tCanvas.classList.remove('active');
            if (onDone) onDone();
          }
        });
      }
    }
    requestAnimationFrame(frame);
  }

  // ---- Boot ----
  function onResize() {
    resize();
    resizeTunnel();
    if (mode) {
      // repõe as partículas para as novas dimensões
      setTheme({ mode: mode, palette: palette });
    }
  }

  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else {
      ensureLoop();
    }
  });

  resize();
  resizeTunnel();

  return {
    setTheme: setTheme,
    heartBurst: heartBurst,
    tunnel: tunnel,
    buzz: buzz,
    isReduced: function () { return reduced; }
  };
})();
