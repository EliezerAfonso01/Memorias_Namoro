# Site Suzana — Design Spec

## Overview

Single-page site com 5 temas (Mel, Floresta, Camomila, Algodão, Fotografia). A experiência é guiada pelo **Mimo** (guia visual), que conta histórias e convida a tirar "fotos" em cada tema. A foto revela-se com scroll e efeito de nitidez. Cada tema transita para o próximo com animação de túnel. No final, mensagem emocional de despedida.

**Stack:** HTML, CSS, JS vanilla — zero dependências.

---

## File Structure

```
Site/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── themes.js       ← dados dos 5 temas (cores, textos, imagens)
│   ├── scroll.js        ← lógica de scroll e revelação da foto
│   ├── mimo.js          ← diálogos, typewriter, posicionamento do Mimo
│   └── main.js          ← orquestração, câmara, transições
├── images/
│   ├── mel.jpeg
│   ├── floresta.jpeg
│   ├── camomila.jpeg
│   ├── algodao.jpeg     ← renomeado de "algodão.jpeg" (evitar acentos em paths)
│   └── fotografia.jpeg
```

---

## Theme Data (`themes.js`)

Ordem fixa: Mel → Floresta → Camomila → Algodão → Fotografia.

Cada entrada:

```js
{
  id: "mel",
  name: "Mel",
  image: "images/mel.jpeg",
  colors: {
    bg: "#...",        // fundo da secção
    text: "#...",      // cor do texto principal
    accent: "#...",    // detalhes, botões, balão do Mimo
    overlay: "#..."    // overlay da câmara
  },
  story: "História narrativa do Mimo (2-3 frases)...",
  spoiler: "Pista do que ela vai ver na foto...",
  photoQuestion: "Vamos tirar uma foto deste momento?",
  likedQuestion: "Gostaste da foto?",
  // só no último tema:
  finalMessage: "Apesar das dificuldades que podem existir num relacionamento..."
}
```

---

## Flow Per Theme

| Stage | Trigger | Behavior |
|---|---|---|
| 1. Diálogo | Chega à secção | Mimo aparece com balão, conta história + spoiler. Efeito typewriter. |
| 2. Convite | Fim do diálogo | Mimo pergunta "vamos tirar uma foto?". Botões: "Sim!" / "Não..." |
| 3. Recusa | Clica "Não..." | Mimo insiste com humor. Botão "Não" não bloqueia — em vez disso, troca o texto e adiciona mais uma fala até ela ceder (máx. 3 insistências, depois força avanço). |
| 4. Câmara | Clica "Sim!" | Mimo afasta-se. Fundo escurece, círculo de lente aparece. Efeito flash branco (0.3s). |
| 5. Revelação | Pós-flash | Foto visível com `opacity: 0, filter: blur(12px)`. Scroll relativo à secção mapeia para `opacity: 0→1, blur: 12px→0`. Totalmente revelada quando atinge ~80% do scroll dentro da secção. |
| 6. Pós-foto | Foto revelada | Mimo reaparece: "Gostaste?". Botões "Adorei!" / "Mais ou menos...". |
| 7a. Gostou | Clica "Adorei!" | Mimo feliz, sugere continuar. |
| 7b. Não gostou | Clica "Mais ou menos..." | Mimo triste, mas sugere próximo tema com entusiasmo renovado. |
| 8. Transição | Mimo anuncia próximo tema | Efeito túnel: círculo preto expande de 0→100vh via `clip-path: circle()`, revela o próximo tema dentro. Snap-scroll avança. |

---

## Technical Mechanics

### Layout
- `index.html`: wrapper com `scroll-snap-type: y proximity` (não mandatory — permite scroll livre dentro da secção para a revelação)
- Cada secção é `<section data-theme="X">` com `min-height: 100vh; scroll-snap-align: start`. A altura efetiva cresce dinamicamente até ~180vh: os primeiros 100vh para diálogo + câmara, os ~80vh seguintes para a área de scroll da revelação da foto
- Dentro de cada secção: div do Mimo, div de diálogo, div da foto (inicialmente `display: none`), overlay da câmara, `.reveal-area` (container com ~80vh que hospeda a foto a revelar)

