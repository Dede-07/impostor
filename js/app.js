(function () {
  if (document.body.dataset.page !== "home") return;

  const STORAGE = {
    players: "impostor_players_v1",
    categories: "impostor_custom_categories_v1",
    preferences: "impostor_preferences_v1"
  };
  const CATEGORY_ICON = {
    animais: "bi-asterisk", comidas: "bi-egg-fried", bebidas: "bi-cup-straw", paises: "bi-globe2", cidades: "bi-buildings",
    profissoes: "bi-briefcase", objetos: "bi-box", lugares: "bi-geo-alt", esportes: "bi-trophy", filmes: "bi-film",
    series: "bi-collection-play", personagens: "bi-person-badge", jogos: "bi-controller", tecnologia: "bi-cpu", marcas: "bi-badge-ad",
    celebridades: "bi-star", musica: "bi-music-note-beamed", natureza: "bi-tree", transporte: "bi-car-front", escola: "bi-mortarboard",
    internet: "bi-globe", cultura: "bi-palette", historia: "bi-hourglass-split", viagens: "bi-compass", casa: "bi-house",
    roupas: "bi-handbag", corpo: "bi-person", entretenimento: "bi-ticket-perforated", aleatorio: "bi-shuffle"
  };
  const defaults = {
    players: ["André", "Isabel", "João", "Maria", "Pedro", "Camila"],
    categories: ["aleatorio"],
    impostors: 1,
    difficulty: "normal",
    hint: "off",
    timer: "0",
    manualWord: "",
    manualEnabled: false,
    preferences: { sound: false, animations: true, defaultTimer: "0" }
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch (error) { return fallback; }
  };
  const normalize = (value) => String(value || "").trim().toLocaleLowerCase("pt-BR");
  const uid = () => `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const save = () => {
    localStorage.setItem(STORAGE.players, JSON.stringify(state.players));
    localStorage.setItem(STORAGE.categories, JSON.stringify(state.customCategories));
    localStorage.setItem(STORAGE.preferences, JSON.stringify(state.preferences));
  };
  const state = {
    players: readJson(STORAGE.players, defaults.players),
    customCategories: readJson(STORAGE.categories, {}),
    preferences: { ...defaults.preferences, ...readJson(STORAGE.preferences, {}) },
    categories: [...defaults.categories],
    impostors: defaults.impostors,
    allowAllImpostors: false,
    difficulty: defaults.difficulty,
    hint: defaults.hint,
    timer: "0",
    manualWord: "",
    manualEnabled: false,
    editingPlayerIndex: null,
    editingCategoryId: null
  };

  if (!Array.isArray(state.players)) state.players = [...defaults.players];
  if (!state.customCategories || Array.isArray(state.customCategories)) state.customCategories = {};
  state.timer = state.preferences.defaultTimer || defaults.timer;

  function setText(selector, value) { const node = $(selector); if (node) node.textContent = value; }
  function showToast(message) {
    const toast = $("#appToast");
    if (!toast) return;
    toast.querySelector(".toast-body").textContent = message;
    bootstrap.Toast.getOrCreateInstance(toast, { delay: 2800 }).show();
  }
  function showAlert(message, target = "#setupAlert") {
    const alert = $(target);
    if (!alert) return;
    alert.innerHTML = `<i class="bi bi-exclamation-circle" aria-hidden="true"></i>${message}`;
    alert.classList.remove("d-none");
    alert.scrollIntoView({ behavior: state.preferences.animations ? "smooth" : "auto", block: "center" });
  }
  function hideAlert(target = "#setupAlert") { const alert = $(target); if (alert) alert.classList.add("d-none"); }

  function renderPlayers() {
    const list = $("#playersList");
    if (!state.players.length) {
      list.innerHTML = '<div class="empty-state"><i class="bi bi-person-plus" aria-hidden="true"></i> Adicione as pessoas que vão jogar.</div>';
    } else {
      list.innerHTML = state.players.map((name, index) => `<div class="player-row" data-index="${index}"><span class="player-index">${String(index + 1).padStart(2, "0")}</span><span class="player-name">${escapeHtml(name)}</span><div class="player-row-actions"><button type="button" class="row-icon-btn edit-player" aria-label="Editar ${escapeHtml(name)}" title="Editar"><i class="bi bi-pencil" aria-hidden="true"></i></button><button type="button" class="row-icon-btn delete delete-player" aria-label="Remover ${escapeHtml(name)}" title="Remover"><i class="bi bi-trash3" aria-hidden="true"></i></button></div></div>`).join("");
      $$(".edit-player").forEach((button) => button.addEventListener("click", () => editPlayer(Number(button.closest(".player-row").dataset.index))));
      $$(".delete-player").forEach((button) => button.addEventListener("click", () => removePlayer(Number(button.closest(".player-row").dataset.index))));
    }
    setText("#playerCount", `${state.players.length}/${IMPOSTOR_CORE.MAX_PLAYERS} jogadores`);
    setText("#summaryPlayers", `${state.players.length} ${state.players.length === 1 ? "jogador" : "jogadores"}`);
    $("#addPlayerBtn").disabled = state.players.length >= IMPOSTOR_CORE.MAX_PLAYERS;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" }[character]));
  }

  function addPlayer() {
    const input = $("#playerNameInput");
    if (state.players.length >= IMPOSTOR_CORE.MAX_PLAYERS) {
      showAlert(`O limite é de ${IMPOSTOR_CORE.MAX_PLAYERS} jogadores.`);
      input.focus();
      return;
    }
    const value = input.value.trim().replace(/\s+/g, " ");
    if (!value) { showAlert("Digite um nome antes de adicionar."); input.focus(); return; }
    if (state.players.some((player) => normalize(player) === normalize(value))) { showAlert("Esse nome já está na sala. Escolha outro."); input.focus(); return; }
    state.players.push(value);
    state.impostors = Math.min(state.impostors, Math.max(1, state.players.length - 1));
    input.value = "";
    hideAlert();
    save();
    renderAll();
    input.focus();
  }

  function editPlayer(index) {
    const oldName = state.players[index];
    const value = window.prompt("Editar nome do jogador", oldName);
    if (value === null) return;
    const next = value.trim().replace(/\s+/g, " ");
    if (!next) { showToast("O nome não pode ficar vazio."); return; }
    if (state.players.some((player, playerIndex) => playerIndex !== index && normalize(player) === normalize(next))) { showToast("Esse nome já está na sala."); return; }
    state.players[index] = next;
    save();
    renderPlayers();
  }

  function removePlayer(index) {
    if (state.players.length <= 3) { showAlert("Mantenha pelo menos 3 jogadores para começar."); return; }
    state.players.splice(index, 1);
    state.impostors = Math.min(state.impostors, state.players.length - 1);
    save();
    renderAll();
  }

  function renderCategories() {
    const container = $("#categoryGrid");
    const categories = [{ slug: "aleatorio", nome: "Aleatório" }, ...Object.entries(window.CATEGORIAS || {}).map(([slug, meta]) => ({ slug, nome: meta.nome })), ...Object.values(state.customCategories).map((category) => ({ slug: category.id, nome: category.name, custom: true }))];
    container.innerHTML = categories.map((category) => {
      const selected = state.categories.includes(category.slug);
      const icon = category.custom ? "bi-folder2-open" : (CATEGORY_ICON[category.slug] || "bi-tag");
      return `<button type="button" class="category-chip ${selected ? "is-selected" : ""}" data-category="${escapeHtml(category.slug)}" aria-pressed="${selected}"><i class="bi ${icon}" aria-hidden="true"></i><span>${escapeHtml(category.nome)}</span>${selected ? '<i class="bi bi-check2 checkmark" aria-hidden="true"></i>' : ""}</button>`;
    }).join("");
    $$(".category-chip").forEach((button) => button.addEventListener("click", () => toggleCategory(button.dataset.category)));
    const count = state.categories.length;
    setText("#categoryCount", `${count} ${count === 1 ? "selecionada" : "selecionadas"}`);
    const names = categories.filter((category) => state.categories.includes(category.slug)).map((category) => category.nome);
    setText("#summaryCategories", names.length > 2 ? `${names.slice(0, 2).join(" + ")} +${names.length - 2}` : names.join(" + "));
  }

  function toggleCategory(slug) {
    if (slug === "aleatorio") state.categories = state.categories.includes("aleatorio") ? [] : ["aleatorio"];
    else {
      state.categories = state.categories.filter((item) => item !== "aleatorio");
      if (state.categories.includes(slug)) state.categories = state.categories.filter((item) => item !== slug);
      else state.categories.push(slug);
      if (!state.categories.length) state.categories = ["aleatorio"];
    }
    renderCategories();
  }

  function selectAllCategories() {
    state.categories = [
      ...Object.keys(window.CATEGORIAS || {}),
      ...Object.values(state.customCategories).map((category) => category.id)
    ];
    renderCategories();
  }

  let spy = false;

  function changeMode(enabled) {
    spy = enabled;
    hideAlert();
    for (const id of ["categoriesTitle", "optionsTitle"]) $("#" + id).closest("section").classList.toggle("d-none", spy);
    $(".rare-mode-row").classList.toggle("d-none", spy);
    $("#spyOptions").classList.toggle("d-none", !spy);
    for (const button of $$("#modes button")) {
      const selected = spy === (button.id === "spyMode");
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected);
    }
    setText("#modeInfo", spy ? "Um local secreto e uma função por pessoa. Quem está improvisando?" : "Uma palavra secreta. Dê pistas e tente descobrir quem está blefando.");
    setText("#impostorsTitle", spy ? "Infiltrados" : "Impostores");
    renderAll();
  }

  function renderImpostors() {
    const max = Math.max(1, Math.floor((state.players.length - 1) / (spy ? 2 : 1)));
    state.impostors = Math.max(1, state.impostors);
    if (state.impostors > max) state.impostors = max;
    $("#impostorOptions").innerHTML = Array.from({ length: max }, (_, index) => index + 1).map((amount) => `<button type="button" class="choice-button ${state.impostors === amount ? "is-selected" : ""}" aria-pressed="${state.impostors === amount}" data-impostors="${amount}">${amount}</button>`).join("");
    $$("#impostorOptions .choice-button").forEach((button) => button.addEventListener("click", () => { state.impostors = Number(button.dataset.impostors); renderImpostors(); renderSummary(); }));
    $("#allImpostorsToggle").checked = state.allowAllImpostors;
    setText("#impostorCountLabel", `${state.impostors} ${state.impostors === 1 ? "impostor" : "impostores"}`);
    setText("#summaryImpostors", `${state.impostors} ${state.impostors === 1 ? "impostor" : "impostores"}`);
    setText("#summaryRareMode", state.allowAllImpostors ? "Todos: modo raro ativo" : "Todos: desativado");
  }

  function renderSegmented(target, items, selected, onChange) {
    const container = $(target);
    container.innerHTML = items.map((item) => `<button type="button" class="${selected === item.value ? "is-selected" : ""}" aria-pressed="${selected === item.value}" data-value="${item.value}">${item.label}</button>`).join("");
    container.querySelectorAll("button").forEach((button) => button.addEventListener("click", () => onChange(button.dataset.value)));
  }

  function renderOptions() {
    renderSegmented("#difficultyOptions", [{ value: "facil", label: "Fácil" }, { value: "normal", label: "Normal" }, { value: "dificil", label: "Difícil" }], state.difficulty, (value) => { state.difficulty = value; renderOptions(); });
    renderSegmented("#hintOptions", [{ value: "off", label: "Não" }, { value: "facil", label: "Fácil" }, { value: "normal", label: "Normal" }, { value: "dificil", label: "Difícil" }], state.hint, (value) => { state.hint = value; renderOptions(); renderSummary(); });
    $("#timerSelect").value = state.timer;
    setText("#summaryHint", `Dica: ${state.hint === "off" ? "desativada" : state.hint}`);
  }

  function renderManualWord() {
    $("#manualWordToggle").checked = state.manualEnabled;
    $("#manualWordArea").classList.toggle("d-none", !state.manualEnabled);
    $("#manualWordInput").value = state.manualWord;
  }

  function renderSummary() {
    if (spy) {
      const count = state.impostors + (state.impostors === 1 ? " infiltrado" : " infiltrados");
      setText("#summaryImpostors", count);
      setText("#impostorCountLabel", count);
      setText("#summaryRareMode", "Infiltrado");
      setText("#summaryCategories", "100 locais secretos");
      setText("#summaryHint", "Sem dicas");
      setText("#summaryTimer", $("#spyTimer").selectedOptions[0].textContent);
      return;
    }
    const timerLabels = { "0": "Sem limite", "60": "1 minuto", "120": "2 minutos", "180": "3 minutos", "300": "5 minutos" };
    setText("#summaryTimer", timerLabels[state.timer] || "Sem limite");
    setText("#summaryHint", `Dica: ${state.hint === "off" ? "desativada" : state.hint}`);
  }

  function renderAll() {
    renderPlayers();
    renderCategories();
    renderImpostors();
    renderOptions();
    renderManualWord();
    renderSummary();
  }

  function openCategoryModal(categoryId = null) {
    state.editingCategoryId = categoryId;
    $("#editingCategoryId").value = categoryId || "";
    const category = categoryId ? state.customCategories[categoryId] : null;
    $("#categoryModalTitle").textContent = category ? "Editar categoria" : "Criar categoria";
    $("#customCategoryName").value = category ? category.name : "";
    $("#customWordsInput").value = category ? category.words.join("\n") : "";
    hideAlert("#categoryModalAlert");
    bootstrap.Modal.getOrCreateInstance($("#categoryModal")).show();
    setTimeout(() => $("#customCategoryName").focus(), 250);
  }

  function saveCategory() {
    const name = $("#customCategoryName").value.trim().replace(/\s+/g, " ");
    const words = $("#customWordsInput").value.split("\n").map((word) => word.trim().replace(/\s+/g, " ")).filter(Boolean).filter((word, index, list) => list.findIndex((item) => normalize(item) === normalize(word)) === index);
    if (!name) { showAlert("Dê um nome para a categoria.", "#categoryModalAlert"); return; }
    if (!words.length) { showAlert("Adicione pelo menos uma palavra.", "#categoryModalAlert"); return; }
    const id = state.editingCategoryId || uid();
    state.customCategories[id] = { id, name, words };
    state.categories = state.categories.filter((slug) => slug !== "aleatorio");
    if (!state.categories.includes(id)) state.categories.push(id);
    save();
    bootstrap.Modal.getInstance($("#categoryModal")).hide();
    renderAll();
    showToast(`Categoria “${name}” salva.`);
  }

  function renderManageCategories() {
    const list = $("#manageCategoryList");
    const categories = Object.values(state.customCategories);
    if (!categories.length) {
      list.innerHTML = '<div class="manage-empty"><i class="bi bi-folder2-open" aria-hidden="true"></i><br>Nenhuma categoria criada ainda.</div>';
      return;
    }
    list.innerHTML = categories.map((category) => `<div class="manage-item"><i class="bi bi-folder2-open" aria-hidden="true"></i><div class="manage-item-copy"><strong>${escapeHtml(category.name)}</strong><small>${category.words.length} ${category.words.length === 1 ? "palavra" : "palavras"}</small></div><button type="button" class="row-icon-btn edit-category" data-category-id="${category.id}" aria-label="Editar ${escapeHtml(category.name)}"><i class="bi bi-pencil" aria-hidden="true"></i></button><button type="button" class="row-icon-btn delete delete-category" data-category-id="${category.id}" aria-label="Excluir ${escapeHtml(category.name)}"><i class="bi bi-trash3" aria-hidden="true"></i></button></div>`).join("");
    $$(".edit-category").forEach((button) => button.addEventListener("click", () => { bootstrap.Modal.getInstance($("#manageModal")).hide(); setTimeout(() => openCategoryModal(button.dataset.categoryId), 200); }));
    $$(".delete-category").forEach((button) => button.addEventListener("click", () => deleteCategory(button.dataset.categoryId)));
  }

  function deleteCategory(id) {
    const category = state.customCategories[id];
    if (!category || !window.confirm(`Excluir a categoria “${category.name}”?`)) return;
    delete state.customCategories[id];
    state.categories = state.categories.filter((slug) => slug !== id);
    if (!state.categories.length) state.categories = ["aleatorio"];
    save();
    renderAll();
    renderManageCategories();
    showToast("Categoria excluída.");
  }

  function openSetup() {
    $("#homeView").classList.add("d-none");
    $("#setupView").classList.remove("d-none");
    window.scrollTo({ top: 0, behavior: state.preferences.animations ? "smooth" : "auto" });
    renderAll();
  }

  function validateStart() {
    if (state.players.length < 3) return "Adicione pelo menos 3 jogadores para começar.";
    if (state.players.length > IMPOSTOR_CORE.MAX_PLAYERS) return `O limite é de ${IMPOSTOR_CORE.MAX_PLAYERS} jogadores. Remova jogadores antes de começar.`;
    if (spy) return "";
    if (!state.categories.length) return "Escolha pelo menos uma categoria.";
    if (state.manualEnabled && !state.manualWord.trim()) return "Digite a palavra manual da partida ou desative essa opção.";
    const emptyCustom = state.categories.filter((slug) => state.customCategories[slug] && !state.customCategories[slug].words.length);
    if (emptyCustom.length) return "Sua categoria personalizada precisa ter pelo menos uma palavra.";
    return "";
  }

  function startGame() {
    const problem = validateStart();
    if (problem) { showAlert(problem); return; }
    const activeConfig = {
      spy, alarm: $("#spyAlarm").checked, questions: $("#spyQuestions").checked, lastChance: $("#lastChance").checked,
      players: [...state.players],
      selectedCategories: [...state.categories],
      customCategories: JSON.parse(JSON.stringify(state.customCategories)),
      impostors: state.impostors,
      allowAllImpostors: state.allowAllImpostors,
      difficulty: state.difficulty,
      hint: state.hint,
      timer: Number(spy ? $("#spyTimer").value : state.timer),
      manualWord: state.manualEnabled ? state.manualWord.trim() : "",
      preferences: { ...state.preferences }
    };
    save();
    sessionStorage.setItem("impostor_active_game", JSON.stringify(activeConfig));
    window.location.href = "jogo.html";
  }

  function bindEvents() {
    $("#spyMode").onclick = () => changeMode(true);
    $("#classicMode").onclick = () => changeMode(false);
    $("#spyTimer").onchange = renderSummary;
    $("#newGameBtn").addEventListener("click", openSetup);
    $("#backToHomeBtn").addEventListener("click", () => { $("#setupView").classList.add("d-none"); $("#homeView").classList.remove("d-none"); window.scrollTo({ top: 0, behavior: "smooth" }); });
    $("#addPlayerBtn").addEventListener("click", addPlayer);
    $("#playerNameInput").addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); addPlayer(); } });
    $("#timerSelect").addEventListener("change", (event) => { state.timer = event.target.value; renderSummary(); });
    $("#allImpostorsToggle").addEventListener("change", (event) => { state.allowAllImpostors = event.target.checked; renderImpostors(); renderSummary(); });
    $("#manualWordToggle").addEventListener("change", (event) => { state.manualEnabled = event.target.checked; renderManualWord(); });
    $("#manualWordInput").addEventListener("input", (event) => { state.manualWord = event.target.value; });
    $("#startGameBtn").addEventListener("click", startGame);
    $("#openCategoryModalBtn").addEventListener("click", () => openCategoryModal());
    $("#selectAllCategoriesBtn").addEventListener("click", selectAllCategories);
    $("#saveCategoryBtn").addEventListener("click", saveCategory);
    $("#manageCategoriesBtn").addEventListener("click", () => { renderManageCategories(); bootstrap.Modal.getOrCreateInstance($("#manageModal")).show(); });
    $("#newCategoryFromManageBtn").addEventListener("click", () => { bootstrap.Modal.getInstance($("#manageModal")).hide(); setTimeout(() => openCategoryModal(), 200); });
    $("#soundToggle").addEventListener("change", (event) => { state.preferences.sound = event.target.checked; save(); });
    $("#animationsToggle").addEventListener("change", (event) => { state.preferences.animations = event.target.checked; save(); document.body.classList.toggle("reduced-motion", !event.target.checked); });
    $("#defaultTimerSelect").addEventListener("change", (event) => { state.preferences.defaultTimer = event.target.value; save(); });
    $("#resetHistoryBtn").addEventListener("click", () => { if (window.confirm("Resetar o histórico de palavras deste navegador?")) { IMPOSTOR_CORE.resetHistory(localStorage); showToast("Histórico resetado."); } });
    $("#clearDataBtn").addEventListener("click", () => { if (window.confirm("Isso apagará jogadores, categorias, histórico e preferências. Continuar?")) { localStorage.clear(); sessionStorage.removeItem("impostor_active_game"); window.location.reload(); } });
    $("#settingsModal").addEventListener("show.bs.modal", () => { $("#soundToggle").checked = state.preferences.sound; $("#animationsToggle").checked = state.preferences.animations; $("#defaultTimerSelect").value = state.preferences.defaultTimer; });
  }

  bindEvents();
  renderAll();
})();
