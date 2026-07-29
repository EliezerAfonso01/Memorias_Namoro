window.Suzana = window.Suzana || {};

/* ============================================================
   CONFIGURAÇÃO DE MÉDIA — edita aqui!
   - musicVideo: caminho do vídeo local da música (opcional — se
     definido, é usado em vez do YouTube).
   - youtubeId: (fallback) ID ou link do YouTube se não houver
     vídeo local.
   - proposalVideo: caminho do teu vídeo do pedido.
   ============================================================ */
window.Suzana.MEDIA = {
  musicVideo: "videos/Ed Sheeran - First Times [TRADUÇÃO-LEGENDADO].mp4",
  youtubeId: "https://youtu.be/H_GGDxdKVzU?si=L3TSNHXfY40XB5Oq",
  proposalVideo: "videos/pedido.webm"
};

/* Fundos: coloca imagens nestes caminhos (opcional — se faltarem,
   o site usa os gradientes automaticamente). Podem ser fotos vossas
   ou texturas do tema. */

window.Suzana.THEMES = [
  {
    id: "mel",
    name: "Mel",
    image: "images/mel.jpeg",
    bgImage: "images/bg-mel.jpg",
    emoji: "🐝",
    colors: {
      bg: "linear-gradient(135deg, #f8dc4b 0%, #f5a623 35%, #c97a08 70%, #8a4d00 100%)",
      overlay: "linear-gradient(160deg, rgba(248,220,75,0.55) 0%, rgba(197,122,8,0.62) 60%, rgba(74,40,0,0.78) 100%)",
      glow: "rgba(255, 236, 150, 0.45)",
      text: "#4a2800",
      accent: "#f5a623",
      bubble: "#fff8e1",
      bubbleText: "#4a2800",
      meta: "#e79a15"
    },
    fx: {
      mode: "pollen",
      enter: "bee",
      palette: ["#ffe9a3", "#ffd35c", "#fff3c9"]
    },
    storyParts: [
      "Se a nossa história tivesse um sabor, seria o mel. Mesmo nos dias difíceis, existe sempre algo que cura e torna o caminho mais leve.",
      "O mel não apaga as feridas, mas ajuda a sarar. Assim também é o nosso amor: uma doçura que nos ajuda a continuar de mãos dadas.",
      "Porque contigo a vida ganhou mais cor, mais leveza e mais motivos para sorrir."
    ],
    photoQuestion: "Vamos tirar uma foto deste momento doce?",
    likedQuestion: "Gostaste da foto, Suzana?"
  },
  {
    id: "floresta",
    name: "Floresta",
    image: "images/floresta.jpeg",
    bgImage: "images/bg-floresta.jpg",
    emoji: "🌿",
    colors: {
      bg: "linear-gradient(150deg, #17663a 0%, #134e2a 40%, #0a2e16 75%, #051a0c 100%)",
      overlay: "linear-gradient(160deg, rgba(23,102,58,0.5) 0%, rgba(10,46,22,0.66) 60%, rgba(5,26,12,0.82) 100%)",
      glow: "rgba(130, 220, 130, 0.28)",
      text: "#e8f5e9",
      accent: "#4caf50",
      bubble: "#e8f5e9",
      bubbleText: "#0d331a",
      meta: "#134e2a"
    },
    fx: {
      mode: "forest",
      enter: "leaf",
      palette: ["#7bc47f", "#a8d5a0", "#4e8f52"]
    },
    storyParts: [
      "Uma floresta cresce com tempo, chuva e sol. O nosso amor também criou raízes através de tudo o que vivemos.",
      "Hoje existe um lugar onde podemos respirar, sem medo de perder, sem precisar provar nada. Apenas confiar.",
      "Duas pessoas inteiras, crescendo lado a lado, escolhendo caminhar juntas todos os dias."
    ],
    photoQuestion: "Vamos guardar uma foto desta floresta que somos nós?",
    likedQuestion: "Gostaste desta paisagem, Suzana?"
  },
  {
    id: "camomila",
    name: "Camomila",
    image: "images/camomila.jpeg",
    bgImage: "images/bg-camomila.jpg",
    emoji: "🌼",
    colors: {
      bg: "linear-gradient(140deg, #fffbd6 0%, #fff176 40%, #ffe9a8 70%, #f7dd8a 100%)",
      overlay: "linear-gradient(160deg, rgba(255,251,214,0.62) 0%, rgba(255,241,118,0.5) 55%, rgba(214,180,90,0.6) 100%)",
      glow: "rgba(255, 255, 255, 0.55)",
      text: "#5d4037",
      accent: "#f9a825",
      bubble: "#fffde7",
      bubbleText: "#5d4037",
      meta: "#f7e27a"
    },
    fx: {
      mode: "petals",
      enter: "bloom",
      palette: ["#ffffff", "#fff8e0", "#ffe082"]
    },
    storyParts: [
      "Às vezes a vida ensina-nos a viver sempre em alerta, à espera de que algo possa correr mal.",
      "Mas o amor também pode ser descanso. Saber que existe alguém ao nosso lado torna os pesos mais leves.",
      "A camomila representa essa paz: um lugar seguro onde o coração pode finalmente respirar."
    ],
    photoQuestion: "Vamos tirar uma foto desta calma?",
    likedQuestion: "Gostaste desta serenidade, Suzana?"
  },
  {
    id: "algodao",
    name: "Algodão",
    image: "images/algodao.jpeg",
    bgImage: "images/bg-algodao.jpg",
    emoji: "☁️",
    colors: {
      bg: "linear-gradient(150deg, #ffffff 0%, #eef1f6 35%, #dfe4ec 70%, #c9d1dd 100%)",
      overlay: "linear-gradient(160deg, rgba(255,255,255,0.66) 0%, rgba(238,241,246,0.55) 55%, rgba(160,172,190,0.6) 100%)",
      glow: "rgba(255, 255, 255, 0.8)",
      text: "#424242",
      accent: "#9aa7b8",
      bubble: "#ffffff",
      bubbleText: "#424242",
      meta: "#e6eaf1"
    },
    fx: {
      mode: "cotton",
      enter: "cloud",
      palette: ["#ffffff", "#f2f5f9", "#e4e9f0"]
    },
    storyParts: [
      "Todos procuramos um lugar onde possamos ser vistos e aceites exatamente como somos.",
      "Com o tempo, as armaduras foram ficando para trás, porque já não precisavam proteger aquilo que podia simplesmente ser amado.",
      "O algodão representa esse conforto: leve, puro e especial de uma forma impossível de medir."
    ],
    photoQuestion: "Vamos tirar uma foto deste momento fofo?",
    likedQuestion: "Gostaste desta suavidade, Suzana?"
  },
  {
    id: "fotografia",
    name: "Fotografia",
    image: "images/fotografia.jpeg",
    bgImage: "images/bg-fotografia.jpg",
    emoji: "📷",
    colors: {
      bg: "linear-gradient(150deg, #4e342e 0%, #3e2723 40%, #241511 75%, #120a08 100%)",
      overlay: "linear-gradient(160deg, rgba(78,52,46,0.55) 0%, rgba(36,21,17,0.7) 60%, rgba(18,10,8,0.85) 100%)",
      glow: "rgba(255, 190, 120, 0.22)",
      text: "#efebe9",
      accent: "#c9a227",
      bubble: "#efebe9",
      bubbleText: "#21120f",
      meta: "#3e2723"
    },
    fx: {
      mode: "dust",
      enter: "snap",
      palette: ["#ffe0b2", "#d7b98c", "#fff3e0"]
    },
    storyParts: [
      "E chegamos à fotografia: o lugar onde guardamos aquilo que o tempo nunca consegue levar.",
      "Cada momento vivido tornou-se uma memória, e cada memória conta um pedaço da nossa história."
    ],
    photoQuestion: "Vamos tirar a nossa última foto desta viagem?",
    likedQuestion: "Gostaste desta viagem, Suzana?"
  }
];

