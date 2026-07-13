# Site Suzana Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Single-page scroll-driven site with 5 themed sections, Mimo guide character, camera effect, photo reveal, and tunnel transitions.

**Architecture:** Vanilla HTML/CSS/JS with scroll-snap layout. JS modules share state via `window.Suzana` namespace. Each section is a `<section>` driven by a state machine in `main.js`. Photo reveal maps scroll position to opacity/blur. Tunnel transition uses CSS `clip-path` animation.

**Tech Stack:** HTML5, CSS3 (scroll-snap, clip-path, animations), vanilla JS (no dependencies)

## Global Constraints

- Mobile-first, works on screens ≥320px width
- Zero external dependencies (fonts via `<link>` from Google Fonts OK)
- Browser target: Chrome, Firefox, Safari (last 2 versions)
- File `algodão.jpeg` must be renamed to `algodao.jpeg` before anything else
- Typewriter is skippable via click; no dead ends in dialogue flow
- All JS communicates via `window.Suzana` namespace object

---

## File Responsibility Map

| File | Responsibility |
|---|---|
| `index.html` | DOM structure: wrapper, 5 sections, camera overlay, tunnel overlay, final screen. Static markup only. |
| `css/style.css` | All visual styling: layout, scroll-snap, section backgrounds/colors, Mimo positioning, camera overlay, tunnel animation, photo container, button styles, typewriter cursor, responsive breakpoints. |
| `js/themes.js` | Pure data. Exports `window.Suzana.THEMES` array with 5 theme objects (id, name, image, colors, story, spoiler, photoQuestion, likedQuestion, finalMessage). |
| `js/scroll.js` | Scroll utilities. Exports `window.Suzana.Scroll.getCurrentSectionIndex()`, `window.Suzana.Scroll.getSectionProgress(sectionEl)`, `window.Suzana.Scroll.onSectionChange(callback)`. Listens to scroll events, calculates which section is in view and progress within it. |
| `js/mimo.js` | Mimo dialogue system. Exports `window.Suzana.Mimo.show(themeId, messages, position)`, `window.Suzana.Mimo.hide()`, `window.Suzana.Mimo.showButtons(labels, onChoice)`, `window.Suzana.Mimo.clear()`. Handles typewriter animation, emoji switching, speech bubble positioning. |
| `js/main.js` | Orchestration. Imports all modules. Manages state machine per section (stages 0-7). Controls camera overlay (show, flash, dissolve). Controls tunnel transition. Coordinates Mimo dialogues with section flow. Handles final message screen. |

---

### Task 1: Setup and project skeleton

**Files:**
- Rename: `images/algodão.jpeg` → `images/algodao.jpeg`
- Create: `css/style.css` (empty)
- Create: `js/themes.js` (empty)
- Create: `js/scroll.js` (empty)
- Create: `js/mimo.js` (empty)
- Create: `js/main.js` (empty)
- Create: `index.html` (skeleton)

- [ ] **Step 1: Rename image file to remove accent**

```powershell
Rename-Item -LiteralPath "images/algodão.jpeg" -NewName "algodao.jpeg"
```
Expected: file `images/algodao.jpeg` exists.

- [ ] **Step 2: Create empty JS and CSS files**

```powershell
New-Item -ItemType File -Path "css/style.css" -Force
New-Item -ItemType File -Path "js/themes.js" -Force
New-Item -ItemType File -Path "js/scroll.js" -Force
New-Item -ItemType File -Path "js/mimo.js" -Force
New-Item -ItemType File -Path "js/main.js" -Force
```
Expected: all 5 files exist (0 bytes OK).

- [ ] **Step 3: Create index.html skeleton**

Write the full HTML skeleton with all structural elements. No inline styles — all classes reference style.css.

