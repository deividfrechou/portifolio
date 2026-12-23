// dados.js
//
// Aqui ficam as coisas que você vai querer mexer com mais frequência:
// configurações do jogo, caminho das imagens e, principalmente, o CONTEÚDO
// do portfólio (textos, links e a posição de cada construção no mapa).
// A parte "técnica" do jogo está no codigo.js.

// ---------- Configurações gerais ----------
const CONFIG = {
  tamanhoTile: 48,          // tamanho de cada quadradinho do chão, em pixels
  colunas: 88,              // largura do mapa, em quadradinhos
  linhas: 68,               // altura do mapa, em quadradinhos

  velocidadeAndar: 150,     // pixels por segundo andando
  velocidadeCorrer: 250,    // pixels por segundo correndo (Shift, ou joystick até o fim)

  vidaInimigo: 5,           // quantos golpes é preciso para derrotar um vírus
  danoGolpe: 1,             // quanto cada golpe de espada tira da vida do vírus

  pontosPorLocal: 100,      // pontos ganhos ao liberar cada construção
  pontosBonus: 50,          // pontos do cristal secreto

  // false = o minimapa só mostra (com um X) as construções que você já visitou.
  // Mude para true se quiser que ele mostre todas desde o começo.
  minimapaMostraLocais: false,

  alcanceInteracao: 70,     // de que distância dá para ler a placa, abrir o baú etc.
  semente: 20260611,        // muda este número para gerar uma floresta diferente

  github: 'https://github.com/deividfrechou',

  // Contatos do baú e da tela de vitória. Os que estiverem com url vazia ('') não aparecem.
  // Exemplo: { rotulo: 'E-mail', url: 'mailto:seuemail@exemplo.com' }
  contatos: [
    { rotulo: 'GitHub',   url: 'https://github.com/deividfrechou' },
    { rotulo: 'E-mail',   url: '' },
    { rotulo: 'LinkedIn', url: '' }
  ],

  // Nome com que o progresso é salvo no navegador.
  chaveArmazenamento: 'portfolio-deivid-progresso-v2'
};

// ---------- Caminho das imagens ----------
// Todas ficam dentro da pasta "assets". Cada imagem tem uma lista de caminhos:
// o jogo tenta o primeiro e, se o arquivo não existir, tenta o próximo.
const IMAGENS = {
  construcoes: ['assets/construcoes_1.png', 'assets/construcoes.png'],   // prédios e objetos
  personagem:  ['assets/deivao_21ccb0.png', 'assets/deivao.png'],        // o Deivão (anda, corre e ataca)
  virus:       ['assets/virus_1.png', 'assets/virus.png'],               // os inimigos
  mapa:        ['assets/mapa_1.png', 'assets/mapa.png']                  // chão, árvores, flores...
};

