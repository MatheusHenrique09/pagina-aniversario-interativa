/**
 * script.js — comportamento da página de aniversário.
 *
 * Depende de: conteudo.js e aplicar-conteudo.js (carregados antes) e da biblioteca
 * canvas-confetti (opcional; sem ela só o confete deixa de aparecer).
 * Os textos/dados editáveis vêm de window.__t("caminho", padrão) — veja docs/ARQUITETURA.md.
 *
 * Mapa (busque pelo nome da função):
 *   Utilidades ........ buzz, showNotice
 *   Áudio ............. getAudioContext, tone, noiseBurst, playSound, startMusic, troca de faixa
 *   Partículas ........ createParticles, celebrate
 *   Cadeado ........... renderLock, pressLockKey, checkLock
 *   Presente .......... openGift
 *   Carta ............. toggleLetter, startTypewriter, followTyping, finishTyping
 *   Mensagem secreta .. buildSecretMessage, revealAt, revealAllChars
 *   Contador .......... updateTogether
 *   Bolo .............. requestMicrophone, detectBreath, stopMicrophone, extinguishCandle
 *   Tela final ........ openFinale, revealFinaleText, startFinaleHearts
 *   Balões ............ celebrateBalloons e o clique em cada balão
 *   Varais (desktop) .. setas, arrastar com o mouse
 */