```html
<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Para a Suzana</title>
  <link rel="stylesheet" href="css/style.css">
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500&display=swap" rel="stylesheet">
</head>
<body>
  <div class="wrapper" id="wrapper">
    <!-- Sections injected by JS or hardcoded? We hardcode structure, JS populates content -->
    <section class="theme-section" data-theme="mel" id="section-mel">
      <div class="section-bg"></div>
      <div class="section-content">
        <div class="mimo-container" id="mimo-mel">
          <span class="mimo-emoji">🐝</span>
          <div class="mimo-bubble"></div>
          <div class="mimo-buttons"></div>
        </div>
        <div class="reveal-area" id="reveal-mel">
          <div class="reveal-photo-wrapper">
            <img class="reveal-photo" id="photo-mel" src="" alt="" />
          </div>
        </div>
      </div>
    </section>

    <section class="theme-section" data-theme="floresta" id="section-floresta">
      <div class="section-bg"></div>
      <div class="section-content">
        <div class="mimo-container" id="mimo-floresta">
          <span class="mimo-emoji">🌿</span>
          <div class="mimo-bubble"></div>
          <div class="mimo-buttons"></div>
        </div>
        <div class="reveal-area" id="reveal-floresta">
          <div class="reveal-photo-wrapper">
            <img class="reveal-photo" id="photo-floresta" src="" alt="" />
          </div>
        </div>
      </div>
    </section>

    <section class="theme-section" data-theme="camomila" id="section-camomila">
      <div class="section-bg"></div>
      <div class="section-content">
        <div class="mimo-container" id="mimo-camomila">
          <span class="mimo-emoji">🌼</span>
          <div class="mimo-bubble"></div>
          <div class="mimo-buttons"></div>
        </div>
        <div class="reveal-area" id="reveal-camomila">
          <div class="reveal-photo-wrapper">
            <img class="reveal-photo" id="photo-camomila" src="" alt="" />
          </div>
        </div>
      </div>
    </section>

    <section class="theme-section" data-theme="algodao" id="section-algodao">
      <div class="section-bg"></div>
      <div class="section-content">
        <div class="mimo-container" id="mimo-algodao">
          <span class="mimo-emoji">☁️</span>
          <div class="mimo-bubble"></div>
          <div class="mimo-buttons"></div>
        </div>
        <div class="reveal-area" id="reveal-algodao">
          <div class="reveal-photo-wrapper">
            <img class="reveal-photo" id="photo-algodao" src="" alt="" />
          </div>
        </div>
      </div>
    </section>

    <section class="theme-section" data-theme="fotografia" id="section-fotografia">
      <div class="section-bg"></div>
      <div class="section-content">
        <div class="mimo-container" id="mimo-fotografia">
          <span class="mimo-emoji">📷</span>
          <div class="mimo-bubble"></div>
          <div class="mimo-buttons"></div>
        </div>
        <div class="reveal-area" id="reveal-fotografia">
          <div class="reveal-photo-wrapper">
            <img class="reveal-photo" id="photo-fotografia" src="" alt="" />
          </div>
        </div>
      </div>
    </section>

    <!-- Final message screen (after last theme) -->
    <section class="final-section" id="final-section">
      <div class="final-bg"></div>
      <div class="final-content">
        <h1 class="final-title"></h1>
        <p class="final-message"></p>
        <span class="final-heart">💛</span>
      </div>
    </section>
  </div>

  <!-- Camera overlay (hidden by default) -->
  <div class="camera-overlay" id="camera-overlay">
    <div class="camera-lens"></div>
    <div class="camera-flash"></div>
  </div>

  <!-- Tunnel overlay (hidden by default) -->
  <div class="tunnel-overlay" id="tunnel-overlay"></div>

  <script src="js/themes.js"></script>
  <script src="js/scroll.js"></script>
  <script src="js/mimo.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
```

Expected: `index.html` created, opens in browser showing empty sections. No JS errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: scaffold project structure with HTML skeleton"
```

---

### Task 2: Theme data (`themes.js`)

**Files:**
- Create: `js/themes.js`

**Interfaces:**
- Produces: `window.Suzana = window.Suzana || {}; window.Suzana.THEMES = [...]`

- [ ] **Step 1: Write themes.js with full theme data**

```js
window.Suzana = window.Suzana || {};