/* ---- Mensagem final (revelada parágrafo a parágrafo) ---- */
window.Suzana.FINAL = {
  title: "Para Sempre, Suzana",
  paragraphs: [
    "Meu amor, Suzana,",
    "Já passaram mais de dois anos desde que começámos esta história. E o nosso amor é feito de muito mais do que momentos bonitos: é feito das conversas, dos desafios, do que aprendemos um com o outro e de todas as pequenas memórias que construímos juntos.",
    "Contigo descobri que o amor pode ser doce como o mel, mesmo nos dias difíceis. Forte como a floresta, onde criámos raízes e crescemos sem medo. Calmo como a camomila, para um coração que já não vive em alerta. E puro como o algodão, porque ao teu lado posso ser eu mesmo, sem esconder partes de mim.",
    "A fotografia representa o que mais quero guardar: não só o que já vivemos, mas quem somos hoje e tudo o que ainda vamos construir.",
    "Eu amo-te muito, meu Docinho. ❤️",
    "Quero continuar a viver novos começos contigo: novos capítulos, novas memórias, novos desafios e novas conquistas — sempre com a minha pessoa favorita.",
    "Obrigado por seres quem és, por fazeres parte da minha vida e por seres o meu amor.",
    "Que esta seja apenas mais uma página da nossa história, porque eu ainda quero escrever muitas outras contigo, minha futura esposa. ❤️"
  ]
};