// ---------- As construções ----------
// Cada construção é protegida por um vírus. Quando o vírus morre, o painel
// de informação abre sozinho. Campos de cada uma:
//
//   id       nome interno, sem espaços e sem repetir
//   rotulo   nome curto que aparece em cima do prédio
//   nome     título do painel de informação
//   predio   qual desenho usar (veja SPR.predios no codigo.js)
//   col      posição horizontal do centro do prédio, em quadradinhos
//   linha    posição vertical do "chão" do prédio, em quadradinhos
//   inimigo  qual vírus protege: bug, olho, bau, verme, sombra, morcego, virus ou fantasma
//   cor      cor do prédio no minimapa
//   itens    as informações. Pode ser um texto simples ou { t: 'texto', tags: ['a', 'b'] },
//            e as "tags" viram etiquetinhas (ótimo para skills)
//   links    (opcional) botões do painel: { rotulo, url }
//
// Para mudar um prédio de lugar é só mexer em col e linha.
const LOCAIS = [
  {
    id: 'sobre', rotulo: 'Sobre mim', nome: 'Sobre mim',
    predio: 'casa', col: 35.5, linha: 23.6, inimigo: 'bug', cor: '#c0583f',
    itens: [
      'Olá! Eu sou o Deivid: professor de informática há 17 anos e programador web.',
      'Este portfólio é um jogo: cada construção da cidade guarda uma parte da minha história, protegida por um vírus.',
      'Encontre todas as construções, derrote os vírus e descubra tudo sobre mim.'
    ]
  },
  {
    id: 'faculdade', rotulo: 'Faculdade', nome: 'Faculdade — Formação',
    predio: 'faculdade', col: 13.5, linha: 15.4, inimigo: 'olho', cor: '#a8643f',
    itens: [
      'Análise e Desenvolvimento de Sistemas',
      'Curso de Java com Banco de Dados',
      'Programador Web'
    ]
  },
  {
    id: 'empresa', rotulo: 'Empresa', nome: 'Empresa — Experiência profissional',
    predio: 'predio', col: 69.4, linha: 32.5, inimigo: 'bau', cor: '#4a78c2',
    itens: [
      '17 anos como professor de informática.',
      { t: 'Onde trabalhei', tags: ['Escola New Point', 'Data Control', 'Senac', 'Microlins', 'Novo Lar'] }
    ]
  },
  {
    id: 'skills', rotulo: 'Skills', nome: 'Laboratório — Skills',
    predio: 'tecnologia', col: 14.8, linha: 34.6, inimigo: 'virus', cor: '#3fb6c9',
    itens: [
      { t: 'Front-end',             tags: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'React'] },
      { t: 'Back-end e linguagens', tags: ['PHP', 'Node', 'Python'] },
      { t: 'Desktop',               tags: ['Java Desktop'] },
      { t: 'Ferramentas e CMS',     tags: ['GitHub', 'WordPress'] }
    ]
  },

  // ----- Projetos -----
  {
    id: 'biblioteca', rotulo: 'Sistema Biblioteca', nome: 'Projeto — Sistema Biblioteca',
    predio: 'biblioteca', col: 26.5, linha: 9.8, inimigo: 'sombra', cor: '#cdbb8e',
    itens: [
      'Plataforma completa de gestão de usuários, livros e empréstimos de livros.',
      'Veja o vídeo do meu canal demonstrando o projeto.'
    ],
    links: [{ rotulo: 'Ver vídeo', url: 'https://www.youtube.com/watch?v=nyOETp6ix64' }]
  },
  {
    id: 'forca', rotulo: 'Jogo da Forca', nome: 'Projeto — Jogo da Forca',
    predio: 'fliperama', col: 54.4, linha: 8.7, inimigo: 'morcego', cor: '#d04ca0',
    itens: [
      'Jogo web da forca, com palavras aleatórias e muita diversão.'
    ],
    links: [{ rotulo: 'Jogar agora', url: 'https://deividfrechou.github.io/jogodaforca/index.htm' }]
  },
  {
    id: 'blog-atividades', rotulo: 'Blog de Atividades', nome: 'Projeto — Blog de Atividades',
    predio: 'cabana', col: 27.4, linha: 40.6, inimigo: 'verme', cor: '#4b8a3e',
    itens: [
      'Blog de atividades com exercícios para que meus alunos possam baixar e exercitar seus conhecimentos.'
    ],
    links: [{ rotulo: 'Abrir blog', url: 'https://deividfrechou.github.io/atividades/' }]
  },
  {
    id: 'biblioteca-digital', rotulo: 'Biblioteca Digital', nome: 'Projeto — Biblioteca Pública Digital',
    predio: 'cupula', col: 61.8, linha: 13.2, inimigo: 'fantasma', cor: '#3d6fd0',
    itens: [
      'Atividade da faculdade.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/cyber-livros/' }]
  },
  {
    id: 'blog-gringo', rotulo: 'Blog Gringo', nome: 'Projeto — Blog Gringo para venda online',
    predio: 'loja', col: 21.5, linha: 61.8, inimigo: 'morcego', cor: '#3b5f9c',
    itens: [
      'Blog em inglês voltado para a venda online.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://review-wise.com/' }]
  },
  {
    id: 'calculadora-clt', rotulo: 'Calculadora CLT', nome: 'Projeto — Calculadora CLT',
    predio: 'lab', col: 51.6, linha: 38.4, inimigo: 'olho', cor: '#8a6a3c',
    itens: [
      'Atividade da faculdade.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/calculadora-clt/' }]
  },
  {
    id: 'promessa', rotulo: 'Promessa do Amanhecer', nome: 'Projeto — Landing page Promessa do Amanhecer',
    predio: 'igreja', col: 80.2, linha: 19.6, inimigo: 'sombra', cor: '#e8e2d0',
    itens: [
      'Landing page criada por mim.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/promessa-do-amanhecer/' }]
  },
  {
    id: 'listify', rotulo: 'Lista de Compras', nome: 'Projeto — Lista de compras (Listify)',
    predio: 'mercado', col: 62.8, linha: 60.6, inimigo: 'verme', cor: '#4f9a3a',
    itens: [
      'Lista de compras de supermercado.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/listify/' }]
  },

  // ----- E-book de Python -----
  // Só existem 12 desenhos de prédio, então esta loja repete o desenho do Blog Gringo.
  // Se quiser outro visual, é só trocar "predio" por outro nome da lista (SPR.predios).
  {
    id: 'ebook-python', rotulo: 'E-book Python', nome: 'E-book — Python do Zero',
    predio: 'loja', col: 78.5, linha: 38.4, inimigo: 'bug', cor: '#3b5f9c',
    itens: [
      'E-book de Python, disponível na Hotmart.'
    ],
    links: [{ rotulo: 'Conhecer o e-book', url: 'https://deividfrechou.github.io/python-do-zero' }]
  }
];