window.Suzana.THEMES = [
  {
    id: "mel",
    name: "Mel",
    image: "images/mel.jpeg",
    emoji: "🐝",
    colors: {
      bg: "linear-gradient(135deg, #f5d020 0%, #f5a623 40%, #d4850e 100%)",
      text: "#4a2800",
      accent: "#d4850e",
      bubble: "#fff8e1",
      bubbleText: "#4a2800"
    },
    story: "Suzana, o mel é doce como os momentos que passamos juntos. As abelhas trabalham incansavelmente, assim como nós trabalhamos pelo nosso amor. Queres ver como este momento ficou guardado?",
    spoiler: "Preparei uma imagem tão doce quanto o mel que estamos a sentir...",
    photoQuestion: "Vamos tirar uma foto deste momento doce?",
    likedQuestion: "Gostaste da foto, Suzana?"
  },
  {
    id: "floresta",
    name: "Floresta",
    image: "images/floresta.jpeg",
    emoji: "🌿",
    colors: {
      bg: "linear-gradient(135deg, #134e2a 0%, #1a6b3a 40%, #0d331a 100%)",
      text: "#e8f5e9",
      accent: "#4caf50",
      bubble: "#e8f5e9",
      bubbleText: "#0d331a"
    },
    story: "A floresta é profunda e misteriosa, como os sentimentos que crescem dentro de nós. Cada árvore é uma memória, cada folha uma promessa. Vamos capturar este refúgio verde?",
    spoiler: "Esta imagem esconde tanta vida quanto o nosso amor...",
    photoQuestion: "Vamos tirar uma foto desta floresta encantada?",
    likedQuestion: "Gostaste desta paisagem, Suzana?"
  },
  {
    id: "camomila",
    name: "Camomila",
    image: "images/camomila.jpeg",
    emoji: "🌼",
    colors: {
      bg: "linear-gradient(135deg, #fff9c4 0%, #fff176 40%, #f9f3d0 100%)",
      text: "#5d4037",
      accent: "#f9a825",
      bubble: "#fffde7",
      bubbleText: "#5d4037"
    },
    story: "A camomila acalma a alma, assim como o teu abraço acalma o meu coração. Nos dias difíceis, és o meu chá quente de camomila. Deixa-me mostrar-te algo especial...",
    spoiler: "Preparei algo tão suave e bonito como as pétalas de camomila...",
    photoQuestion: "Vamos tirar uma foto desta calma?",
    likedQuestion: "Gostaste desta serenidade, Suzana?"
  },
  {
    id: "algodao",
    name: "Algodão",
    image: "images/algodao.jpeg",
    emoji: "☁️",
    colors: {
      bg: "linear-gradient(135deg, #fafafa 0%, #e8e8e8 40%, #d0d0d0 100%)",
      text: "#424242",
      accent: "#9e9e9e",
      bubble: "#ffffff",
      bubbleText: "#424242"
    },
    story: "O algodão é macio e puro, como o teu toque e a tua essência. Envolve-nos com conforto e ternura. Queres ver o que o algodão nos reserva hoje?",
    spoiler: "Esta imagem é tão suave quanto as nuvens do céu...",
    photoQuestion: "Vamos tirar uma foto deste momento fofo?",
    likedQuestion: "Gostaste desta suavidade, Suzana?"
  },
  {
    id: "fotografia",
    name: "Fotografia",
    image: "images/fotografia.jpeg",
    emoji: "📷",
    colors: {
      bg: "linear-gradient(135deg, #3e2723 0%, #4e342e 40%, #21120f 100%)",
      text: "#efebe9",
      accent: "#8d6e63",
      bubble: "#efebe9",
      bubbleText: "#21120f"
    },
    story: "E chegamos à fotografia — porque tudo isto é sobre guardar memórias. Cada clique é um instante que nunca mais volta, mas que fica para sempre. Esta é a última foto da nossa viagem juntos...",
    spoiler: "A última imagem guarda o sentimento mais importante de todos...",
    photoQuestion: "Vamos tirar a nossa última foto juntos?",
    likedQuestion: "Gostaste desta viagem, Suzana?",
    finalMessage: "Suzana, apesar das dificuldades que podem existir num relacionamento — tal como os temas que passámos, uns doces, outros profundos, uns calmos, outros suaves — este é o sentimento que o teu parceiro sente por ti. Um amor que é doce como mel, forte como a floresta, sereno como a camomila, puro como o algodão, e eterno como uma fotografia. Desejo que sejamos muito felizes juntos."
  }
];
```

- [ ] **Step 2: Verify in browser console**

Open `index.html` in browser, open console, type `window.Suzana.THEMES`. Expected: array of 5 theme objects prints.

- [ ] **Step 3: Commit**

```bash
git add js/themes.js
git commit -m "feat: add theme data with stories, colors, and messages"
```

---

### Task 3: Base CSS layout (`style.css`)

**Files:**
- Create: `css/style.css`

**Interfaces:**
- Consumes: classes defined in `index.html` (`.wrapper`, `.theme-section`, `.mimo-container`, `.reveal-area`, `.camera-overlay`, `.tunnel-overlay`, `.final-section`)
- Produces: visual layout, scroll-snap behavior, responsive design

- [ ] **Step 1: Write the full CSS file**

```css
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: 'Inter', sans-serif;
  overflow-x: hidden;
  background: #000;
  color: #fff;
}

.wrapper {
  scroll-snap-type: y proximity;
  overflow-y: scroll;
  height: 100vh;
  position: relative;
}

/* Section base */
.theme-section {
  min-height: 100vh;
  scroll-snap-align: start;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.section-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.section-content {
  position: relative;
  z-index: 1;
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1.5rem;
}

/* Mimo container */
.mimo-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: 100%;
  max-width: 360px;
  transition: all 0.6s ease;
  margin-top: 10vh;
}

.mimo-container.top-left {
  align-self: flex-start;
  align-items: flex-start;
  margin-top: 5vh;
}

.mimo-container.center {
  align-self: center;
  align-items: center;
  margin-top: 20vh;
}

.mimo-container.bottom-right {
  align-self: flex-end;
  align-items: flex-end;
  margin-top: 5vh;
}

.mimo-container.distant {
  transform: scale(0.6);
  opacity: 0.5;
  margin-top: 5vh;
}

.mimo-emoji {
  font-size: 4rem;
  transition: transform 0.3s ease;
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
}

.mimo-bubble {
  background: rgba(255,255,255,0.95);
  color: #333;
  padding: 1.25rem 1.5rem;
  border-radius: 1.5rem;
  font-size: 1.05rem;
  line-height: 1.6;
  position: relative;
  max-width: 100%;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  cursor: pointer;
  min-height: 3rem;
  transition: opacity 0.3s ease;
}

