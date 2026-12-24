(() => {
  const questions = [
    "Você viria aqui de chinelo?", "O que mudaria se faltasse luz?", "Quem manda aqui?",
    "Você ganha ou gasta dinheiro aqui?", "O que costuma estar nas suas mãos?",
    "O que você faria se alguém gritasse?", "Você traria uma criança?", "Qual cheiro chama sua atenção?",
    "O que seria estranho encontrar no chão?", "Você ficaria aqui até de madrugada?",
    "O que você tem medo de tocar?", "O que faria você sair correndo?", "Você precisa chegar cedo?",
    "Qual barulho você mais ouve?", "O que você esconderia de um visitante?",
    "Você poderia tirar uma soneca aqui?", "O que você costuma vestir?", "Dá para trabalhar sentado?",
    "Quem você chamaria se algo desse errado?", "Como você explicaria seu dia para uma criança?",
    "Se começasse a chover, mudaria seus planos?", "O que alguém novato faria de errado?",
    "O que você faria se encontrasse seu chefe aqui?", "Você prefere vir sozinho ou em grupo?",
    "Qual seria o pior momento para espirrar?", "O que você levaria embora de lembrança?",
    "O que você faria com uma hora livre?", "Qual é a primeira coisa que você procura ao chegar?",
    "Você gostaria de passar seu aniversário aqui?", "Qual parte do seu dia exige mais paciência?",
    "Por que alguém seria expulso daqui?", "O que você não gostaria de perder aqui?",
    "Como você percebe que está na hora de ir embora?", "Você aceitaria trazer um cachorro?",
    "O que seria difícil explicar em uma foto?", "Que tipo de pessoa te atrapalha mais aqui?",
    "Você precisa pedir permissão para entrar?", "O que você faz quando ninguém está olhando?",
    "Você conseguiria conversar em voz baixa?", "O que faria se chegasse duas horas atrasado?"
  ];

  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function deal(config, previous) {
    const places = Object.values(window.LOCAIS_INFILTRADO).flatMap(group => Object.entries(group));
    const [place, jobs] = shuffle(places.filter(([name]) => name !== previous))[0];
    const spies = IMPOSTOR_CORE.chooseImpostorIndexes(config.players.length, config.impostors);
    const roles = shuffle(jobs);
    for (const detail of ["com pressa", "de mau humor", "com sono", "no primeiro dia", "de saída"]) {
      roles.push(...shuffle(jobs).map(job => job + " · " + detail));
    }
    const hand = shuffle(roles.slice(0, config.players.length - spies.size));
    return {
      word: { palavra: place }, phase: "distribution", currentIndex: 0, round: 0,
      questions: shuffle(questions), question: 0,
      players: config.players.map((name, id) => ({
        name, id, isImpostor: spies.has(id), role: spies.has(id) ? null : hand.pop()
      }))
    };
  }

  function duration(count, round, manual) {
    if (manual) return manual;
    const minutes = count <= 5 ? 3 : count <= 8 ? 4 : count <= 12 ? 5 : count <= 16 ? 6 : count <= 20 ? 8 : 10;
    return minutes * (round === 1 ? 60 : 30);
  }

  function outcome(players) {
    const active = players.filter(p => !p.out);
    const spies = active.filter(p => p.isImpostor).length;
    if (!spies) return "Inocentes venceram! Todos os infiltrados saíram.";
    if (2 * spies >= active.length) return "Infiltrados venceram! Restam tantos infiltrados quanto inocentes.";
    return "";
  }

  window.INFILTRADO = { deal, duration, outcome, shuffle };
})();