### Mimo (Guia Visual)
- Elemento `.mimo` com emoji grande + balão de fala CSS (pseudo-element `::after`)
- Posicionamento via classes CSS (`top-left`, `center`, `bottom-right`) consoante a etapa
- O emoji do Mimo muda por tema (🐝 para Mel, 🌿 para Floresta, 🌼 para Camomila, ☁️ para Algodão, 📷 para Fotografia)
- Texto animado com typewriter effect: intervalo de ~40ms por caractere. Clicar no balão completa o texto instantaneamente (skippable).

### Câmara
- Overlay `.camera-overlay`: `position: fixed; inset: 0; background: #000; z-index: 100`
- Círculo recortado no centro via `clip-path: circle(30% at 50% 45%)` com `box-shadow` dentro para simular lente
- Flash: toggle rápido de `.flash` class que põe `background: #fff` por 300ms e remove
- Após flash: overlay dissolve (`opacity: 0`, `transition: 0.5s`) e o div da foto fica visível

### Revelação da Foto
- Após o flash, a secção atual expande automaticamente (scroll suave para o início da `.reveal-area`, ~80vh abaixo)
- Foto dentro de `.reveal-area` com `height: 60vh`, centrada, `object-fit: cover`
- A foto começa com `opacity: 0; filter: blur(12px)` e vai-se revelando conforme o utilizador faz scroll dentro da secção
- Cálculo do progresso: `progress = (window.scrollY - revealAreaTop) / revealAreaHeight`, mapeado para `opacity` (0→1) e `blur` (12px→0) via `requestAnimationFrame`
- Quando `progress >= 0.8`, foto está totalmente nítida e dispara a etapa 6 (pós-foto)

### Transição Túnel
- Elemento `.tunnel`: `position: fixed; inset: 0` com `clip-path: circle(0% at center)`, `z-index: 200`
- Animação: expande de 0% para 150% em 0.8s com `transition: clip-path 0.8s ease-in-out`
- Enquanto o túnel cobre o ecrã (50%+ da animação), o script avança `window.scrollTo()` para a próxima secção — o utilizador não vê o salto porque está tapado
- Após o scroll chegar à próxima secção, o túnel recolhe (150% → 0%) em 0.4s, revelando o novo tema já no lugar
- O túnel NÃO faz o scroll sozinho — apenas mascara a transição; o scroll é feito programaticamente com `behavior: "instant"`

### Diálogos e Progressão
- Cada etapa do fluxo é um estado representado por uma classe CSS na secção atual
- `main.js` gere a máquina de estados por tema
- O utilizador NUNCA pode ficar preso — o botão "Não" é sempre uma piada, nunca um bloqueio
- Estado global: `currentTheme` (0-4), `currentStage` (0-7)

---

## Theme Order & Color Palettes

As cores exatas serão definidas ao inspecionar visualmente cada imagem durante a implementação. Paletas aproximadas esperadas:

| # | Tema    | Tom         | Emoji Mimo |
|---|---------|-------------|------------|
| 1 | Mel     | Âmbar/dourado | 🐝         |
| 2 | Floresta | Verde escuro | 🌿         |
| 3 | Camomila | Amarelo suave/branco | 🌼         |
| 4 | Algodão | Branco/bege | ☁️         |
| 5 | Fotografia | Sépia/preto | 📷         |

---

## Edge Cases & Constraints

- Mobile-first: tudo funciona em ecrãs ≥320px de largura, com layout vertical
- Sem dependências externas (fonts podem ser system fonts ou Google Fonts carregadas via `<link>`)
- As imagens são locais — não há fallback se faltarem (site não faz sentido sem elas)
- Performance: scroll com `requestAnimationFrame`, sem `scroll` event com throttle desnecessário
- Browser target: Chrome, Firefox, Safari (últimas 2 versões)
- O ficheiro `algodão.jpeg` deve ser renomeado para `algodao.jpeg` para evitar acentos em paths
- Typewriter é skippable via clique; diálogos nunca bloqueiam permanentemente
