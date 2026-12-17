# IMPOSTOR — Arquitetura e direção visual

## Arquitetura

Aplicação estática, sem backend, servida diretamente pelo navegador. O projeto usa HTML5 sem framework, Bootstrap 5 para os primitivos responsivos, Bootstrap Icons e Font Awesome para iconografia, CSS próprio para identidade visual e JavaScript Vanilla separado por responsabilidade.

- `index.html`: landing page, tutorial, configuração, gestão de jogadores, categorias, opções e configurações gerais.
- `jogo.html`: distribuição individual das cartas, rodada, cronômetro, revelação e resultado.
- `js/palavras.js`: banco inicial categorizado, metadados de categorias e dicas.
- `js/game-core.js`: regras puras de seleção, anti-repetição, sorteio e dica.
- `js/app.js`: estado da configuração, localStorage, componentes de configuração e modais.
- `js/jogo.js`: estado efêmero da partida, transições da tela de jogo, limpeza de informação privada, timer e áudio.
- `css/style.css`: tokens visuais, layout responsivo, microinterações e estados de foco.

Persistência:

- `localStorage`: jogadores, preferências, categorias customizadas e histórico de palavras.
- `sessionStorage`: apenas a partida ativa entre `index.html` e `jogo.html`.

A seleção de palavras é feita contra o conjunto efetivo das categorias escolhidas. O histórico é indexado por uma chave estável derivada da seleção e reinicia automaticamente quando todo o conjunto já foi usado. Dica do impostor nunca contém a palavra real. A quantidade normal permite até três impostores conforme o total de jogadores; o modo independente “Todos impostores” usa uma chance rara de 8% somente quando habilitado pelo grupo.

## Design

Três direções consideradas:

1. **Noir editorial — 0,06**: uma mesa de investigação contemporânea, com grafite, marfim e coral queimado, tipografia condensada e recortes assimétricos.
2. **Terminal sofisticado — 0,04**: alto contraste, monoespaçada e sinais de interface operacional, com menos calor humano.
3. **Clube noturno minimalista — 0,08**: fundo carvão, prata e acento âmbar, com ritmo mais luxuoso e menos narrativo.

Escolhida: **Noir editorial**.

### Design Movement

Noir editorial contemporâneo: suspense de uma sala de investigação com o refinamento visual de uma revista cultural, sem cair em neon ou estética gamer genérica.

### Core Principles

- Informação em camadas: a tela sempre revela apenas o próximo passo.
- Contraste funcional: coral orienta ação; marfim comunica; cinzas organizam.
- Ritual curto: cada interação tem peso e resposta visual, mas nunca atrasa a partida.
- Mobile first real: alvos de toque grandes, leitura em uma mão e transições que escondem informação privada.

### Color Philosophy

O grafite profundo cria a atmosfera e reduz distrações. O marfim dá ao conteúdo a sensação de carta impressa, evitando o aspecto tecnológico frio. O coral queimado é a assinatura do jogo: quente o suficiente para sugerir tensão, contido o suficiente para continuar elegante. Verde sálvia e âmbar aparecem apenas como estados semânticos.

### Layout Paradigm

A configuração usa uma coluna editorial com blocos em trilha vertical e um resumo fixo no rodapé mobile. A landing page trabalha com uma composição de palco: o wordmark fica ancorado à esquerda e um “arquivo confidencial” abstrato ocupa a direita. A tela de jogo abandona a navegação comum e concentra uma carta no centro, com metadados mínimos ao redor.

### Signature Elements

- Marca `I/` como monograma recortado, usada em favicon e cabeçalho.
- “Linha de evidência” coral em títulos e cards selecionados.
- Cartas com moldura interna, textura pontilhada e carimbo tipográfico em vez de imagens decorativas.
- Hierarquia de carta reforçada: a palavra normal ocupa o centro como um objeto de evidência; o papel de impostor usa coral ampliado como alerta principal.

### Interaction Philosophy

A interface responde em menos de um gesto: foco visível, pressed state, atualização imediata de contadores e mensagens de validação no contexto. Modais são reservados para tarefas de criação/gestão. Durante a partida, a interface funciona como um ritual linear, sem menus que possam vazar informação.

### Animation

Entrada com fade e subida curta; cards selecionáveis com elevação de 2px; carta com flip 3D; revelação final com máscara e escala; timer muda de estado por cor e peso, não por piscadas agressivas. A preferência `prefers-reduced-motion` elimina deslocamentos e reduz o flip a um fade.

### Typography System

`Manrope` para corpo e controles, por ser legível em telas pequenas; `Space Grotesk` para display e números de suspense; `IBM Plex Mono` para etiquetas, timer e metadados. Hierarquia: display compacto, títulos em caixa alta com tracking moderado, corpo entre 15–17px e labels em mono com 0,14em de espaçamento.

### Brand Essence

Um jogo de dedução social para grupos que querem começar em segundos, esconder a informação certa e transformar qualquer mesa em uma investigação. Personalidade: **intrigante, afiado, acolhedor**.

### Brand Voice

CTAs são diretos e rituais, nunca burocráticos. Exemplo: “ENTRAR NA SALA” e “PASSE O CELULAR”. Microcopy: “Todos sabem alguma coisa. Só um sabe menos.”

### Wordmark & Logo

O wordmark usa `IMPOSTOR` em caixa alta, com o `O` tratado como um círculo interrompido por uma linha vertical — uma pista visual de que algo está faltando. O monograma `I/` acompanha o cabeçalho.

### Signature Brand Color

Coral queimado `#E7795C`, usado em ações primárias, linhas de evidência e momentos de revelação.