.mimo-bubble::after {
  content: '';
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  border-left: 10px solid transparent;
  border-right: 10px solid transparent;
  border-bottom: 10px solid rgba(255,255,255,0.95);
}

.mimo-bubble.typing::after {
  content: '▊';
  animation: blink 0.8s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

/* Buttons in bubble area */
.mimo-buttons {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 0.5rem;
}

.mimo-btn {
  padding: 0.75rem 1.75rem;
  border: none;
  border-radius: 2rem;
  font-family: 'Inter', sans-serif;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.mimo-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.3);
}

.mimo-btn:active {
  transform: translateY(0);
}

.mimo-btn.yes {
  background: #4caf50;
  color: #fff;
}

.mimo-btn.no {
  background: #ff7043;
  color: #fff;
  animation: wiggle 0.3s ease-in-out;
}

@keyframes wiggle {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

/* Reveal area */
.reveal-area {
  width: 100%;
  min-height: 80vh;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 2rem 0;
}

.reveal-area.active {
  display: flex;
}

.reveal-photo-wrapper {
  width: 90%;
  max-width: 400px;
  height: 60vh;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  position: relative;
}

.reveal-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: filter 0.1s linear, opacity 0.1s linear;
  opacity: 0;
  filter: blur(12px);
}

.reveal-photo.revealed {
  opacity: 1;
  filter: blur(0);
}

/* Camera overlay */
.camera-overlay {
  position: fixed;
  inset: 0;
  background: #000;
  z-index: 100;
  display: none;
  justify-content: center;
  align-items: center;
  transition: opacity 0.5s ease;
}

.camera-overlay.active {
  display: flex;
}

.camera-lens {
  width: 70vmin;
  height: 70vmin;
  border-radius: 50%;
  background:
    radial-gradient(circle at center,
      transparent 30%,
      rgba(0,0,0,0.2) 35%,
      rgba(0,0,0,0.4) 50%,
      rgba(0,0,0,0.6) 70%,
      rgba(0,0,0,0.9) 100%
    ),
    conic-gradient(
      from 0deg,
      rgba(255,255,255,0.1),
      rgba(0,0,0,0.05),
      rgba(255,255,255,0.1),
      rgba(0,0,0,0.05),
      rgba(255,255,255,0.1)
    );
  box-shadow:
    inset 0 0 30px rgba(255,255,255,0.1),
    0 0 0 4px rgba(255,255,255,0.15),
    0 0 0 8px rgba(255,255,255,0.05);
  display: flex;
  justify-content: center;
  align-items: center;
}

.camera-lens::after {
  content: '';
  width: 30%;
  height: 30%;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, rgba(255,255,255,0.4), rgba(0,0,0,0.8));
  box-shadow: 0 0 15px rgba(255,255,255,0.3);
}

.camera-overlay.flash .camera-flash {
  position: absolute;
  inset: 0;
  background: #fff;
  animation: flashPop 0.3s ease-out forwards;
}

@keyframes flashPop {
  0% { opacity: 0; }
  30% { opacity: 1; }
  100% { opacity: 0; }
}

.camera-overlay.dissolve {
  opacity: 0;
  pointer-events: none;
}

/* Tunnel overlay */
.tunnel-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: #000;
  clip-path: circle(0% at 50% 50%);
  pointer-events: none;
  transition: clip-path 0.8s ease-in-out;
}

.tunnel-overlay.expand {
  clip-path: circle(150% at 50% 50%);
}

.tunnel-overlay.contract {
  clip-path: circle(0% at 50% 50%);
  transition: clip-path 0.4s ease-in-out;
}

/* Final section */
.final-section {
  min-height: 100vh;
  scroll-snap-align: start;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.final-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%);
  z-index: 0;
}

.final-content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 2rem;
  max-width: 500px;
  animation: fadeInUp 1s ease;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

.final-title {
  font-family: 'Playfair Display', serif;
  font-size: 2rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 1.5rem;
}

.final-message {
  font-family: 'Inter', sans-serif;
  font-size: 1.15rem;
  line-height: 1.8;
  color: rgba(255,255,255,0.9);
  margin-bottom: 2rem;
}

