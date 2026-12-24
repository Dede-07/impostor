import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import vm from "node:vm";

const storage = new Map();
const context = {
  window: {},
  localStorage: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key)
  },
  console,
  Math: Object.create(Math)
};
vm.createContext(context);
vm.runInContext(readFileSync("js/palavras.js", "utf8"), context);
vm.runInContext(readFileSync("js/game-core.js", "utf8"), context);

const { PALAVRAS, CATEGORIAS, PALAVRAS_TOTAL } = context.window;
assert.equal(Object.keys(CATEGORIAS).length, 28, "o banco deve ter todas as categorias padrão");
assert.ok(PALAVRAS_TOTAL >= 500, `banco inicial pequeno: ${PALAVRAS_TOTAL}`);
for (const [slug, entries] of Object.entries(PALAVRAS)) {
  assert.ok(entries.length >= 15, `categoria ${slug} precisa de variedade`);
  assert.ok(entries.every((entry) => entry.palavra && entry.dica.facil && entry.dica.normal && entry.dica.dificil));
}

const core = context.window.IMPOSTOR_CORE;
assert.equal(core.MAX_PLAYERS, 30, "o limite deve permitir até 30 jogadores");
assert.equal(core.chooseImpostorIndexes(core.MAX_PLAYERS, core.MAX_PLAYERS - 1).size, 29, "a distribuição deve suportar 30 jogadores");
const used = [];
for (let index = 0; index < PALAVRAS.comidas.length; index += 1) {
  used.push(core.chooseWord(["comidas"], {}, context.localStorage).palavra);
}
assert.equal(new Set(used).size, PALAVRAS.comidas.length, "anti-repetição falhou antes de esgotar a seleção");
const next = core.chooseWord(["comidas"], {}, context.localStorage).palavra;
assert.ok(PALAVRAS.comidas.some((entry) => entry.palavra === next), "a seleção não reiniciou após esgotar o conjunto");

const impostors = core.chooseImpostorIndexes(6, 2);
assert.equal(impostors.size, 2, "quantidade de impostores incorreta");
assert.ok([...impostors].every((index) => index >= 0 && index < 6));
assert.ok(impostors.size < 6, "a regra deve manter jogadores normais");
assert.equal(core.chooseImpostorIndexes(6, 3).size, 3, "3 impostores precisam ser permitidos");

const originalRandom = context.Math.random;
context.Math.random = () => 0.01;
const rareAll = core.chooseImpostors(6, 1, true, 0.08);
assert.equal(rareAll.allImpostors, true, "o modo raro deve conseguir sortear todos impostores");
assert.equal(rareAll.indexes.size, 6, "todos os jogadores precisam receber o papel no modo raro");
context.Math.random = originalRandom;

const routes = JSON.parse(readFileSync("manus-routes.json", "utf8"));
assert.deepEqual(routes.routes.map((route) => route.path), ["/", "/index.html", "/jogo.html"]);
const homeHtml = readFileSync("index.html", "utf8");
const appJs = readFileSync("js/app.js", "utf8");
assert.match(homeHtml, /id="selectAllCategoriesBtn"/, "o botão de selecionar todas precisa existir");
assert.match(appJs, /function selectAllCategories\(\)/, "a ação de selecionar todas precisa existir");
const manifest = JSON.parse(readFileSync("manifest.webmanifest", "utf8"));
assert.equal(manifest.short_name, "IMPOSTOR", "o PWA precisa ter o nome curto correto");
assert.equal(manifest.display, "standalone", "o PWA precisa abrir como aplicativo");
assert.equal(manifest.icons.length, 2, "o PWA precisa declarar os dois ícones principais");
assert.match(homeHtml, /rel="manifest"/, "a página inicial precisa carregar o manifesto PWA");
assert.match(readFileSync("js/pwa.js", "utf8"), /serviceWorker\.register/, "o service worker precisa ser registrado");
console.log(`Validação do IMPOSTOR: OK — ${PALAVRAS_TOTAL} palavras, ${Object.keys(CATEGORIAS).length} categorias.`);

context.IMPOSTOR_CORE = core;
for (const file of ["locais", "infiltrado"]) {
  vm.runInContext(readFileSync("js/" + file + ".js", "utf8"), context);
}
const spy = context.window.INFILTRADO;
const groups = Object.values(context.window.LOCAIS_INFILTRADO);
assert.equal(groups.length, 5);
assert.equal(new Set(groups.flatMap(group => Object.keys(group))).size, 100);
for (const group of groups) {
  assert.equal(Object.keys(group).length, 20);
  for (const jobs of Object.values(group)) assert.equal(new Set(jobs).size, 5);
}
for (let count = 3; count <= 30; count++) {
  for (let n = 1; n * 2 < count; n++) {
    const game = spy.deal({ players: Array.from({length: count}, (_, i) => "Pessoa " + i), impostors: n });
    const spies = game.players.filter(p => p.isImpostor);
    const others = game.players.filter(p => !p.isImpostor);
    assert.equal(spies.length, n);
    assert.ok(spies.every(p => p.role === null));
    assert.equal(new Set(others.map(p => p.role)).size, count - n);
    assert.equal(spy.outcome(game.players), "");
    others.slice(n).forEach(p => p.out = true);
    assert.match(spy.outcome(game.players), /^Infiltrados venceram/);
    spies.forEach(p => p.out = true);
    assert.match(spy.outcome(game.players), /^Inocentes venceram/);
  }
}
assert.equal(spy.duration(6, 1, 0), 240);
assert.equal(spy.duration(5, 2, 0), 90);
assert.equal(spy.duration(5, 2, 300), 300);
const worker = readFileSync("service-worker.js", "utf8");
for (const path of JSON.parse(worker.match(/const files = (\[[\s\S]*?\]);/)[1])) {
  assert.ok(readFileSync(path).length, path);
}
console.log("Infiltrado e arquivos offline OK");