/* ---- Textos das secções extra ---- */
window.Suzana.MUSIC = {
  kicker: "Esta música diz aquilo que às vezes não sei dizer…",
  question: "Antes de terminarmos… gostaria de fazer-te um pedido.",
  continueBtn: "Podes ❤️",
  missingId: "⚠️ Falta configurar a música: cola o ID do vídeo do YouTube em js/themes.js (MEDIA.youtubeId)."
};

window.Suzana.PROPOSAL = {
  ask: "Queres casar comigo? 💍",
  yesBtn: "SIM! 💍",
  noBtn: "não…",
  teases: [
    "Hmm… esse botão está avariado. Só funciona o outro! 😅",
    "O Mimo diz que essa resposta não está no guião! 🐝 Tenta outra vez…",
    "Pronto, o universo decidiu por ti. Só resta uma resposta 😌💛"
  ],
  yesTitle: "Ela disse SIM! 💍",
  yesMessage: "Obrigado por escreveres esta história comigo, meu Docinho. Que venham todos os capítulos que ainda faltam. ❤️",
  missingVideo: "⚠️ Falta o vídeo do pedido: adiciona o ficheiro em videos/pedido.webm (ou muda o caminho em js/themes.js)."
};

// Partículas do bloco final (final + música + pedido)
window.Suzana.FINAL_FX = {
  mode: "finale",
  palette: ["#ffd970", "#ff9eb5", "#a9c8ff"]
};

/* ============================================================
   INTRO — Ecrã noturno antes de começar a viagem
   ============================================================ */
window.Suzana.INTRO = {
  firstLine: "Algumas histórias não se contam...",
  secondLine: "vivem-se.",
  paragraphs: [
    "Meu Docinho...",
    "",
    "As estrelas têm uma forma curiosa de contar histórias.",
    "Mesmo quando a noite parece silenciosa, cada uma continua a brilhar, lembrando-nos de que algumas luzes nunca deixam de existir.",
    "",
    "A nossa história também é assim.",
    "",
    "Ela não é feita apenas de grandes momentos, mas de todos aqueles pequenos instantes que, juntos, iluminaram o caminho até aqui.",
    "",
    "Esta noite queria convidar-te a olhar para essas luzes comigo.",
    "",
    "Cada passo guarda uma lembrança.",
    "Cada lembrança esconde um sentimento.",
    "E no fim desta viagem existe apenas uma verdade que sempre esteve presente.",
    "",
    "Vamos?"
  ],
  buttonText: "Começar a nossa viagem ✨",
  typewriterSpeed: 40,
  paragraphPause: 550
};