(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const giftScreen = $("giftScreen");
  const giftBoxWrapper = $("giftBoxWrapper");
  const giftBox = $("giftBox");
  const stage = $("stage");
  const envelope = $("envelope");
  const letter = $("letter");
  const letterContent = $("letterContent");
  const signature = $("signature");
  const trackButton = $("trackButton");
  const finaleHearts = $("finaleHearts");
  const hint = $("hint");
  const particles = $("particles");
  const secretBox = $("secretBox");
  const secretText = $("secretText");
  const flame = $("flame");
  const blowButton = $("blowButton");
  const micButton = $("micButton");
  const wish = $("wish");
  const music = $("music");
  const musicButton = $("musicButton");
  const disc = $("disc");
  const musicLabel = $("musicLabel");
  const notice = $("notice");
  const celebrateButton = $("celebrateButton");
  const closeButton = $("closeButton");
  const cinematicOverlay = $("cinematicOverlay");
  const returnButton = $("returnButton");

  let isOpen = false;
  let candleOut = false;
  let typingStarted = false;
  let typingTimer = null;
  let audioCtx = null;
  let lastSound = 0;
  let noticeTimer = null;
  let microphoneStream = null;
  let microphoneContext = null;
  let breathAnimation = null;
  let breathStart = 0;
  let lastLoud = 0;
  let microphoneStarting = false;

  const originalLetterText = letterContent.textContent;

  /* Lógica da Abertura da Caixa de Presente 3D */
  stage.inert = true;
  musicButton.inert = true;
  trackButton.inert = true;

  function openGift() {
    if (giftBox.classList.contains("open")) return;

    giftBox.classList.add("open");
    stage.inert = false;
    musicButton.inert = false;
    trackButton.inert = false;

    playSound("gift");
    buzz(25);
    celebrate();
    startMusic(); // dentro do toque do usuário, para o iOS permitir o áudio

    setTimeout(() => giftScreen.classList.add("hidden"), 900);
  }

  giftBoxWrapper.addEventListener("click", openGift);
  giftBoxWrapper.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openGift();
    }
  });

  function buzz(pattern) {
    try { navigator.vibrate?.(pattern); } catch (_) {}
  }

  function showNotice(message) {
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.hidden = true, 6000);
  }

  function getAudioContext() {
    if (!audioCtx) {
      const AudioClass = window.AudioContext || window.webkitAudioContext;
      if (AudioClass) {
        try { audioCtx = new AudioClass(); }
        catch (_) { return null; }
      }
    }

    if (audioCtx?.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    return audioCtx;
  }

  /* ---------- Efeitos sonoros (Web Audio, sem arquivos) ---------- */
  let noiseBuffer = null;

  function getNoise(ctx) {
    if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  // Ruído filtrado: papel, vento, estalinhos
  function noiseBurst(ctx, { start = 0, dur = 0.2, from = 2000, to = from, q = 1, gain = 0.08, attack = 0.01, type = "bandpass" }) {
    const t = ctx.currentTime + start;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    source.buffer = getNoise(ctx);
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    source.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);
    source.start(t);
    source.stop(t + dur + 0.05);
  }

  // Nota simples com envelope suave
  function tone(ctx, { freq, start = 0, dur = 0.3, type = "sine", gain = 0.05, to = null }) {
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function playSound(type) {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (type) {
      case "gift": // fita sendo puxada + brilhos subindo
        noiseBurst(ctx, { dur: 0.45, from: 4200, to: 1500, q: 0.7, gain: 0.07 });
        [784, 987.8, 1174.7, 1568, 1975.5].forEach((freq, i) => {
          tone(ctx, { freq, start: 0.25 + i * 0.07, dur: 0.55, gain: 0.035 });
          tone(ctx, { freq: freq * 2, start: 0.25 + i * 0.07, dur: 0.3, gain: 0.012 });
        });
        break;

      case "paper": // papel sendo desdobrado
        noiseBurst(ctx, { dur: 0.35, from: 3500, to: 1800, q: 0.8, gain: 0.09 });
        noiseBurst(ctx, { start: 0.13, dur: 0.25, from: 5200, to: 2600, q: 1.2, gain: 0.06 });
        break;

      case "flip": // foto virando
        noiseBurst(ctx, { dur: 0.18, from: 2600, to: 900, q: 0.9, gain: 0.08 });
        tone(ctx, { freq: 220, dur: 0.08, type: "triangle", gain: 0.03, to: 120 });
        break;

      case "sparkle": { // mensagem secreta sendo revelada
        const notes = [880, 1046.5, 1318.5, 1568, 1760];
        const freq = notes[Math.floor(Math.random() * notes.length)];
        tone(ctx, { freq, dur: 0.35, gain: 0.03 });
        tone(ctx, { freq: freq * 2, dur: 0.2, gain: 0.012 });
        break;
      }

      case "type": // teclinha da escrita
        noiseBurst(ctx, {
          dur: 0.035,
          from: 2200 + Math.random() * 1400,
          q: 1.5,
          gain: 0.03,
          attack: 0.002
        });
        break;

      case "stamp": // selo de cera carimbando
        tone(ctx, { freq: 150, dur: 0.2, gain: 0.12, to: 55 });
        noiseBurst(ctx, { dur: 0.1, from: 600, to: 250, q: 0.6, gain: 0.1, attack: 0.003 });
        break;

      case "pop": // balão estourando
        tone(ctx, { freq: 700, dur: 0.12, type: "triangle", gain: 0.08, to: 140 });
        noiseBurst(ctx, { dur: 0.08, from: 3000, to: 1200, q: 0.7, gain: 0.1, attack: 0.002 });
        break;

      case "wrong": // senha errada
        tone(ctx, { freq: 220, dur: 0.22, type: "triangle", gain: 0.07, to: 150 });
        break;

      case "whoosh": // sopro na vela
        noiseBurst(ctx, { dur: 0.55, from: 1800, to: 300, q: 0.6, gain: 0.16, attack: 0.03 });
        break;

      case "chime": // acorde suave da tela final
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          tone(ctx, { freq, start: i * 0.1, dur: 1.6, gain: 0.03 });
        });
        break;

      case "magic":
      default:
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          tone(ctx, { freq, start: i * 0.08, dur: 0.4, gain: 0.05 });
        });
    }
  }

  function createParticles() {
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 20; i++) {
      const particle = document.createElement("span");
      const size = 3 + Math.random() * 5;

      particle.className = "particle";
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.setProperty("--speed", `${7 + Math.random() * 10}s`);
      particle.style.animationDelay = `${Math.random() * -16}s`;

      fragment.appendChild(particle);
    }

    const petalColors = ["#f4a6b8", "#e98aa3", "#ffd0dc", "#d86a86"];
    for (let i = 0; i < 12; i++) {
      const petal = document.createElement("span");
      const near = i % 4 === 0; // pétalas grandes e desfocadas dão profundidade
      const size = near ? 20 + Math.random() * 8 : 9 + Math.random() * 8;

      petal.className = near ? "petal near" : "petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 1.3}px`;
      petal.style.background = petalColors[i % petalColors.length];
      petal.style.setProperty("--dur", `${12 + Math.random() * 10}s`);
      petal.style.setProperty("--sx", `${20 + Math.random() * 40}px`);
      petal.style.animationDelay = `${Math.random() * -20}s`;
      fragment.appendChild(petal);
    }

    particles.appendChild(fragment);
  }

  async function startMusic() {
    if (!music.paused) return;

    try {
      await music.play();
      disc.classList.add("playing");
      musicLabel.textContent = "❚❚ Pausar música";
      musicButton.setAttribute("aria-label", "Pausar música");
      musicButton.setAttribute("aria-pressed", "true");
    } catch (_) {
      if (music.error) return;
      showNotice("Toque no botão de música para iniciar a reprodução.");
    }
  }

  // O texto inteiro já está na folha (parte pendente transparente),
  // então a folha tem o tamanho final desde o início e nada "cresce" na digitação.
  const typedPart = document.createElement("span");
  const pendingPart = document.createElement("span");
  typedPart.className = "typed";
  pendingPart.className = "pending";
  pendingPart.setAttribute("aria-hidden", "true");
  pendingPart.textContent = originalLetterText;
  letterContent.textContent = "";
  letterContent.append(typedPart, pendingPart);

  function setTypedLength(length) {
    typedPart.textContent = originalLetterText.slice(0, length);
    pendingPart.textContent = originalLetterText.slice(length);
  }

  function followTyping() {
    const margin = 56;
    const letterRect = letter.getBoundingClientRect();
    const typedRect = typedPart.getBoundingClientRect();
    const overflow = typedRect.bottom - (letterRect.bottom - margin);
    if (overflow > 0) letter.scrollTop += overflow;
  }

  function startTypewriter() {
    if (typingStarted) return;

    typingStarted = true;
    letterContent.classList.add("typing");

    let index = 0;
    const speed = 52; // ms por letra (quanto maior, mais lento)

    function writeNextCharacter() {
      if (index >= originalLetterText.length) {
        letterContent.classList.remove("typing");
        signature.classList.add("show");
        return;
      }

      index++;
      setTypedLength(index);
      followTyping();

      // pequenas pausas em pontuação e quebras de linha, como uma escrita natural
      const char = originalLetterText.charAt(index - 1);
      if (char.trim()) playSound("type");
      let pause = 0;
      if (".!?".includes(char)) pause = 350;
      else if (",;:".includes(char)) pause = 150;
      else if (char === "\n") pause = 220;

      typingTimer = setTimeout(writeNextCharacter, speed + pause);
    }

    writeNextCharacter();
  }

  function finishTyping() {
    clearTimeout(typingTimer);
    setTypedLength(originalLetterText.length);
    letterContent.classList.remove("typing");
    signature.classList.add("show");
  }

  letterContent.addEventListener("click", () => {
    if (letterContent.classList.contains("typing")) finishTyping();
  });

  function toggleLetter(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !isOpen;
    if (next === isOpen) return;

    isOpen = next;
    playSound("paper");
    buzz(15);

    envelope.classList.toggle("open", isOpen);
    letter.classList.toggle("visible", isOpen);
    stage.classList.toggle("open-mode", isOpen);

    letter.setAttribute("aria-hidden", String(!isOpen));
    letter.inert = !isOpen;

    envelope.setAttribute("aria-expanded", String(isOpen));
    envelope.setAttribute(
      "aria-label",
      isOpen ? "Fechar a carta de aniversário" : "Abrir a carta de aniversário"
    );

    hint.textContent = isOpen
      ? window.__t("carta.dicaAberta", "Leia com carinho e revele a mensagem secreta. ❤️")
      : window.__t("envelope.dica", "Uma cartinha feita especialmente para você, [nome]. ❤️");

    if (isOpen) {
      letter.scrollTop = 0;
      // espera o layout assentar e leva a folha para o topo da tela
      setTimeout(() => {
        if (isOpen) letter.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 750);
      // começa a escrever só depois que a folha já está no lugar
      setTimeout(() => { if (isOpen) startTypewriter(); }, 1300);
    } else {
      envelope.focus({ preventScroll: true });
      envelope.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function buildSecretMessage() {
    const message = window.__t("segredo.texto", "Você é a minha escolha diária, o meu porto seguro e o maior presente que a vida me deu. Te amo infinitamente, [nome]! ❤️✨");

    const fragment = document.createDocumentFragment();

    for (const character of message) {
      const span = document.createElement("span");
      span.className = "secret-char";
      span.textContent = character;
      fragment.appendChild(span);
    }

    secretText.appendChild(fragment);
  }

  function createFlame(x, y) {
    const cursor = document.createElement("span");
    cursor.className = "flame-cursor";
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    secretBox.appendChild(cursor);
    setTimeout(() => cursor.remove(), 180);
  }

  function revealAt(clientX, clientY) {
    const rect = secretBox.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    secretBox.style.setProperty("--mx", `${x}px`);
    secretBox.style.setProperty("--my", `${y}px`);
    createFlame(x, y);

    let changed = false;

    secretText.querySelectorAll(".secret-char:not(.lit)").forEach(character => {
      const r = character.getBoundingClientRect();
      const cx = r.left - rect.left + r.width / 2;
      const cy = r.top - rect.top + r.height / 2;

      if (Math.hypot(cx - x, cy - y) < 55) {
        character.classList.add("lit");
        changed = true;
      }
    });

    if (changed && performance.now() - lastSound > 120) {
      lastSound = performance.now();
      playSound("sparkle");
      buzz(6);
    }
  }

  let pressing = false;

  secretBox.addEventListener("pointermove", event => {
    if (event.pointerType !== "touch" || pressing) {
      revealAt(event.clientX, event.clientY);
    }
  });

  secretBox.addEventListener("pointerdown", event => {
    pressing = true;
    revealAt(event.clientX, event.clientY);
  });

  ["pointerup", "pointercancel", "pointerleave"].forEach(type =>
    secretBox.addEventListener(type, () => {
      pressing = false;
      secretBox.style.setProperty("--mx", "-200px");
      secretBox.style.setProperty("--my", "-200px");
    })
  );

  // Toque: eventos de toque são mais confiáveis em navegadores embutidos (WebView)
  const touchReveal = event => {
    event.preventDefault();
    for (const touch of event.touches) revealAt(touch.clientX, touch.clientY);
  };
  secretBox.addEventListener("touchstart", touchReveal, { passive: false });
  secretBox.addEventListener("touchmove", touchReveal, { passive: false });
  ["touchend", "touchcancel"].forEach(type =>
    secretBox.addEventListener(type, () => {
      pressing = false;
      secretBox.style.setProperty("--mx", "-200px");
      secretBox.style.setProperty("--my", "-200px");
    })
  );

  // Plano B: se ela não descobrir o gesto, aparece um botão discreto para revelar tudo
  const revealAllButton = $("revealAll");

  function revealAllChars() {
    const chars = [...secretText.querySelectorAll(".secret-char:not(.lit)")];
    chars.forEach((character, i) => setTimeout(() => character.classList.add("lit"), i * 22));
    revealAllButton.hidden = true;
    playSound("sparkle");
    buzz(10);
  }

  revealAllButton.addEventListener("click", revealAllChars);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      setTimeout(() => {
        if (secretText.querySelector(".secret-char:not(.lit)")) revealAllButton.hidden = false;
      }, 9000);
    }, { threshold: 0.6 });
    observer.observe(secretBox);
  }

  let confettiFire = null;

  function celebrate() {
    if (typeof window.confetti !== "function") {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const end = Date.now() + 2200;
    const colors = ["#e1bf80", "#c47b89", "#f9f2e7", "#ff5c8a"];
    let last = 0;

    // Sem web worker: funciona em visualizações restritas (sandbox)
    if (!confettiFire) {
      confettiFire = typeof window.confetti.create === "function"
        ? window.confetti.create(null, { resize: true, useWorker: false })
        : window.confetti;
    }

    (function frame(time = 0) {
      if (time - last > 70) {
        last = time;
        confettiFire({ particleCount: 4, angle: 60, spread: 70, origin: { x: 0, y: .7 }, colors });
        confettiFire({ particleCount: 4, angle: 120, spread: 70, origin: { x: 1, y: .7 }, colors });
      }

      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  function stopMicrophone() {
    if (breathAnimation !== null) {
      cancelAnimationFrame(breathAnimation);
      breathAnimation = null;
    }

    if (microphoneStream) {
      microphoneStream.getTracks().forEach(track => track.stop());
      microphoneStream = null;
    }

    if (microphoneContext) {
      const contextToClose = microphoneContext;
      microphoneContext = null;
      if (contextToClose.state !== "closed") {
        contextToClose.close().catch(() => {});
      }
    }

    breathStart = 0;
    flame.style.removeProperty("--fs");
    music.volume = 1;

    microphoneStarting = false;
    micButton.setAttribute("aria-pressed", "false");
    micButton.textContent = "Apagar soprando 🎤";
  }

  function revealFinaleText() {
    const paragraph = cinematicOverlay.querySelector(".cinematic-content p");
    if (!paragraph.dataset.text) paragraph.dataset.text = paragraph.textContent;

    paragraph.textContent = "";
    paragraph.dataset.text.split(" ").forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = word;
      span.style.animationDelay = `${0.9 + i * 0.17}s`;
      paragraph.appendChild(span);
      paragraph.appendChild(document.createTextNode(" "));
    });
  }

  function startFinaleHearts() {
    const symbols = ["❤️", "💗", "🌻", "💖", "✨", "🌻"];
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 18; i++) {
      const heart = document.createElement("span");
      heart.textContent = symbols[i % symbols.length];
      heart.style.left = `${Math.random() * 96}%`;
      heart.style.fontSize = `${16 + Math.random() * 20}px`;
      heart.style.setProperty("--dur", `${6 + Math.random() * 5}s`);
      heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 80}px`);
      heart.style.animationDelay = `${Math.random() * 5}s`;
      fragment.appendChild(heart);
    }

    finaleHearts.textContent = "";
    finaleHearts.appendChild(fragment);
  }

  function makeSmoke() {
    const candle = flame.parentElement;
    [[-10, 0], [8, 250], [-3, 500]].forEach(([dx, delay]) => {
      const puff = document.createElement("span");
      puff.className = "smoke-puff";
      puff.style.setProperty("--dx", `${dx}px`);
      puff.style.animationDelay = `${delay}ms`;
      candle.appendChild(puff);
      setTimeout(() => puff.remove(), 3200);
    });
  }

  // Tela final que aparece ao apagar a vela
  function openFinale() {
    cinematicOverlay.classList.add("show");
    startFinaleHearts();
    revealFinaleText();
    playSound("chime");
    buzz([20, 50, 20]);
    cinematicOverlay.setAttribute("aria-hidden", "false");
    returnButton.focus({ preventScroll: true });
  }

  function extinguishCandle() {
    if (candleOut) return;

    candleOut = true;
    stopMicrophone();

    flame.classList.add("out");
    flame.closest(".cake-section")?.classList.add("blown");
    makeSmoke();
    buzz([30, 60, 30, 60, 80]);
    blowButton.textContent = "Pedido feito! ❤️";
    blowButton.disabled = true;
    wish.classList.add("show");

    playSound("whoosh");
    setTimeout(() => playSound("magic"), 350);
    celebrate();

    setTimeout(openFinale, 1200);
  }

  async function requestMicrophone() {
    if (candleOut || microphoneStream || microphoneStarting) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      showNotice(
        window.isSecureContext
          ? "Microfone indisponível neste navegador. Você pode apagar a vela pelo botão."
          : "O microfone só funciona em páginas HTTPS. Use o botão para apagar a vela."
      );
      return;
    }

    microphoneStarting = true;
    micButton.disabled = true;
    micButton.textContent = "Ativando microfone…";

    try {
      microphoneStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false
        }
      });

      if (candleOut) {
        stopMicrophone();
        return;
      }

      const AudioClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioClass) {
        stopMicrophone();
        showNotice("Detecção de sopro indisponível. Use o botão para apagar a vela.");
        return;
      }

      microphoneContext = new AudioClass();
      if (microphoneContext.state === "suspended") {
        await microphoneContext.resume();
      }

      const source = microphoneContext.createMediaStreamSource(microphoneStream);
      const analyser = microphoneContext.createAnalyser();
      analyser.fftSize = 2048;

      // Sopro é ruído grave: filtra o resto para evitar falsos positivos (voz, música)
      const lowpass = microphoneContext.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 500;
      source.connect(lowpass);
      lowpass.connect(analyser);

      music.volume = 0.2;

      const samples = new Float32Array(analyser.fftSize);
      microphoneStarting = false;
      micButton.disabled = false;
      micButton.textContent = "Microfone ativo — sopre 🎤";
      micButton.setAttribute("aria-pressed", "true");
      showNotice("Microfone ativado. Sopre perto do microfone para apagar a vela; ou use o botão manual.");

      function detectBreath() {
        if (candleOut || !microphoneStream || !microphoneContext) return;

        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample * sample;
        const rms = Math.sqrt(sum / samples.length);

        const now = performance.now();

        if (rms > 0.03) {
          if (!breathStart) breathStart = now;
          lastLoud = now;
          flame.style.setProperty("--fs", Math.min(1.7, 1.12 + rms * 6).toFixed(2));
        } else if (now - lastLoud > 120) {
          breathStart = 0;
          flame.style.removeProperty("--fs");
        }

        // sopro precisa durar ~0,3s
        if (breathStart && now - breathStart > 300) {
          extinguishCandle();
          return;
        }

        breathAnimation = requestAnimationFrame(detectBreath);
      }

      detectBreath();
    } catch (err) {
      console.warn("Erro ao acessar microfone:", err);
      stopMicrophone();
      micButton.disabled = false;
      showNotice("Permissão do microfone negada ou indisponível. Use o botão 'Apagar a velinha'.");
    } finally {
      microphoneStarting = false;
      micButton.disabled = false;
    }
  }

  blowButton.addEventListener("click", extinguishCandle);
  micButton.addEventListener("click", () => {
    if (microphoneStream) {
      stopMicrophone();
      showNotice("Microfone desativado. Você ainda pode apagar a vela pelo botão manual.");
    } else {
      requestMicrophone();
    }
  });

  document.querySelectorAll(".polaroid").forEach(card => {
    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("flipped");
      card.setAttribute("aria-pressed", String(flipped));

      const caption = card.querySelector(".caption").textContent;
      card.setAttribute(
        "aria-label",
        `${flipped ? "Voltar foto" : "Virar foto"}: ${caption}`
      );

      playSound("flip");
      buzz(12);
    });
  });

  musicButton.addEventListener("click", async () => {
    getAudioContext();

    if (music.paused) {
      await startMusic();
    } else {
      music.pause();
      disc.classList.remove("playing");
      musicLabel.textContent = "▶ Tocar música";
      musicButton.setAttribute("aria-label", "Tocar música");
      musicButton.setAttribute("aria-pressed", "false");
    }
  });

  music.addEventListener("error", () => {
    disc.classList.remove("playing");
    musicLabel.textContent = "▶ Tocar música";
    musicButton.setAttribute("aria-pressed", "false");
    showNotice("Não foi possível carregar a música.");
  });

  const celebrateMsg = $("celebrateMsg");
  const celebrateMessages = window.__t("rodape.mensagensComemorar", [
    "Parabéns, [nome]! 🎉",
    "Que seja o seu melhor ano! ✨",
    "Você merece o mundo todo! 💖",
    "Eu te amo demais, minha estrela! ❤️"
  ]);
  let celebrateIndex = 0;

  celebrateButton.addEventListener("click", () => {
    playSound("magic");
    buzz([20, 40, 20]);
    celebrate();

    if (typeof confettiFire === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      confettiFire({
        particleCount: 90,
        spread: 100,
        startVelocity: 38,
        origin: { y: 0.75 },
        colors: ["#e1bf80", "#c47b89", "#f9f2e7", "#ff5c8a"]
      });
    }

    celebrateMsg.textContent = celebrateMessages[celebrateIndex++ % celebrateMessages.length];
    celebrateMsg.classList.remove("show");
    void celebrateMsg.offsetWidth;
    celebrateMsg.classList.add("show");
  });

  /* ---------- Contador: data configurável em conteudo.js (padrão fictício: 01/01/2024 às 12:00) ---------- */
  const [tgAno, tgMes, tgDia, tgHora, tgMin] = window.__t("contador.inicio", [2024, 1, 1, 12, 0]);
  const TOGETHER_START = new Date(tgAno, tgMes - 1, tgDia, tgHora, tgMin, 0);
  const tgEls = {
    months: $("tgMonths"), days: $("tgDays"), hours: $("tgHours"),
    minutes: $("tgMinutes"), seconds: $("tgSeconds"), total: $("tgTotal")
  };

  function updateTogether() {
    const start = TOGETHER_START;
    const now = new Date();
    if (now < start) return;

    const anchorFor = months =>
      new Date(start.getFullYear(), start.getMonth() + months, start.getDate(), start.getHours(), start.getMinutes(), 0);

    let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    if (anchorFor(months) > now) months--;

    let rest = Math.floor((now - anchorFor(months)) / 1000);
    const days = Math.floor(rest / 86400); rest %= 86400;
    const hours = Math.floor(rest / 3600); rest %= 3600;
    const minutes = Math.floor(rest / 60);
    const seconds = rest % 60;
    const pad = n => String(n).padStart(2, "0");

    tgEls.months.textContent = months;
    tgEls.days.textContent = days;
    tgEls.hours.textContent = pad(hours);
    tgEls.minutes.textContent = pad(minutes);
    tgEls.seconds.textContent = pad(seconds);
    tgEls.total.textContent = String(window.__t("contador.total", "Isso dá {dias} dias de nós ❤️")).replace("{dias}", Math.floor((now - start) / 86400000));
  }

  updateTogether();
  setInterval(updateTogether, 1000);

  /* ---------- Balões de motivos ---------- */
  const balloons = document.querySelectorAll(".balloon");
  const balloonNote = $("balloonNote");
  const balloonCount = $("balloonCount");
  let poppedCount = 0;

  const balloonHeart = $("balloonHeart");
  const balloonNoteStart = balloonNote.textContent;

  // Quando todos estouram: um coração aparece no meio e depois os balões voltam
  function celebrateBalloons() {
    setTimeout(() => {
      balloonHeart.classList.remove("out");
      balloonHeart.classList.add("show");
      playSound("magic");
      buzz([20, 50, 20]);

      if (typeof confettiFire === "function") {
        const r = balloonHeart.getBoundingClientRect();
        confettiFire({
          particleCount: 40,
          spread: 100,
          startVelocity: 26,
          origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
          colors: ["#ff5c8a", "#ffb3c6", "#e1bf80", "#f9f2e7"]
        });
      }
    }, 900);

    setTimeout(() => {
      balloonHeart.classList.remove("show");
      balloonHeart.classList.add("out");
    }, 5200);

    setTimeout(() => {
      poppedCount = 0;
      balloonNote.textContent = balloonNoteStart;
      balloonCount.textContent = `0 de ${balloons.length} estourados`;

      balloons.forEach((balloon, i) => {
        balloon.classList.remove("popped", "back");
        balloon.disabled = false;
        balloon.style.animationDelay = `${i * 0.12}s, ${0.7 + i * 0.12}s`;
        void balloon.offsetWidth; // reinicia a animação de entrada
        balloon.classList.add("back");
      });
      playSound("sparkle");
    }, 5900);
  }

  balloons.forEach(balloon => {
    balloon.addEventListener("click", () => {
      if (balloon.classList.contains("popped")) return;

      balloon.classList.add("popped");
      balloon.disabled = true;
      poppedCount++;
      playSound("pop");
      buzz(15);

      if (typeof confettiFire === "function") {
        const r = balloon.getBoundingClientRect();
        confettiFire({
          particleCount: 16,
          spread: 70,
          startVelocity: 20,
          origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
          colors: [balloon.style.getPropertyValue("--c").trim(), "#f9f2e7", "#e1bf80"]
        });
      }

      const reason = balloon.dataset.reason;
      balloonNote.textContent = poppedCount === balloons.length
        ? `${reason} ${window.__t("baloes.final", "E ainda tem mil motivos que não cabem em balão ❤️")}`
        : reason;
      balloonCount.textContent = `${poppedCount} de ${balloons.length} estourados`;

      if (poppedCount === balloons.length) celebrateBalloons();
    });
  });

  /* ---------- Cadeado de entrada (senha configurável em conteudo.js) ---------- */
  const LOCK_CODE = String(window.__t("cadeado.senha", "0101"));
  const lockScreen = $("lockScreen");
  const lockCard = $("lockCard");
  const lockIcon = $("lockIcon");
  const lockDots = $("lockDots");
  const lockMsg = $("lockMsg");
  let lockInput = "";
  let lockBusy = false;

  giftScreen.inert = true; // só libera depois de acertar a data

  function renderLock() {
    [...lockDots.children].forEach((dot, i) => dot.classList.toggle("on", i < lockInput.length));
  }

  function checkLock() {
    lockBusy = true;

    if (lockInput === LOCK_CODE) {
      lockCard.classList.add("ok");
      lockIcon.textContent = "🔓";
      lockMsg.textContent = window.__t("cadeado.acerto", "Era essa mesma! 💞");
      playSound("chime");
      buzz([20, 40, 20]);

      setTimeout(() => {
        lockScreen.classList.add("hidden");
        giftScreen.inert = false;
        giftBoxWrapper.focus({ preventScroll: true });
      }, 1100);
    } else {
      lockMsg.textContent = window.__t("cadeado.erro", "Hmm… essa não é a data certa 💭");
      lockCard.classList.add("shake");
      playSound("wrong");
      buzz([40, 60, 40]);

      setTimeout(() => {
        lockInput = "";
        renderLock();
        lockCard.classList.remove("shake");
        lockBusy = false;
      }, 650);
    }
  }

  function pressLockKey(key) {
    if (lockBusy || lockScreen.classList.contains("hidden")) return;

    if (key === "back") lockInput = lockInput.slice(0, -1);
    else if (lockInput.length < LOCK_CODE.length) lockInput += key;

    playSound("type");
    buzz(8);
    renderLock();
    if (lockInput.length === LOCK_CODE.length) checkLock();
  }

  $("lockPad").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) pressLockKey(button.dataset.key);
  });

  document.addEventListener("keydown", event => {
    if (lockScreen.classList.contains("hidden")) return;
    if (/^[0-9]$/.test(event.key)) pressLockKey(event.key);
    else if (event.key === "Backspace") pressLockKey("back");
  });

  /* ---------- Escolher entre as músicas ---------- */
  const trackSources = [music.getAttribute("src"), music.dataset.altSrc];
  const trackNames = ["Caixinha de música", "Valsa ao piano"].map((padrao, i) => window.__t(`musicas.${i}.nome`, padrao));
  let trackIndex = 0;

  trackButton.addEventListener("click", () => {
    trackIndex = (trackIndex + 1) % trackSources.length;
    music.src = trackSources[trackIndex];
    music.load();

    trackButton.textContent = `♫ ${trackIndex + 1}/${trackSources.length}`;
    trackButton.setAttribute("aria-label", `Trocar música (${trackIndex + 1} de ${trackSources.length}: ${trackNames[trackIndex]})`);
    showNotice(`♪ ${trackNames[trackIndex]}`);
    buzz(8);
    startMusic();
  });

  /* ---------- Varais no computador: setas, arrastar com o mouse e barra de rolagem ---------- */
  document.querySelectorAll(".gallery").forEach(gallery => {
    const wrap = document.createElement("div");
    wrap.className = "gallery-wrap";
    gallery.parentNode.insertBefore(wrap, gallery);
    wrap.appendChild(gallery);

    const makeArrow = (direction, label, symbol) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `gallery-arrow gallery-arrow-${direction}`;
      button.setAttribute("aria-label", label);
      button.textContent = symbol;
      button.addEventListener("click", () => {
        const step = Math.max(gallery.clientWidth * 0.7, 180);
        gallery.scrollBy({ left: direction === "next" ? step : -step, behavior: "smooth" });
        playSound("flip");
      });
      wrap.appendChild(button);
      return button;
    };

    const prev = makeArrow("prev", "Fotos anteriores", "‹");
    const next = makeArrow("next", "Próximas fotos", "›");

    const updateArrows = () => {
      const max = gallery.scrollWidth - gallery.clientWidth;
      prev.hidden = gallery.scrollLeft <= 4;
      next.hidden = gallery.scrollLeft >= max - 4;
    };
    gallery.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    setTimeout(updateArrows, 300);
    setTimeout(updateArrows, 1500);

    // Arrastar com o mouse (sem atrapalhar o toque para virar a foto)
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startScroll = 0;

    gallery.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse") return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startScroll = gallery.scrollLeft;
    });
    window.addEventListener("pointermove", event => {
      if (!dragging) return;
      const dx = event.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      if (moved) {
        gallery.classList.add("dragging");
        gallery.scrollLeft = startScroll - dx;
      }
    });
    window.addEventListener("pointerup", () => {
      dragging = false;
      gallery.classList.remove("dragging");
    });
    gallery.addEventListener("click", event => {
      if (moved) {
        event.stopPropagation();
        event.preventDefault();
        moved = false;
      }
    }, true);
  });

  // Botão de música fica translúcido enquanto a página (ou a carta) rola
  let scrollFadeTimer = null;
  document.addEventListener("scroll", () => {
    musicButton.classList.add("scrolling");
    clearTimeout(scrollFadeTimer);
    scrollFadeTimer = setTimeout(() => musicButton.classList.remove("scrolling"), 700);
  }, { capture: true, passive: true });

  closeButton.addEventListener("click", () => toggleLetter(false));
  envelope.addEventListener("click", () => toggleLetter());

  returnButton.addEventListener("click", () => {
    cinematicOverlay.classList.remove("show");
    setTimeout(() => { finaleHearts.textContent = ""; }, 1000);
    cinematicOverlay.setAttribute("aria-hidden", "true");
    // volta ao bolo sem rolar a página (antes o foco levava ao fim da carta)
    wish.setAttribute("tabindex", "-1");
    wish.focus({ preventScroll: true });
  });

  document.addEventListener("keydown", event => {
    if (!cinematicOverlay.classList.contains("show")) return;

    if (event.key === "Escape") {
      returnButton.click();
    } else if (event.key === "Tab") {
      event.preventDefault();
      returnButton.focus();
    }
  });

  window.addEventListener("pagehide", stopMicrophone);

  createParticles();
  buildSecretMessage();

  // A primeira foto aparece desfocada ao fundo da tela final
  const firstPhoto = document.querySelector(".polaroid-front img");
  if (firstPhoto) {
    cinematicOverlay.style.setProperty("--finale-photo", `url("${firstPhoto.getAttribute("src")}")`);
  }

  document.querySelectorAll(".polaroid-front img").forEach(img => {
    // Só marca como ausente se o carregamento realmente falhar
    // (imagens "lazy" ainda não carregadas também aparecem como naturalWidth 0)
    img.addEventListener("error", () => img.classList.add("missing"));
    img.addEventListener("load", () => img.classList.remove("missing"));
  });
})();
