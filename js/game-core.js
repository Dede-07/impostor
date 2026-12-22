(function () {
  const HISTORY_KEY = "impostor_history_v1";
  const MAX_PLAYERS = 30;

  function normalize(value) {
    return String(value || "").trim().toLocaleLowerCase("pt-BR");
  }

  function slugify(value) {
    return normalize(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "custom";
  }

  function customEntries(customCategories) {
    return Object.values(customCategories || {}).map((category) => ({
      slug: category.id || `custom-${slugify(category.name)}`,
      name: category.name,
      entries: (category.words || []).map((word) => ({
        palavra: word,
        dica: {
          facil: `É algo de ${category.name.toLowerCase()}.`,
          normal: "Faz parte de um assunto conhecido pelo grupo.",
          dificil: "Pode aparecer em uma conversa."
        }
      }))
    }));
  }

  function buildCategories(customCategories) {
    const builtIn = Object.entries(window.PALAVRAS || {}).map(([slug, entries]) => ({
      slug,
      name: (window.CATEGORIAS && window.CATEGORIAS[slug] && window.CATEGORIAS[slug].nome) || slug,
      entries
    }));
    return builtIn.concat(customEntries(customCategories));
  }

  function selectedCategoryRecords(selectedSlugs, customCategories) {
    const all = buildCategories(customCategories);
    const bySlug = new Map(all.map((category) => [category.slug, category]));
    const explicit = (selectedSlugs || []).filter((slug) => slug !== "aleatorio").map((slug) => bySlug.get(slug)).filter(Boolean);
    if ((selectedSlugs || []).includes("aleatorio")) {
      const candidates = all.filter((category) => category.entries.length && !explicit.some((item) => item.slug === category.slug));
      if (candidates.length) explicit.push(candidates[Math.floor(Math.random() * candidates.length)]);
    }
    return explicit;
  }

  function buildPool(selectedSlugs, customCategories) {
    const records = selectedCategoryRecords(selectedSlugs, customCategories);
    const seen = new Set();
    return records.flatMap((category) => category.entries.map((entry) => ({
      ...entry,
      categoria: category.slug,
      categoriaNome: category.name
    }))).filter((entry) => {
      const key = normalize(entry.palavra);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function selectionKey(selectedSlugs, customCategories) {
    const labels = selectedCategoryRecords(selectedSlugs, customCategories).map((item) => item.slug).sort();
    return labels.length ? labels.join("|") : "sem-categoria";
  }

  function readHistory(storage) {
    try {
      return JSON.parse(storage.getItem(HISTORY_KEY) || "{}");
    } catch (error) {
      return {};
    }
  }

  function writeHistory(storage, history) {
    storage.setItem(HISTORY_KEY, JSON.stringify(history));
  }

  function chooseWord(selectedSlugs, customCategories, storage, difficulty = "normal") {
    const records = selectedCategoryRecords(selectedSlugs, customCategories);
    const seen = new Set();
    const pool = records.flatMap((category) => category.entries.map((entry) => ({
      ...entry,
      categoria: category.slug,
      categoriaNome: category.name
    }))).filter((entry) => {
      const key = normalize(entry.palavra);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (!pool.length) throw new Error("Nenhuma palavra disponível para as categorias selecionadas.");
    const key = records.map((item) => item.slug).sort().join("|") || "sem-categoria";
    const history = readHistory(storage);
    const used = new Set((history[key] || []).map(normalize));
    const difficultyPool = difficulty === "facil"
      ? pool.filter((entry) => entry.palavra.length <= 14 && !entry.palavra.includes("/"))
      : difficulty === "dificil"
        ? pool.filter((entry) => entry.palavra.length >= 8 || entry.palavra.includes(" "))
        : pool;
    const usablePool = difficultyPool.length >= Math.min(5, pool.length) ? difficultyPool : pool;
    let available = usablePool.filter((entry) => !used.has(normalize(entry.palavra)));
    if (!available.length) {
      history[key] = [];
      available = usablePool;
    }
    const chosen = available[Math.floor(Math.random() * available.length)];
    history[key] = [...new Set([...(history[key] || []), chosen.palavra])].slice(-pool.length);
    writeHistory(storage, history);
    return { ...chosen, selectionKey: key };
  }

  function chooseImpostorIndexes(totalPlayers, count) {
    const indexes = Array.from({ length: totalPlayers }, (_, index) => index);
    for (let index = indexes.length - 1; index > 0; index -= 1) {
      const target = Math.floor(Math.random() * (index + 1));
      [indexes[index], indexes[target]] = [indexes[target], indexes[index]];
    }
    return new Set(indexes.slice(0, Math.max(1, Math.min(count, totalPlayers - 1))));
  }

  function chooseImpostors(totalPlayers, count, allowAll = false, allChance = 0.08) {
    const allImpostors = Boolean(allowAll && totalPlayers >= 3 && Math.random() < allChance);
    return {
      indexes: allImpostors ? new Set(Array.from({ length: totalPlayers }, (_, index) => index)) : chooseImpostorIndexes(totalPlayers, count),
      allImpostors,
      chance: allChance
    };
  }

  function fallbackHint(categoryName, level) {
    const name = String(categoryName || "categoria").toLowerCase();
    if (level === "facil") return `É algo de ${name}.`;
    if (level === "dificil") return "Pode aparecer em uma conversa.";
    return `Tem relação com ${name}.`;
  }

  function hintFor(entry, level) {
    if (!entry || level === "off") return "";
    return (entry.dica && entry.dica[level]) || fallbackHint(entry.categoriaNome, level);
  }

  function resetHistory(storage, selectionKeyValue) {
    const history = readHistory(storage);
    if (selectionKeyValue) delete history[selectionKeyValue];
    else Object.keys(history).forEach((key) => delete history[key]);
    writeHistory(storage, history);
  }

  window.IMPOSTOR_CORE = {
    HISTORY_KEY,
    MAX_PLAYERS,
    normalize,
    slugify,
    buildCategories,
    buildPool,
    selectionKey,
    chooseWord,
    chooseImpostorIndexes,
    chooseImpostors,
    hintFor,
    resetHistory,
    readHistory
  };
})();