// ---------- Objetos especiais ----------
// São objetos do cenário com informação, mas sem vírus: basta chegar perto e
// apertar E (ou tocar no botão "i" no celular).
//
//   sprite   desenho (veja SPR.objetos no codigo.js)
//   escala   tamanho do desenho
//   col, linha  posição, igual aos prédios
//   acao     texto do aviso que aparece quando você chega perto
//   trilha   true = o gerador de mapa liga este objeto à rede de trilhas de terra
//   bonus    true = dá pontos extras na primeira vez
const ESPECIAIS = [
  {
    id: 'placa', nome: 'Placa de boas-vindas', sprite: 'placa', escala: 0.7, col: 47.5, linha: 31.5,
    acao: 'Ler a placa',
    itens: [
      'Bem-vindo à cidade do portfólio! Vírus protegem cada construção.',
      'Ande com as setas, WASD ou o joystick. Segure Shift (ou empurre o joystick até o fim) para correr. Ataque com Espaço (ou J), ou com o botão da espada no celular.',
      'Cada vírus aguenta 5 golpes. Derrotado o vírus, a construção revela uma informação e dá pontos.',
      'As construções estão espalhadas pelo mapa: explore todas as direções, inclusive do outro lado do rio. No minimapa, um X marca as que você já visitou.',
      'Visite todas as construções para vencer o jogo!'
    ]
  },
  {
    id: 'trofeu', nome: 'Troféu da carreira', sprite: 'trofeu', escala: 0.62, col: 42.4, linha: 31.3,
    acao: 'Ver o troféu',
    itens: [
      'Troféu da carreira: 17 anos como professor de informática.'
    ]
  },
  {
    id: 'portal', nome: 'Portal do GitHub', sprite: 'portal', escala: 1.0, col: 45, linha: 13.6,
    acao: 'Entrar no portal', trilha: true,
    itens: [
      'Este portal leva ao GitHub do Deivid, onde ficam os códigos dos projetos.'
    ],
    links: [{ rotulo: 'Abrir GitHub', url: CONFIG.github }]
  },
  {
    id: 'bau', nome: 'Baú de contato', sprite: 'bau', escala: 0.7, col: 44.6, linha: 65.3,
    acao: 'Abrir o baú', trilha: true,
    itens: [
      'Quer conversar ou propor um projeto? Use os botões abaixo.'
    ],
    // Os botões vêm de CONFIG.contatos (só os que têm url preenchida).
    links: CONFIG.contatos.filter(c => c.url)
  },
  {
    id: 'cristal', nome: 'Cristal secreto', sprite: 'cristal', escala: 0.7, col: 83.2, linha: 62.4,
    acao: 'Tocar no cristal', trilha: true, bonus: true,
    itens: [
      'Você achou o Cristal Secreto! Poucos exploram o mapa até este canto.',
      'Bônus: +' + CONFIG.pontosBonus + ' pontos.'
    ]
  }
];

// ---------- Enfeites ----------
// Objetos só para deixar o mapa bonito, no formato [desenho, escala, col, linha].
const ENFEITES = [
  // praça central
  ['fonte', 0.9, 45, 29.9],
  ['banco', 0.7, 42.4, 27.5], ['banco', 0.7, 47.6, 27.5],
  ['poste', 0.8, 41.5, 26.9], ['poste', 0.8, 48.5, 26.9],
  ['poste', 0.8, 41.5, 31.9], ['poste', 0.8, 48.5, 31.9],

  // caminho até o portal
  ['poste', 0.8, 43.2, 20.5], ['poste', 0.8, 46.8, 20.5],
  ['cristal', 0.6, 42.6, 13.8], ['cristal', 0.6, 47.4, 13.8],

  // caixotes e barris perto das lojas do sul
  ['caixa', 0.55, 67.6, 62.4], ['caixa', 0.55, 68.6, 62.5], ['barril', 0.55, 69.6, 62.2],
  ['barril', 0.55, 17.0, 63.2], ['caixa', 0.55, 18.0, 63.3],

  // poços e cercas espalhados
  ['poco', 0.75, 31.0, 30.4],
  ['poco', 0.75, 57.0, 56.6],
  ['cercaAlta', 0.55, 57.5, 24.6], ['cercaAlta', 0.55, 58.5, 24.6], ['cercaAlta', 0.55, 59.5, 24.6],
  ['cercaAlta', 0.55, 60.5, 24.6], ['cercaAlta', 0.55, 61.5, 24.6],
  ['cercaBaixa', 0.55, 36.5, 36.8], ['cercaBaixa', 0.55, 37.5, 36.8], ['cercaBaixa', 0.55, 38.5, 36.8],
  ['cercaBaixa', 0.55, 39.5, 36.8]
];