.final-heart {
  font-size: 3rem;
  display: block;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

/* Section-specific backgrounds (applied via JS) */

/* Responsive */
@media (min-width: 768px) {
  .mimo-container {
    max-width: 480px;
  }
  .mimo-emoji {
    font-size: 5rem;
  }
  .mimo-bubble {
    font-size: 1.15rem;
    padding: 1.5rem 2rem;
  }
  .reveal-photo-wrapper {
    max-width: 500px;
    height: 65vh;
  }
  .final-title {
    font-size: 2.5rem;
  }
  .final-message {
    font-size: 1.25rem;
  }
}

/* Utility */
.hidden {
  display: none !important;
}
```

- [ ] **Step 2: Open index.html in browser**

Expected: Sections visible with proper layout. No content yet but structure in place. Scroll-snap working between sections.

- [ ] **Step 3: Commit**

```bash
git add css/style.css
git commit -m "feat: add base CSS with layout, scroll-snap, camera overlay, tunnel"
```

---

### Task 4: Scroll utilities (`scroll.js`)

**Files:**
- Create: `js/scroll.js`

**Interfaces:**
- Consumes: DOM sections (`[data-theme]`, `.final-section`), window scroll position
- Produces: `window.Suzana.Scroll.getCurrentSectionIndex()`, `window.Suzana.Scroll.getSectionProgress(sectionEl)`, `window.Suzana.Scroll.scrollToSection(index)`, `window.Suzana.Scroll.onSectionChange(cb)`

- [ ] **Step 1: Write scroll.js**

```js
window.Suzana = window.Suzana || {};

window.Suzana.Scroll = (function() {
  var wrapper = document.getElementById('wrapper');
  var sections = document.querySelectorAll('.theme-section, .final-section');
  var sectionChangeCallbacks = [];
  var currentIndex = 0;

  function getCurrentSectionIndex() {
    var scrollY = wrapper.scrollTop;
    var viewMid = scrollY + wrapper.clientHeight / 2;

    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      var top = s.offsetTop;
      var bottom = top + s.offsetHeight;
      if (viewMid >= top && viewMid < bottom) {
        return i;
      }
    }
    return currentIndex;
  }

  function getSectionProgress(sectionEl) {
    var scrollY = wrapper.scrollTop;
    var sectionTop = sectionEl.offsetTop;
    var sectionHeight = sectionEl.offsetHeight;
    var viewHeight = wrapper.clientHeight;

    var revealStart = sectionTop + viewHeight * 0.3;
    var revealEnd = sectionTop + sectionHeight - viewHeight * 0.3;

    if (scrollY <= revealStart) return 0;
    if (scrollY >= revealEnd) return 1;

    return (scrollY - revealStart) / (revealEnd - revealStart);
  }

  function scrollToSection(index) {
    if (index >= 0 && index < sections.length) {
      wrapper.scrollTo({
        top: sections[index].offsetTop,
        behavior: 'smooth'
      });
    }
  }

  function onSectionChange(cb) {
    sectionChangeCallbacks.push(cb);
  }

  wrapper.addEventListener('scroll', function() {
    var newIndex = getCurrentSectionIndex();
    if (newIndex !== currentIndex) {
      currentIndex = newIndex;
      for (var i = 0; i < sectionChangeCallbacks.length; i++) {
        sectionChangeCallbacks[i](currentIndex);
      }
    }
  });

  return {
    getCurrentSectionIndex: getCurrentSectionIndex,
    getSectionProgress: getSectionProgress,
    scrollToSection: scrollToSection,
    onSectionChange: onSectionChange,
    getSections: function() { return sections; },
    getWrapper: function() { return wrapper; }
  };
})();
```

- [ ] **Step 2: Verify scroll tracking in browser console**

Open `index.html`, scroll to section 2, run: `window.Suzana.Scroll.getCurrentSectionIndex()`. Expected: returns `1`.
Also run: `window.Suzana.Scroll.getSectionProgress(document.getElementById('section-floresta'))`. Expected: float 0-1.

- [ ] **Step 3: Commit**

```bash
git add js/scroll.js
git commit -m "feat: add scroll utilities with section detection and progress"
```

---

### Task 5: Mimo dialogue system (`mimo.js`)

**Files:**
- Create: `js/mimo.js`

**Interfaces:**
- Consumes: `window.Suzana.THEMES`, DOM containers (`.mimo-bubble`, `.mimo-buttons` within theme sections)
- Produces: `window.Suzana.Mimo.show(themeId, messages, position, buttonCallback)`, `window.Suzana.Mimo.hide(themeId)`, `window.Suzana.Mimo.positionMimo(themeId, position)`

Design note: `messages` is an array of strings. They play sequentially via typewriter. After last message, buttons appear with callback. `position` is one of: `'center'`, `'top-left'`, `'distant'`.

- [ ] **Step 1: Write mimo.js**

```js
window.Suzana = window.Suzana || {};

