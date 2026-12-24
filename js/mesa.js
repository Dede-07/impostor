// Uma única tela pública depois da distribuição das cartas.
window.createTable = function (state, config, ui) {
  const root = document.querySelector("#spyView");
  const active = () => state.players.filter(p => !p.out);
  const name = player => ui.escapeHtml(player.name);
  const button = (action, label, primary = false) =>
    `<button type="button" class="btn ${primary ? "btn-primary" : "btn-outline-light"}" data-action="${action}">${label}</button>`;
  const list = () => '<div class="vote-list">' + active().map(p => button(p.id, name(p))).join("") + '</div>';
  const clock = seconds => [Math.floor(seconds / 60), seconds % 60].map(v => String(v).padStart(2, "0")).join(":");
  const seconds = () => INFILTRADO.duration(active().length, state.round + 1, config.timer);

  function start() {
    state.duration = seconds();
    state.round++;
    state.starter = INFILTRADO.shuffle(active())[0].id;
    state.offset = state.question + (state.round > 1 ? 1 : 0);
    resume(state.duration * 1000);
  }

  function resume(ms) {
    state.deadline = Date.now() + ms;
    show("questions");
  }

  function tick() {
    const left = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    if (!left) {
      ui.alarm();
      show("vote");
      return;
    }
    root.querySelector("time").textContent = clock(left);
    root.querySelector("time").classList.toggle("urgent", left <= 10);
    if (config.questions) {
      state.question = state.offset + Math.floor((state.duration - left) / 15);
      root.querySelector("#question").textContent = state.questions[state.question % state.questions.length];
    }
  }

  function eliminate(player, reason) {
    player.out = true;
    state.message = name(player) + (player.isImpostor ? " era infiltrado." : " era inocente.") + " " + reason;
    state.winner = INFILTRADO.outcome(state.players);
    show(state.winner ? "finished" : "removed");
  }

  function show(phase) {
    ui.stop();
    document.querySelector("#footerTime").textContent = "";
    state.phase = phase;
    ui.save();
    ui.visible("spyView");
    ui.progress("INFILTRADO", "RODADA " + state.round);
    const player = state.players[state.selected];
    let content;
    switch (phase) {
      case "questions":
        content = `<time></time><h2>${name(state.players[state.starter])} começa</h2>
          <p>Quem responde faz a próxima pergunta. Não devolva a pergunta. Priorize quem ainda não respondeu.</p>
          ${config.questions ? '<div class="prompt"><span class="eyebrow">Pergunta sugerida</span><strong id="question"></strong>' + button("another","Outra pergunta") + '</div>' : ""}
          ${button("claim","Sou o infiltrado",true)}${button("pause","Pausar")}`;
        break;
      case "pause":
        content = `<h2>Pausa</h2><time>${clock(Math.ceil(state.left / 1000))}</time>${button("resume","Continuar",true)}`;
        break;
      case "claim":
        content = "<h2>Quem se revelou?</h2><p>Escolha seu nome. Um palpite errado ou uma declaração falsa elimina você.</p>" + list() + button("resume","Cancelar");
        break;
      case "vote":
        content = "<h2>Tempo esgotado!</h2><p>Votem juntos e selecionem quem recebeu mais votos. Em empate, deem 15 segundos de defesa a cada suspeito e votem de novo entre eles.</p>" +
          list() + button("tie","O empate continuou");
        break;
      case "confirm":
        content = `<h2>Eliminar ${name(player)}?</h2>${button("remove","Confirmar eliminação",true)}${button("vote","Voltar")}`;
        break;
      case "guess":
        content = `<h2>${name(player)} é infiltrado!</h2><p>Diga o local em voz alta. Os inocentes confirmam o palpite sem entregar a resposta.</p>
          ${button("right","Acertou o local",true)}${button("wrong","Errou o local")}`;
        break;
      case "removed":
        content = `<h2>${state.message}</h2><p>Quem saiu não participa mais. Mantenham o mesmo local e as mesmas funções.</p>
          ${button("next","Próxima rodada · " + clock(seconds()),true)}`;
        break;
      case "finished":
        content = `<h2>${state.winner}</h2><p>${state.message}</p>
          <div class="prompt"><span class="eyebrow">Local secreto</span><strong>${ui.escapeHtml(state.word.palavra)}</strong>
          <span class="eyebrow">Infiltrados</span>${state.players.filter(p => p.isImpostor).map(name).join(", ")}</div>
          ${button("again","Jogar novamente",true)}${button("home","Nova configuração")}`;
        break;
    }
    root.innerHTML = `<span class="eyebrow">Rodada ${state.round} · ${active().length} em jogo</span>` + content;
    window.scrollTo(0, 0);
    if (phase === "questions") {
      ui.interval(tick);
      tick();
    }
  }

  root.onclick = event => {
    const action = event.target.closest("button")?.dataset.action;
    if (!action) return;
    const player = state.players[state.selected];
    switch (action) {
      case "pause":
      case "claim":
        state.left = state.deadline - Date.now();
        if (state.left <= 0) return tick();
        return show(action);
      case "resume": return resume(state.left);
      case "another":
        state.offset++;
        tick();
        return ui.save();
      case "vote": return show("vote");
      case "tie":
        if (confirm("Começar outra rodada sem eliminar ninguém?")) start();
        return;
      case "remove":
        if (player.isImpostor && config.lastChance) return show("guess");
        return eliminate(player, "");
      case "wrong":
        if (confirm("Confirmar que o palpite estava errado?")) eliminate(player, "Errou o palpite.");
        return;
      case "right":
        if (!confirm("Confirmar o acerto e encerrar a partida?")) return;
        state.winner = "Infiltrados venceram!";
        state.message = name(player) + " acertou o local.";
        return show("finished");
      case "next": return start();
      case "again": return ui.again();
      case "home": return ui.home();
      default:
        state.selected = Number(action);
        if (state.phase === "vote") return show("confirm");
        if (!confirm("Confirmar que " + state.players[state.selected].name + " se declarou infiltrado? Se for inocente, será eliminado.")) return;
        if (!state.players[state.selected].isImpostor) {
          return eliminate(state.players[state.selected], "Declaração falsa.");
        }
        return show("guess");
    }
  };
  return { start, show };
};
