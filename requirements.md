# IMPOSTOR — Requisitos do produto

## Objetivo

Criar um jogo web de dedução social, em português brasileiro, que funcione no navegador sem backend. Vários jogadores recebem uma palavra comum; um ou mais impostores recebem apenas seu papel e, opcionalmente, uma dica que nunca revela a palavra.

## Stack e restrições

- HTML5, CSS3, JavaScript Vanilla, Bootstrap 5, Bootstrap Icons e Font Awesome.
- Sem React, Vue, Angular, Node.js, jQuery ou outros frameworks JavaScript.
- Interface sem emojis; usar apenas ícones das bibliotecas carregadas.
- Mobile-first, responsiva de 360px a desktop.
- Dados de uso local em `localStorage`; partida em andamento em `sessionStorage`.

## Fluxo

1. Landing page com nome, frase, ação de novo jogo e tutorial.
2. Configuração com jogadores, impostores, categorias, dificuldade, dica opcional e cronômetro.
3. Resumo e início da partida.
4. Distribuição individual com tela de passar o celular e limpeza do dado privado anterior.
5. Rodada com cronômetro opcional.
6. Revelação do impostor e da palavra.
7. Resultado com jogar novamente ou nova configuração.

## Jogadores

- Mínimo de 3.
- Máximo de 30.
- Não aceitar nome vazio ou duplicado, comparando sem diferenciar maiúsculas/minúsculas.
- Adicionar, editar e remover.
- Persistir lista e exibir contador.

## Palavras e categorias

- Banco inicial amplo, categorizado, com pelo menos dezenas de itens nas principais categorias.
- Categorias padrão: Animais, Comidas, Bebidas, Países, Cidades, Profissões, Objetos, Lugares, Esportes, Filmes, Séries, Personagens, Jogos, Tecnologia, Marcas, Celebridades, Música, Natureza, Transporte, Escola, Internet, Cultura, História, Viagens, Casa, Roupas, Corpo humano e Entretenimento.
- Categoria Aleatório escolhe uma categoria automaticamente.
- Seleção de uma ou várias categorias.
- Categorias customizadas com criação, edição, inclusão, edição e remoção de palavras, exclusão e persistência.
- Palavra manual opcional por partida.

## Sorteio e segurança

- Quantidade máxima normal de impostores = número de jogadores menos 1, incluindo a opção de 3 impostores quando houver jogadores suficientes.
- Opção independente e desativada por padrão para permitir o modo raro de todos os jogadores serem impostores; quando ativada, a chance é baixa e controlada pelo motor da partida.
- No sorteio normal, sempre manter pelo menos um jogador normal.
- Anti-repetição baseado na seleção efetiva de categorias e salvo no localStorage.
- Reiniciar o histórico da seleção quando todos os itens forem utilizados.
- Nunca expor a palavra ou a lista de impostores antes da revelação.
- Limpar o conteúdo privado ao trocar de jogador.

## Dicas e dificuldade

- Dificuldade: fácil, normal, difícil; padrão normal.
- Dica do impostor: desativada, fácil, normal ou difícil; padrão desativada.
- Dicas específicas por palavra quando existirem, com fallback genérico por categoria.

## Experiência

- Fundo escuro sofisticado, cards, glassmorphism discreto, gradientes e bordas arredondadas.
- Microinterações de foco, hover, pressed, entrada, flip e revelação.
- Respeitar `prefers-reduced-motion`.
- Som opcional via Web Audio API, desligado por padrão.
- Configurações gerais: som, animações, cronômetro padrão, gestão de categorias, histórico e limpeza de dados com confirmação.
- Acessibilidade com labels, `aria-label`, foco, teclado e mensagens que não dependem apenas de cor.

## Entrega e validação

- Arquivos separados e legíveis.
- Runtime estático sem backend.
- Rota `/` e `/jogo.html` declaradas em `manus-routes.json`.
- Verificar sintaxe JavaScript, contagem de banco, HTTP 200, fluxo de navegação, validações e responsividade no Preview.