window.Suzana.Mimo = (function() {
  var TYPING_SPEED = 40; // ms per char
  var activeTyping = null;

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
        activeTyping = null;
        if (onComplete) onComplete();
      }
    }, TYPING_SPEED);

    var typingObj = { interval: interval, bubble: bubbleEl, fullText: text, onComplete: onComplete };
    activeTyping = typingObj;

    // Click to skip
    bubbleEl.onclick = function() {
      if (activeTyping === typingObj) {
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
    if (theme) {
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
    function playNext() {
      if (msgIndex < messages.length) {
        typewrite(messages[msgIndex], els.bubble, function() {
          msgIndex++;
          playNext();
        });
      } else {
        // All messages done — show buttons if callback provided
        if (buttonCallback) {
          buttonCallback(els.buttons);
        }
      }
    }
    playNext();
  }

  function hide(themeId) {
    var els = getElements(themeId);
    if (!els) return;
    if (activeTyping) {
      clearInterval(activeTyping.interval);
      activeTyping = null;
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
```

- [ ] **Step 2: Quick smoke test in browser console**

Open `index.html`, run:
```js
window.Suzana.Mimo.show('mel', ['Olá, Suzana!', 'Eu sou o Mimo, o teu guia.'], 'center', function(btnContainer) {
  var b = document.createElement('button');
  b.textContent = 'Sim!';
  b.className = 'mimo-btn yes';
  btnContainer.appendChild(b);
});
```
Expected: Mimo bubble appears in mel section with typewriter text, then button appears.

- [ ] **Step 3: Commit**

```bash
git add js/mimo.js
git commit -m "feat: add Mimo dialogue system with typewriter and positioning"
```

---

### Task 6: Main orchestration — state machine and section initialization (`main.js` part 1)

**Files:**
- Create: `js/main.js`

**Interfaces:**
- Consumes: `window.Suzana.THEMES`, `window.Suzana.Scroll`, `window.Suzana.Mimo`
- Produces: full working flow for each section

- [ ] **Step 1: Write main.js — state machine, section init, photo setup**

```js
window.Suzana = window.Suzana || {};

(function() {
  var STATE = {
    currentTheme: 0,        // 0-4 (index into THEMES)
    currentStage: 0,        // 0: inicio, 1: convite, 2: recusa, 3: camara, 4: revelacao, 5: pos-foto, 6: transicao, 7: fim
    noCount: 0,             // how many times she said "no" in this theme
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

  // ---- Photo reveal via scroll ----
  function setupPhotoReveal(themeId) {
    var section = document.getElementById('section-' + themeId);
    if (!section) return;

    var photo = section.querySelector('.reveal-photo');
    var revealArea = section.querySelector('.reveal-area');
    if (!photo || !revealArea) return;

    // Make reveal area visible
    revealArea.classList.add('active');

    function onScroll() {
      var progress = S.getSectionProgress(section);
      if (STATE.currentStage === 4) { // Only during revelation stage
        var opacity = Math.min(progress * 2, 1); // Faster reveal, 50% scroll = full
        var blur = 12 * (1 - Math.min(progress * 2, 1));
        photo.style.opacity = opacity;
        photo.style.filter = 'blur(' + blur + 'px)';

        if (progress >= 0.5 && !photo.classList.contains('revealed')) {
          photo.classList.add('revealed');
          onPhotoFullyRevealed(themeId);
        }
      }
    }

    S.getWrapper().addEventListener('scroll', onScroll);
    // Store cleanup reference for later
    photo._revealHandler = onScroll;
  }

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

  // Make functions available externally
  window.Suzana.onPhotoFullyRevealed = onPhotoFullyRevealed;
  window.Suzana.onPostPhotoResponse = onPostPhotoResponse;
  window.Suzana.setupPhotoReveal = setupPhotoReveal;
  window.Suzana.initAllSections = initAllSections;
  window.Suzana.STATE = STATE;
})();
```

- [ ] **Step 2: Verify initialization works**

In browser console, run: `window.Suzana.initAllSections()`. Expected: All sections get colored backgrounds, photos get src attributes set, final message is populated.

- [ ] **Step 3: Commit**

```bash
git add js/main.js
git commit -m "feat: add main orchestration skeleton with section init and photo reveal"
```

---

### Task 7: Start dialogue flow on section entry (`main.js` part 2)

**Files:**
- Modify: `js/main.js` (append to the IIFE)

**Interfaces:**
- Consumes: `S.onSectionChange()`, `STATE`, `T`, `M`
- Produces: triggers Mimo dialogue when user scrolls to a new section

- [ ] **Step 1: Append section-entry handler to main.js**

Replace the entire `main.js` by reading it first and appending. Add after the `setupPhotoReveal` function but before the `window.Suzana` exports at the bottom. The cleanest approach: insert the new code before the `// Make functions available externally` block.

Add this block right before the exports:

```js
  // ---- Section entry: start dialogue ----
  S.onSectionChange(function(newIndex) {
    // Ignore final section index (5)
    if (newIndex >= T.length) return;

    // Only trigger on first visit
    if (STATE.themeVisited[newIndex]) return;
    STATE.themeVisited[newIndex] = true;
    STATE.currentTheme = newIndex;
    STATE.currentStage = 0;
    STATE.noCount = 0;

    var themeId = getThemeId(newIndex);
    var theme = T[newIndex];

    M.show(themeId, [theme.story, theme.spoiler], 'center', function(btnContainer) {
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

    var noMessages = [
      ['Ah, Suzana... eu disse que não podias recusar!', 'O dono do passeio foi muito claro sobre isso.'],
      ['A sério? Outra vez não?', 'Vá lá, só uma fotografia! Prometo que é bonita.'],
      ['Ok, ok... mas olha, não tenho escolha. O patrão é exigente!', 'Vamos tirar a foto? Por favorzinho? 🥺']
    ];

    var idx = Math.min(STATE.noCount - 1, noMessages.length - 1);
    var isForced = STATE.noCount >= noMessages.length;

    if (isForced) {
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
        noBtn.textContent = idx < 2 ? 'Não...' : 'Ai, ok...';
        noBtn.className = 'mimo-btn no';
        noBtn.onclick = function() { onPhotoRefused(themeId); };

        btnContainer.appendChild(yesBtn);
        btnContainer.appendChild(noBtn);
      });
    }
  }
```

Also add these to the exports at the bottom:
```js
  window.Suzana.onPhotoAccepted = onPhotoAccepted;
  window.Suzana.onPhotoRefused = onPhotoRefused;
```

- [ ] **Step 2: Test full flow for first section in browser**

Open `index.html`. Scroll to top. Expected: Mimo appears in Mel section, typewrites story and spoiler, shows Yes/No buttons. Click "Não" → Mimo insists. Click "Sim!" → Mimo moves to distant position (camera not wired yet, no crash).

- [ ] **Step 3: Commit**

```bash
git add js/main.js
git commit -m "feat: wire section-entry dialogue with accept/refuse flow"
```

---

### Task 8: Camera effect (`main.js` part 3)

**Files:**
- Modify: `js/main.js` (append camera functions)

**Interfaces:**
- Consumes: `#camera-overlay` DOM element
- Produces: camera appears with lens, flash fires, dissolves to reveal photo

- [ ] **Step 1: Append camera functions to main.js**

Insert before the exports block:

```js
  // ---- Camera overlay ----
  var cameraOverlay = document.getElementById('camera-overlay');

  function showCamera(themeId) {
    if (!cameraOverlay) return;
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
          STATE.currentStage = 4;
          setupPhotoReveal(themeId);
        }, 500);
      }, 300);
    }, 800);
  }
```

Add to exports:
```js
  window.Suzana.showCamera = showCamera;
```

- [ ] **Step 2: Test camera effect**

Open `index.html`, click "Sim!" in Mel section. Expected: Screen goes black, camera lens appears (circle with gradient), flash fires (white then fades), overlay dissolves, photo area becomes visible.

- [ ] **Step 3: Commit**

```bash
git add js/main.js
git commit -m "feat: add camera overlay with lens and flash effect"
```

---

### Task 9: Tunnel transition (`main.js` part 4)

**Files:**
- Modify: `js/main.js` (append tunnel functions)

**Interfaces:**
- Consumes: `#tunnel-overlay` DOM element, `S.scrollToSection()`
- Produces: circle expand/contract animation, section advance

- [ ] **Step 1: Append tunnel functions to main.js**

Insert before the exports block:

```js
  // ---- Tunnel transition ----
  var tunnelOverlay = document.getElementById('tunnel-overlay');

  function startTunnel(fromThemeId) {
    if (!tunnelOverlay) return;
    tunnelOverlay.classList.add('expand');

    // After tunnel covers screen, advance to next section
    setTimeout(function() {
      STATE.currentTheme++;
      STATE.currentStage = 0;
      STATE.noCount = 0;

      // Scroll to next section while hidden
      S.scrollToSection(STATE.currentTheme);

      // Contract tunnel to reveal new section
      setTimeout(function() {
        tunnelOverlay.classList.remove('expand');
        tunnelOverlay.classList.add('contract');
        setTimeout(function() {
          tunnelOverlay.classList.remove('contract');
        }, 400);
      }, 300);
    }, 400); // Half of 0.8s = tunnel covers screen
  }
```

Add to exports:
```js
  window.Suzana.startTunnel = startTunnel;
```

- [ ] **Step 2: Test tunnel transition**

Complete the full flow of Mel section (accept photo, scroll to reveal, click "Adorei!", click "Vamos!"). Expected: black circle expands from center, page advances to Floresta section, circle contracts to reveal new section.

- [ ] **Step 3: Commit**

```bash
git add js/main.js
git commit -m "feat: add tunnel transition with clip-path animation"
```

---

### Task 10: Final message and theme section re-entry fix

**Files:**
- Modify: `js/main.js` (append final message, fix section re-entry)

**Interfaces:**
- Consumes: `.final-section`, `S.scrollToSection()`
- Produces: final screen appears after last tunnel

- [ ] **Step 1: Append final message function and bootstrap code**

Insert before the exports block (`// Make functions available externally`):

```js
  // ---- Final message ----
  function showFinalMessage() {
    startTunnelToFinal();
  }

  function startTunnelToFinal() {
    if (!tunnelOverlay) return;
    tunnelOverlay.classList.add('expand');

    setTimeout(function() {
      S.scrollToSection(T.length); // Final section is index 5

      setTimeout(function() {
        tunnelOverlay.classList.remove('expand');
        tunnelOverlay.classList.add('contract');
        setTimeout(function() {
          tunnelOverlay.classList.remove('contract');
        }, 400);
      }, 300);
    }, 400);
  }
```

Add these to the exports block:
```js
  window.Suzana.showFinalMessage = showFinalMessage;
```

Now insert this bootstrap code as the very last lines inside the IIFE (just before `})();`):

```js
  // ---- Bootstrap: initialize and start first section ----
  initAllSections();

  var initialIdx = S.getCurrentSectionIndex();
  if (initialIdx < T.length) {
    STATE.themeVisited[initialIdx] = true;
    STATE.currentTheme = initialIdx;
    STATE.currentStage = 0;
    STATE.noCount = 0;

    var themeId = getThemeId(initialIdx);
    var theme = T[initialIdx];

    M.show(themeId, [theme.story, theme.spoiler], 'center', function(btnContainer) {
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
```

Note: `onPhotoAccepted` and `onPhotoRefused` are function declarations from Task 7 — they are hoisted within the IIFE scope, so the bootstrap at the bottom can reference them.

- [ ] **Step 2: Full integration test**

Open `index.html`. Walk through entire flow:
1. Mel: Mimo welcomes → photo → reveal → post-photo → tunnel → Floresta
2. Floresta: Mimo story → photo → reveal → post-photo → tunnel → Camomila
3. Camomila: same flow → Algodão
4. Algodão: same flow → Fotografia
5. Fotografia: same flow → "Estou pronta..." → tunnel → final screen with message and heart

Expected: No JS errors. All transitions smooth. Final message displays correctly.

- [ ] **Step 3: Commit**

```bash
git add js/main.js
git commit -m "feat: add final message screen and auto-start first section"
```

---

### Task 11: Final polish and edge cases

**Files:**
- Modify: `css/style.css`
- Modify: `js/main.js`

- [ ] **Step 1: Add scroll lock during camera and tunnel**

Append inside the IIFE in `main.js`, after `initAllSections()` but before the bootstrap code at the bottom:

```js
  // Scroll lock utility
  var scrollLocked = false;
  function lockScroll() {
    if (!scrollLocked) {
      S.getWrapper().style.overflowY = 'hidden';
      scrollLocked = true;
    }
  }
  function unlockScroll() {
    if (scrollLocked) {
      S.getWrapper().style.overflowY = 'visible';
      scrollLocked = false;
    }
  }
```

Update `showCamera` to lock scroll:
```js
  function showCamera(themeId) {
    lockScroll(); // <-- add this
    if (!cameraOverlay) return;
    cameraOverlay.classList.add('active');
    // ... rest unchanged
  }
```

Update camera dissolve callback to unlock:
```js
  cameraOverlay.classList.remove('active');
  unlockScroll(); // <-- add this
  STATE.currentStage = 4;
  setupPhotoReveal(themeId);
```

Update `startTunnel` to lock:
```js
  function startTunnel(fromThemeId) {
    lockScroll(); // <-- add this
    // ... rest unchanged
  }
```

Update tunnel contract completion to unlock:
```js
  setTimeout(function() {
    tunnelOverlay.classList.remove('contract');
    unlockScroll(); // <-- add this
  }, 400);
```

- [ ] **Step 2: Add no-scroll body class when camera is active**

Append to `css/style.css`:

```css
body.camera-active {
  overflow: hidden;
}
.wrapper.scroll-locked {
  overflow-y: hidden;
}
```

- [ ] **Step 3: Run full flow again to verify no regressions**

Open `index.html`, walk through all 5 themes. Check that scrolling is locked during camera and tunnel, unlocked after. Check final screen is reachable.

Check on narrow viewport (320px via devtools). Ensure no horizontal overflow, text fits, buttons are tappable.

- [ ] **Step 4: Commit**

```bash
git add css/style.css js/main.js
git commit -m "fix: add scroll lock during camera and tunnel transitions"
```

---

### Task 12: Final verification and cleanup

**Files:**
- No new files

- [ ] **Step 1: Verify all image references**

Open `index.html` in browser. Open DevTools Network tab. Reload. Expected: all 5 images load (200 OK). No 404s.

- [ ] **Step 2: Verify no console errors**

Walk through full flow. Expected: zero console errors throughout.

- [ ] **Step 3: Verify mobile layout**

DevTools responsive mode, 375x667 (iPhone). Walk through flow. Expected: all text readable, buttons reachable with thumb, no horizontal scroll, camera lens fits viewport.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: final verification, all images load, mobile layout OK"
```
