(function () {
  if (document.body.dataset.page !== "game") return;

  const $ = (selector) => document.querySelector(selector);
  const readActive = () => {
    try { return JSON.parse(sessionStorage.getItem("impostor_active_game") || "null"); } catch (error) { return null; }
  };
  let config = readActive();
  let state = null;
  let timerHandle = null;
  let audioContext = null;

  if (!config || !Array.isArray(config.players) || config.players.length < 3 || config.players.length > IMPOSTOR_CORE.MAX_PLAYERS) {
    window.location.href = "index.html";
    return;
  }

  function saveState() {
    sessionStorage.setItem("impostor_active_game", JSON.stringify({ ...config, runtime: state }));
  }

  function readRuntime() {
    if (!config.runtime || !config.runtime.word || !Array.isArray(config.runtime.players)) return false;
    state = config.runtime;
    delete config.runtime;
    return true;
  }

  function categoryFallbackName() {
    const selected = config.selectedCategories || [];
    const custom = config.customCategories || {};
    const customCategory = selected.find((slug) => custom[slug]);
    if (customCategory) return custom[customCategory].name;
    const builtIn = selected.find((slug) => slug !== "aleatorio" && window.CATEGORIAS && window.CATEGORIAS[slug]);
    if (builtIn) return window.CATEGORIAS[builtIn].nome;
    return "Categoria surpresa";
  }

  function buildManualEntry() {
    const categoryName = categoryFallbackName();
    return {
      palavra: config.manualWord,
      categoria: "manual",
      categoriaNome: categoryName,
      dica: {
        facil: `É algo de ${categoryName.toLowerCase()}.`,
        normal: "Faz parte de um assunto conhecido pelo grupo.",
        dificil: "Pode aparecer em uma conversa."
      }
    };
  }

  function table() {
    return createTable(state, config, {
      escapeHtml, stop: clearTimer, save: saveState, visible: setVisible, progress: setProgress,
      alarm: () => playSound("end"), interval: tick => { timerHandle = setInterval(tick, 250); },
      again: playAgain, home: () => $("#newConfigBtn").click()
    });
  }

  function prepareRound() {
    clearTimer();
    if (config.spy) {
      state = INFILTRADO.deal(config, state?.word.palavra);
      saveState();
      return;
    }
    const word = config.manualWord
      ? buildManualEntry()
      : IMPOSTOR_CORE.chooseWord(config.selectedCategories, config.customCategories, localStorage, config.difficulty);
    const assignment = IMPOSTOR_CORE.chooseImpostors(config.players.length, config.impostors, config.allowAllImpostors);
    state = {
      phase: "distribution",
      currentIndex: 0,
      word,
      players: config.players.map((name, index) => ({ name, isImpostor: assignment.indexes.has(index) })),
      allImpostors: assignment.allImpostors,
      timerRemaining: Number(config.timer || 0),
      timerExpired: false,
      revealedResult: false
    };
    applyPreferences();
    saveState();
  }

  function applyPreferences() {
    document.body.classList.toggle("reduced-motion", config.preferences && config.preferences.animations === false);
  }

  function setVisible(viewId) {
    ["distributionView", "roundView", "revealView", "spyView"].forEach((id) => $("#" + id).classList.toggle("d-none", id !== viewId));
  }

  function setProgress(label, footerMode) {
    $("#gameProgressLabel").textContent = label;
    $("#footerMode").textContent = footerMode || label;
  }

  function renderDistribution() {
    setVisible("distributionView");
    setProgress("DISTRIBUIÇÃO", "SALA EM JOGO");
    const current = state.players[state.currentIndex];
    if (!current) return;
    $("#distributionStep").textContent = `CARTA ${String(state.currentIndex + 1).padStart(2, "0")} DE ${String(state.players.length).padStart(2, "0")}`;
    $("#currentPlayerName").textContent = current.name;
    $("#passPhonePanel p").textContent = state.currentIndex === state.players.length - 1
      ? "Depois, coloque o celular no centro da mesa." : "Só depois passe o celular.";
    $("#privateCard").classList.remove("is-flipped");
    $("#privateCardBack").innerHTML = "";
    $("#revealCardBtn").classList.remove("d-none");
    $("#passPhonePanel").classList.add("d-none");
    $("#revealCardBtn").disabled = false;
  }

  function renderPrivateCard() {
    const player = state.players[state.currentIndex];
    const isImpostor = player.isImpostor;
    const hint = !config.spy && isImpostor ? IMPOSTOR_CORE.hintFor(state.word, config.hint) : "";
    const back = $("#privateCardBack");
    back.className = `card-face card-back ${isImpostor ? "is-impostor" : "is-normal"}`;
    if (config.spy) {
      back.innerHTML = '<div class="private-card-content spy-card">' + (isImpostor
        ? '<span class="role-kicker">VOCÊ É O</span><div class="role-title role-title-impostor">INFILTRADO</div><p class="role-copy">Não seja descoberto!</p>'
        : '<span class="role-kicker">SEU LOCAL</span><div class="role-word">' + escapeHtml(state.word.palavra) + '</div><span class="role-kicker">SUA FUNÇÃO</span><div class="role-word">' + escapeHtml(player.role) + '</div>') + '</div>';
    } else back.innerHTML = `<div class="private-card-content">${isImpostor ? `<span class="role-kicker">${state.allImpostors ? "MODO RARO" : "SINAL DE ALERTA"}</span><div class="role-title role-title-impostor">VOCÊ É O<br>IMPOSTOR</div><p class="role-copy">Você não recebeu a palavra. Observe, improvise e sobreviva à conversa.</p>${hint ? `<div class="hint-block"><span>SUA DICA</span><strong>${escapeHtml(hint)}</strong></div>` : ""}` : `<span class="role-kicker">CARTA DA RODADA</span><div class="role-word role-word-focus">${escapeHtml(state.word.palavra)}</div><p class="role-copy">Guarde esta informação. Ela é sua única vantagem.</p>`}</div>`;
    $("#privateCard").classList.add("is-flipped");
    $("#revealCardBtn").classList.add("d-none");
    $("#passPhonePanel").classList.remove("d-none");
    if (!config.spy) playSound("reveal");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" }[character]));
  }

  function clearPrivateCard() {
    $("#privateCardBack").innerHTML = "";
    $("#privateCard").classList.remove("is-flipped");
    $("#passPhonePanel").classList.add("d-none");
  }

  function nextPlayer() {
    if (config.spy && config.alarm) {
      try {
        audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
        audioContext.resume().catch(() => {});
      } catch {}
    }
    clearPrivateCard();
    state.currentIndex += 1;
    saveState();
    if (state.currentIndex >= state.players.length) startRound();
    else renderDistribution();
  }

  function startRound() {
    if (config.spy) return table().start();
    state.starter = Math.floor(Math.random() * state.players.length);
    state.phase = "round";
    state.timerRemaining = Number(config.timer || 0);
    state.timerExpired = false;
    saveState();
    renderRound();
    playSound("start");
    if (state.timerRemaining > 0) beginTimer();
  }

  function renderRound() {
    setVisible("roundView");
    $("#starter").textContent = state.players[state.starter ?? 0].name + " começa!";
    setProgress("RODADA", "CONVERSA EM ANDAMENTO");
    const timer = $("#timerDisplay");
    const status = $("#timerStatus");
    if (state.timerRemaining > 0 && !state.timerExpired) {
      timer.classList.remove("d-none");
      status.classList.add("d-none");
      updateTimerDisplay();
    } else if (state.timerExpired) {
      timer.classList.remove("d-none");
      timer.textContent = "00:00";
      status.textContent = "TEMPO ENCERRADO";
      status.classList.remove("d-none");
      timer.classList.add("is-danger");
    } else {
      timer.classList.add("d-none");
      status.classList.add("d-none");
    }
  }

  function beginTimer() {
    clearTimer();
    timerHandle = window.setInterval(() => {
      state.timerRemaining = Math.max(0, state.timerRemaining - 1);
      updateTimerDisplay();
      if (state.timerRemaining <= 0) {
        clearTimer();
        state.timerExpired = true;
        $("#timerStatus").textContent = "TEMPO ENCERRADO";
        $("#timerStatus").classList.remove("d-none");
        $("#timerDisplay").classList.add("is-danger");
        playSound("end");
      } else if (state.timerRemaining <= 10) {
        playSound("tick");
      }
      saveState();
    }, 1000);
  }

  function updateTimerDisplay() {
    const minutes = Math.floor(state.timerRemaining / 60).toString().padStart(2, "0");
    const seconds = (state.timerRemaining % 60).toString().padStart(2, "0");
    const timer = $("#timerDisplay");
    timer.textContent = `${minutes}:${seconds}`;
    timer.classList.toggle("is-warning", state.timerRemaining > 0 && state.timerRemaining <= 30);
    timer.classList.toggle("is-danger", state.timerRemaining > 0 && state.timerRemaining <= 10);
    $("#footerTime").textContent = state.timerRemaining > 0 ? `${minutes}:${seconds}` : "";
  }

  function clearTimer() {
    if (timerHandle) window.clearInterval(timerHandle);
    timerHandle = null;
  }

  function showReveal() {
    clearTimer();
    state.phase = "reveal";
    saveState();
    setVisible("revealView");
    setProgress("REVELAÇÃO", "ARQUIVO EM ABERTO");
    $("#revealBefore").classList.remove("d-none");
    $("#revealResult").classList.add("d-none");
  }

  function revealResult() {
    state.revealedResult = true;
    saveState();
    $("#revealBefore").classList.add("d-none");
    $("#revealResult").classList.remove("d-none");
    const impostors = state.players.filter((player) => player.isImpostor);
    $("#revealLabel").textContent = impostors.length > 1 ? "OS IMPOSTORES ERAM" : "O IMPOSTOR ERA";
    $("#impostorNames").innerHTML = impostors.map((player) => `<span>${escapeHtml(player.name)}</span>`).join("");
    $("#revealedWord").textContent = state.word.palavra;
    $("#revealedCategory").textContent = state.word.categoriaNome || "Palavra da rodada";
    setProgress("RESULTADO", "PARTIDA ENCERRADA");
    playSound("result");
  }

  function playAgain() {
    prepareRound();
    renderDistribution();
    window.scrollTo({ top: 0, behavior: config.preferences && config.preferences.animations === false ? "auto" : "smooth" });
  }

  function exitGame() {
    if (!window.confirm("Sair desta partida e voltar para a configuração?")) return;
    clearTimer();
    sessionStorage.removeItem("impostor_active_game");
    window.location.href = "index.html";
  }

  function playSound(type) {
    if (config.spy ? !config.alarm : !config.preferences?.sound) return;
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      const notes = { reveal: [440, 660], impostor: [170, 120], start: [330, 495], tick: [540], end: [180, 110], result: [260, 390, 520] }[type] || [300];
      oscillator.type = type === "impostor" ? "sawtooth" : "sine";
      oscillator.frequency.setValueAtTime(notes[0], now);
      notes.slice(1).forEach((note, index) => oscillator.frequency.setValueAtTime(note, now + ((index + 1) * .10)));
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.08, now + .02);
      gain.gain.exponentialRampToValueAtTime(.0001, now + Math.max(.18, notes.length * .12));
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + Math.max(.2, notes.length * .13));
    } catch (error) {
      // Áudio é opcional; a partida segue mesmo se o navegador bloquear o contexto.
    }
  }

  function bindEvents() {
    $("#revealCardBtn").addEventListener("click", renderPrivateCard);
    $("#nextPlayerBtn").addEventListener("click", nextPlayer);
    $("#revealImpostorBtn").addEventListener("click", showReveal);
    $("#revealResultBtn").addEventListener("click", revealResult);
    $("#playAgainBtn").addEventListener("click", playAgain);
    $("#newConfigBtn").addEventListener("click", () => { clearTimer(); sessionStorage.removeItem("impostor_active_game"); window.location.href = "index.html"; });
    $("#exitGameBtn").addEventListener("click", exitGame);
  }

  function boot() {
    applyPreferences();
    if (!readRuntime()) prepareRound();
    bindEvents();
    if (config.spy && state.phase !== "distribution") return table().show(state.phase);
    if (state.phase === "distribution") renderDistribution();
    if (state.phase === "round") { renderRound(); if (state.timerRemaining > 0 && !state.timerExpired) beginTimer(); }
    if (state.phase === "reveal") { showReveal(); if (state.revealedResult) revealResult(); }
    if (state.phase === "result") revealResult();
  }

  boot();
})();
