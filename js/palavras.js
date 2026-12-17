/* Banco inicial do IMPOSTOR. As listas brutas são convertidas em objetos com dicas. */
(function () {
  const METADADOS_CATEGORIAS = {
    animais: { nome: "Animais", descricao: "Seres que respiram, correm ou voam.", dica: "É um animal." },
    comidas: { nome: "Comidas", descricao: "Sabores que aparecem à mesa.", dica: "É uma comida." },
    bebidas: { nome: "Bebidas", descricao: "Algo servido em um copo ou taça.", dica: "É uma bebida." },
    paises: { nome: "Países", descricao: "Lugares com fronteiras e culturas próprias.", dica: "É um país." },
    cidades: { nome: "Cidades", descricao: "Grandes lugares cheios de histórias.", dica: "É uma cidade." },
    profissoes: { nome: "Profissões", descricao: "Pessoas e ofícios que movem o mundo.", dica: "É uma profissão." },
    objetos: { nome: "Objetos", descricao: "Coisas que cabem na rotina.", dica: "É um objeto." },
    lugares: { nome: "Lugares", descricao: "Espaços reais ou imaginados.", dica: "É um lugar." },
    esportes: { nome: "Esportes", descricao: "Disputas, movimentos e equipes.", dica: "É um esporte." },
    filmes: { nome: "Filmes", descricao: "Histórias que ganharam uma tela.", dica: "É um filme." },
    series: { nome: "Séries", descricao: "Histórias contadas em episódios.", dica: "É uma série." },
    personagens: { nome: "Personagens", descricao: "Figuras que vivem em histórias.", dica: "É um personagem." },
    jogos: { nome: "Jogos", descricao: "Desafios para jogar sozinho ou em grupo.", dica: "É um jogo." },
    tecnologia: { nome: "Tecnologia", descricao: "Ideias que transformaram a vida moderna.", dica: "É algo ligado à tecnologia." },
    marcas: { nome: "Marcas", descricao: "Nomes reconhecidos no dia a dia.", dica: "É uma marca." },
    celebridades: { nome: "Celebridades", descricao: "Pessoas conhecidas por muita gente.", dica: "É uma pessoa famosa." },
    musica: { nome: "Música", descricao: "Artistas, estilos e canções.", dica: "É algo ligado à música." },
    natureza: { nome: "Natureza", descricao: "Forças e paisagens do mundo natural.", dica: "Faz parte da natureza." },
    transporte: { nome: "Transporte", descricao: "Formas de sair de um lugar e chegar a outro.", dica: "É um meio de transporte." },
    escola: { nome: "Escola", descricao: "Tudo que lembra aula, recreio e aprendizado.", dica: "Faz parte da escola." },
    internet: { nome: "Internet", descricao: "Sites, hábitos e referências da vida online.", dica: "É algo da internet." },
    cultura: { nome: "Cultura", descricao: "Hábitos, criações e símbolos de uma sociedade.", dica: "Faz parte da cultura." },
    historia: { nome: "História", descricao: "Pessoas e momentos que atravessaram o tempo.", dica: "Faz parte da história." },
    viagens: { nome: "Viagens", descricao: "Descobertas feitas longe de casa.", dica: "Tem relação com viagens." },
    casa: { nome: "Casa", descricao: "Coisas que tornam um lar habitável.", dica: "É algo encontrado em casa." },
    roupas: { nome: "Roupas", descricao: "Peças, acessórios e estilos para vestir.", dica: "É algo que se veste." },
    corpo: { nome: "Corpo humano", descricao: "Partes e sinais do corpo.", dica: "Faz parte do corpo humano." },
    entretenimento: { nome: "Entretenimento", descricao: "Coisas feitas para divertir e passar o tempo.", dica: "Serve para entreter." }
  };

  const bancoBruto = {
    animais: ["Cachorro", "Gato", "Elefante", "Girafa", "Tigre", "Leão", "Pinguim", "Golfinho", "Canguru", "Coelho", "Cavalo", "Macaco", "Tartaruga", "Coruja", "Abelha", "Baleia", "Raposa", "Lobo", "Jacaré", "Panda", "Arara", "Camaleão", "Polvo", "Foca", "Morcego", "Rinoceronte", "Zebra", "Pavão", "Caranguejo", "Formiga"],
    comidas: ["Pizza", "Hambúrguer", "Lasanha", "Sushi", "Coxinha", "Feijoada", "Tapioca", "Pastel", "Pipoca", "Brigadeiro", "Pão de queijo", "Acarajé", "Risoto", "Panqueca", "Salada", "Macarrão", "Churrasco", "Bolo", "Sorvete", "Batata frita", "Escondidinho", "Moqueca", "Cuscuz", "Ravioli", "Cereal", "Torta", "Mingau", "Omelete", "Pudim", "Queijo"],
    bebidas: ["Café", "Chá", "Suco de laranja", "Refrigerante", "Água de coco", "Limonada", "Chocolate quente", "Vitamina", "Milk-shake", "Água com gás", "Mate", "Caldo de cana", "Vinho", "Cerveja", "Caipirinha", "Espumante", "Chá gelado", "Kombucha", "Cappuccino", "Mojito", "Leite", "Guaraná", "Energético", "Sangria", "Smoothie"],
    paises: ["Brasil", "Argentina", "Chile", "Peru", "Colômbia", "México", "Canadá", "Estados Unidos", "Portugal", "Espanha", "França", "Itália", "Alemanha", "Grécia", "Egito", "Marrocos", "África do Sul", "Japão", "China", "Índia", "Austrália", "Nova Zelândia", "Islândia", "Noruega", "Suécia", "Turquia", "Tailândia", "Coreia do Sul", "Cuba", "Irlanda"],
    cidades: ["São Paulo", "Rio de Janeiro", "Salvador", "Recife", "Belo Horizonte", "Brasília", "Curitiba", "Porto Alegre", "Florianópolis", "Manaus", "Belém", "Nova York", "Londres", "Paris", "Roma", "Tóquio", "Lisboa", "Barcelona", "Cairo", "Sydney", "Veneza", "Amsterdã", "Dubai", "Buenos Aires", "Cidade do México", "Atenas", "Berlim", "Praga", "Seul", "Marrakech"],
    profissoes: ["Médico", "Professor", "Bombeiro", "Piloto", "Chef", "Fotógrafo", "Jornalista", "Advogado", "Arquiteto", "Dentista", "Veterinário", "Engenheiro", "Músico", "Ator", "Designer", "Programador", "Cientista", "Padeiro", "Jardineiro", "Detetive", "Enfermeiro", "Astronauta", "Eletricista", "Barbeiro", "Garçom", "Atleta", "Escritor", "Cabeleireiro", "Psicólogo", "Diretor"],
    objetos: ["Chave", "Guarda-chuva", "Relógio", "Óculos", "Mochila", "Tesoura", "Caderno", "Caneta", "Vela", "Espelho", "Câmera", "Lanterna", "Bússola", "Travesseiro", "Carteira", "Fone de ouvido", "Martelo", "Escova", "Balde", "Cadeado", "Baralho", "Pincel", "Vaso", "Régua", "Binóculo", "Apito", "Garrafa", "Copo", "Toalha", "Chapéu"],
    lugares: ["Praia", "Montanha", "Museu", "Biblioteca", "Hospital", "Cinema", "Restaurante", "Aeroporto", "Estação", "Parque", "Castelo", "Farol", "Deserto", "Floresta", "Ilha", "Praça", "Estádio", "Mercado", "Teatro", "Aquário", "Fazenda", "Caverna", "Ponte", "Acampamento", "Shopping", "Cemitério", "Laboratório", "Porto", "Igreja", "Mirante"],
    esportes: ["Futebol", "Basquete", "Vôlei", "Tênis", "Natação", "Surfe", "Skate", "Ciclismo", "Boxe", "Judô", "Atletismo", "Ginástica", "Beisebol", "Golfe", "Esgrima", "Remo", "Arco e flecha", "Escalada", "Handebol", "Rugby", "Patinação", "Hipismo", "Boliche", "Polo aquático", "Karatê", "Fórmula 1", "Tênis de mesa", "Críquete"],
    filmes: ["Titanic", "O Poderoso Chefão", "Matrix", "Jurassic Park", "Toy Story", "O Rei Leão", "Interestelar", "Parasita", "A Origem", "Forrest Gump", "Clube da Luta", "Pulp Fiction", "Avatar", "O Iluminado", "Coringa", "Shrek", "Frozen", "Gladiador", "Rocky", "De Volta para o Futuro", "O Senhor dos Anéis", "Harry Potter", "Homem-Aranha", "Procurando Nemo", "Os Incríveis", "Tubarão", "Barbie", "Mamma Mia", "Pantera Negra", "Divertida Mente"],
    series: ["Friends", "The Office", "Breaking Bad", "Stranger Things", "The Crown", "Dark", "Round 6", "The Last of Us", "Game of Thrones", "Wandinha", "A Grande Família", "Chaves", "Cobra Kai", "The Simpsons", "Black Mirror", "Bridgerton", "Lost", "The Boys", "Modern Family", "Sherlock", "Narcos", "Arcane", "Ted Lasso", "The Bear", "Succession", "Grey's Anatomy", "La Casa de Papel", "House", "Peaky Blinders", "The Mandalorian"],
    personagens: ["Harry Potter", "Sherlock Holmes", "Mickey Mouse", "Batman", "Superman", "Mulher-Maravilha", "Cinderela", "Pinóquio", "Hulk", "Homem de Ferro", "Darth Vader", "Yoda", "Gandalf", "Frodo", "Indiana Jones", "James Bond", "Chaves", "Mônica", "Cebolinha", "Snoopy", "Pikachu", "Mario", "Homer Simpson", "Bob Esponja", "Wolverine", "Elsa", "Jack Sparrow", "Peter Pan", "Shrek", "Po"],
    jogos: ["Xadrez", "Banco Imobiliário", "Uno", "Detetive", "Imagem e Ação", "War", "Minecraft", "Tetris", "Pac-Man", "Mario Kart", "The Sims", "Fortnite", "FIFA", "GTA", "Among Us", "Zelda", "Pokémon", "Dominó", "Dama", "Jenga", "Sinuca", "Cabo de guerra", "Caça-palavras", "Stop", "Batalha naval", "League of Legends", "Rocket League", "Dungeons & Dragons", "Candy Crush", "Karaokê"],
    tecnologia: ["Celular", "Robô", "Internet", "Satélite", "Impressora 3D", "Drone", "Aplicativo", "Senha", "Bluetooth", "Fone sem fio", "Videogame", "Teclado", "Mouse", "Notebook", "Tablet", "Realidade virtual", "Inteligência artificial", "Código QR", "Nuvem", "GPS", "Câmera digital", "Smartwatch", "USB", "Servidor", "Podcast", "Streaming", "Wi-Fi", "Tela sensível ao toque", "Bateria", "Algoritmo"],
    marcas: ["Nike", "Adidas", "Apple", "Google", "Coca-Cola", "McDonald's", "Samsung", "Lego", "Disney", "Natura", "Havaianas", "Ferrari", "Netflix", "Amazon", "IKEA", "Starbucks", "Puma", "Toyota", "Nintendo", "Pepsi", "O Boticário", "PlayStation", "Xbox", "YouTube", "Mercado Livre", "Lacoste", "Brahma", "Chanel", "Faber-Castell", "Arezzo"],
    celebridades: ["Pelé", "Ayrton Senna", "Anitta", "Neymar", "Gisele Bündchen", "Fernanda Montenegro", "Silvio Santos", "Taís Araújo", "Caetano Veloso", "Ivete Sangalo", "Rihanna", "Beyoncé", "Taylor Swift", "Elvis Presley", "Michael Jackson", "Lady Gaga", "Brad Pitt", "Angelina Jolie", "Tom Hanks", "Zendaya", "Keanu Reeves", "Emma Watson", "Oprah Winfrey", "David Beckham", "Adele", "Shakira", "Whindersson Nunes", "Maisa", "Lázaro Ramos", "Marília Mendonça"],
    musica: ["Samba", "Rock", "Jazz", "Forró", "Sertanejo", "Rap", "Funk", "Bossa nova", "Reggae", "Ópera", "Piano", "Violão", "Bateria", "Microfone", "Festival", "Show", "Karaokê", "Vinil", "Playlist", "Refrão", "Melodia", "Banda", "DJ", "Baile", "Guitarra", "Clarinete", "Flauta", "Compositor", "Coro", "Gravadora"],
    natureza: ["Cachoeira", "Vulcão", "Arco-íris", "Tempestade", "Neve", "Oceano", "Rio", "Lago", "Vento", "Trovão", "Relâmpago", "Pôr do sol", "Lua", "Estrela", "Nuvem", "Deslizamento", "Terremoto", "Aurora boreal", "Geada", "Maré", "Ilha", "Cânion", "Mangue", "Pântano", "Oásis", "Duna", "Geleira", "Floco de neve", "Sombra", "Semente"],
    transporte: ["Carro", "Ônibus", "Metrô", "Trem", "Avião", "Bicicleta", "Motocicleta", "Navio", "Barco", "Táxi", "Caminhão", "Helicóptero", "Patinete", "Trator", "Foguete", "Balsa", "Bondinho", "Carruagem", "Submarino", "Ambulância", "Skate", "Caminhonete", "Teleférico", "Van", "Kombi", "Jet ski", "Caiaque", "Dirigível", "Triciclo", "Canoa"],
    escola: ["Sala de aula", "Recreio", "Prova", "Professor", "Lousa", "Mochila", "Uniforme", "Biblioteca", "Cantina", "Laboratório", "Giz", "Caderno", "Boletim", "Formatura", "Diretoria", "Tarefa", "Matemática", "História", "Educação física", "Carteira escolar", "Sinal", "Grupo de trabalho", "Apresentação", "Cola", "Régua", "Compasso", "Merenda", "Quadra", "Excursão", "Férias"],
    internet: ["Blog", "Fórum", "Meme", "Hashtag", "Influenciador", "Live", "Comentário", "Curtida", "Perfil", "Senha", "Navegador", "Link", "Viral", "Notificação", "Emoji", "Streaming", "Videocall", "Download", "Upload", "Podcast", "Thread", "Newsletter", "Avatar", "Filtro", "Feed", "Rede social", "Busca", "Captcha", "Login", "Tendência"],
    cultura: ["Carnaval", "Festa junina", "Folclore", "Artesanato", "Literatura", "Pintura", "Dança", "Teatro", "Cinema", "Museu", "Grafite", "Fotografia", "Poema", "Lenda", "Festival", "Máscara", "Cerâmica", "Escultura", "Biblioteca", "Ritual", "Idioma", "Culinária", "Moda", "Arquitetura", "Quadrinhos", "Música popular", "Cordel", "Circo", "Exposição", "Tradição"],
    historia: ["Pirâmide", "Castelo medieval", "Dinossauro", "Vikings", "Império Romano", "Revolução Francesa", "Independência", "Descobrimento", "Guerra fria", "Egito antigo", "Cleópatra", "Napoleão", "Santos Dumont", "Abolição", "Ditadura", "Renascimento", "Idade Média", "Grécia antiga", "Revolução industrial", "Coroa", "Pergaminho", "Múmia", "Tróia", "Expedição", "Museu histórico", "Tratado", "Monarquia", "República", "Fóssil", "Arqueologia"],
    viagens: ["Passaporte", "Mala", "Hotel", "Mapa", "Praia", "Excursão", "Aventura", "Turismo", "Souvenir", "Guia turístico", "Rodoviária", "Aeroporto", "Imigração", "Roteiro", "Câmbio", "Mochilão", "Acampamento", "Cruzeiro", "Resort", "Trilha", "Destino", "Reserva", "Visto", "Bagagem", "Albergue", "Monumento", "Fotografia", "Férias", "Escala", "Farol"],
    casa: ["Sofá", "Cozinha", "Geladeira", "Cama", "Banheiro", "Varanda", "Tapete", "Cortina", "Chuveiro", "Televisão", "Abajur", "Armário", "Mesa", "Cadeira", "Quadro", "Planta", "Vassoura", "Panela", "Talher", "Prato", "Almofada", "Controle remoto", "Campainha", "Garagem", "Jardim", "Escada", "Despertador", "Aspirador", "Chaveiro", "Lavanderia"],
    roupas: ["Camiseta", "Calça", "Vestido", "Saia", "Bermuda", "Casaco", "Blusa", "Meias", "Tênis", "Sandália", "Bota", "Chinelo", "Chapéu", "Boné", "Cachecol", "Luvas", "Cinto", "Gravata", "Pijama", "Uniforme", "Biquíni", "Jaqueta", "Mochila", "Bolsa", "Colar", "Brinco", "Anel", "Relógio", "Óculos de sol", "Fantasia"],
    corpo: ["Cabeça", "Cabelo", "Olho", "Nariz", "Boca", "Orelha", "Dente", "Pescoço", "Ombro", "Braço", "Mão", "Dedo", "Peito", "Barriga", "Costas", "Perna", "Joelho", "Pé", "Coração", "Cérebro", "Pulmão", "Estômago", "Sangue", "Osso", "Pele", "Músculo", "Unha", "Cotovelo", "Cílios", "Sobrancelha"],
    entretenimento: ["Circo", "Parque de diversões", "Brinquedo", "Revista", "Piada", "Festa", "Show", "Karaokê", "Dança", "Fantasia", "Mágica", "Palhaço", "Aventura", "Hobby", "Coleção", "Quebra-cabeça", "Livro", "Streaming", "Cinema", "Teatro", "Reality show", "Festival", "Passeio", "Charada", "História em quadrinhos", "Cruzadinha", "Bingo", "Gincana", "Piquenique", "Festa do pijama"]
  };

  const dicasEspecificas = {
    Pizza: { facil: "É uma comida.", normal: "Costuma ser compartilhada.", dificil: "Pode aparecer em uma mesa." },
    Titanic: { facil: "É um filme.", normal: "Tem uma história de amor e viagem.", dificil: "O destino não foi tranquilo." },
    Café: { facil: "É uma bebida.", normal: "Muita gente começa o dia com ele.", dificil: "Pode ser forte ou suave." },
    Cachorro: { facil: "É um animal doméstico.", normal: "Costuma viver perto de pessoas.", dificil: "Pode guardar uma casa." },
    Futebol: { facil: "É um esporte com bola.", normal: "Tem torcida e dois times.", dificil: "O objetivo passa por uma rede." },
    "Harry Potter": { facil: "É um personagem de fantasia.", normal: "Estuda em uma escola diferente.", dificil: "Tem uma cicatriz marcante." },
    "São Paulo": { facil: "É uma cidade brasileira.", normal: "É conhecida pelo tamanho e pelo trânsito.", dificil: "Tem uma avenida muito famosa." },
    "Código QR": { facil: "É usado para acessar uma informação.", normal: "Pode ser lido por uma câmera.", dificil: "É formado por pequenos quadrados." },
    "Pão de queijo": { facil: "É uma comida brasileira.", normal: "Combina com café.", dificil: "É redondo e assado." },
    "Guarda-chuva": { facil: "Protege da chuva.", normal: "Pode ficar esquecido na porta.", dificil: "Abre sobre a cabeça." }
  };

  const palavras = Object.fromEntries(Object.entries(bancoBruto).map(([slug, itens]) => {
    const meta = METADADOS_CATEGORIAS[slug];
    return [slug, itens.map((item) => ({
      palavra: item,
      dica: dicasEspecificas[item] || {
        facil: meta.dica,
        normal: `Tem relação com ${meta.nome.toLowerCase()}.`,
        dificil: "Pode aparecer em uma conversa."
      }
    }))];
  }));

  window.PALAVRAS = palavras;
  window.CATEGORIAS = METADADOS_CATEGORIAS;
  window.PALAVRAS_TOTAL = Object.values(palavras).reduce((total, itens) => total + itens.length, 0);
})();
