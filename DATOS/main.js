// =========================================================
// EDITA AQUÍ: Cambia el texto de la propuesta en código Morse
// =========================================================
const PROPOSAL_TEXT = "¿QUIERES SER MI NOVIA?";

const MORSE_MAP = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.",
  G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..",
  M: "--", N: "-.", "Ñ": "--.--", O: "---", P: ".--.", Q: "--.-",
  R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--",
  X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  "¿": "..-.-", "?": "..--..", "!": "-.-.--", ",": "--..--", ".": ".-.-.-"
};

function normalizeChar(ch) {
  const upper = ch.toUpperCase();
  const accents = { "Á": "A", "É": "E", "Í": "I", "Ó": "O", "Ú": "U", "Ü": "U" };
  return accents[upper] || upper;
}

function toVisualMorse(code) {
  return code.replace(/\./g, "•").replace(/-/g, "—");
}

function initMorseProposal() {
  const morseDisplay = document.getElementById("morse-display");
  const copyMorseBtn = document.getElementById("copy-morse-btn");

  if (!morseDisplay) return;

  const words = PROPOSAL_TEXT.trim().split(/\s+/);
  const plainMorseWords = [];
  let letterIndex = 0;

  words.forEach((word) => {
    const wordEl = document.createElement("span");
    wordEl.className = "morse-word";
    const wordCodes = [];

    for (const rawChar of word) {
      const ch = normalizeChar(rawChar);
      const code = MORSE_MAP[ch];
      if (!code) continue;

      wordCodes.push(code);

      const letterEl = document.createElement("span");
      letterEl.className = "morse-letter";
      letterEl.style.setProperty("--i", String(letterIndex++));
      letterEl.textContent = toVisualMorse(code);
      wordEl.appendChild(letterEl);
    }

    plainMorseWords.push(wordCodes.join(" "));
    morseDisplay.appendChild(wordEl);
  });

  const fullPlainMorse = plainMorseWords.join("   /   ");

  if (copyMorseBtn) {
    copyMorseBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(fullPlainMorse);
        copyMorseBtn.textContent = "¡Copiado! ✨";
        setTimeout(() => {
          copyMorseBtn.textContent = "Copiar Morse";
        }, 1800);
      } catch {
        copyMorseBtn.textContent = "No se pudo copiar";
        setTimeout(() => {
          copyMorseBtn.textContent = "Copiar Morse";
        }, 1800);
      }
    });
  }
}

function initAudioControl() {
  const audio = document.getElementById("bg-music");
  const toggleBtn = document.getElementById("music-toggle");
  if (!audio || !toggleBtn) return;

  const updateButton = () => {
    const playing = !audio.paused && !audio.muted;
    toggleBtn.textContent = playing ? "🔊 Pausar" : "🔇 Música";
  };

  const tryPlay = () => {
    audio.muted = false;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(updateButton).catch(updateButton);
    } else {
      updateButton();
    }
  };

  // Si viene del botón de bienvenida (?music=1), intenta reproducir de forma segura
  const params = new URLSearchParams(window.location.search);
  if (params.get("music") === "1") {
    tryPlay();
  }

  toggleBtn.addEventListener("click", () => {
    if (audio.paused) {
      tryPlay();
    } else {
      audio.pause();
      updateButton();
    }
  });

  audio.addEventListener("play", updateButton);
  audio.addEventListener("pause", updateButton);
  updateButton();

  return { tryPlay };
}

function spawnSparkles(count = 42) {
  const container = document.getElementById("extra-sparkles");
  if (!container) return;

  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.className = "extra-sparkle";
    const size = 5 + Math.random() * 8;
    const left = Math.random() * 100;
    const dur = 2.2 + Math.random() * 2.2;
    const delay = Math.random() * 0.9;
    const drift = (Math.random() - 0.5) * 80;

    dot.style.left = `${left}%`;
    dot.style.setProperty("--size", `${size}px`);
    dot.style.setProperty("--dur", `${dur}s`);
    dot.style.setProperty("--drift", `${drift}px`);
    dot.style.animationDelay = `${delay}s`;

    container.appendChild(dot);
    setTimeout(() => dot.remove(), (dur + delay) * 1000 + 200);
  }
}

function initActions(audioCtrl) {
  const btnYes = document.getElementById("btn-yes");
  const btnThink = document.getElementById("btn-think");
  const actionsWrap = document.getElementById("proposal-actions");
  const acceptedMsg = document.getElementById("accepted-message");

  if (btnYes && acceptedMsg) {
    btnYes.addEventListener("click", () => {
      acceptedMsg.removeAttribute("hidden");
      if (btnThink) btnThink.style.display = "none";
      btnYes.textContent = "¡SÍ! 💛✨";
      spawnSparkles(55);
      if (audioCtrl && typeof audioCtrl.tryPlay === "function") {
        audioCtrl.tryPlay();
      }
    });
  }

  if (btnThink && actionsWrap) {
    const playfulTexts = [
      "¿Segura? Mira las flores 🥺",
      "Ándale, di que sí ✨",
      "Piénsalo otra vez 💛",
      "Ese botón no funciona 😉"
    ];
    let dodgeCount = 0;

    const dodge = () => {
      const text = playfulTexts[dodgeCount % playfulTexts.length];
      btnThink.textContent = text;
      dodgeCount++;

      const offsetX = (Math.random() - 0.5) * 110;
      const offsetY = (Math.random() - 0.5) * 26;
      btnThink.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    };

    btnThink.addEventListener("mouseenter", dodge);
    btnThink.addEventListener("click", (e) => {
      e.preventDefault();
      dodge();
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.remove("container");
  initMorseProposal();
  const audioCtrl = initAudioControl();
  initActions(audioCtrl);
});
