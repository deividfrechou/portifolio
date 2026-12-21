/* ==========================================================================
   PORTFÓLIO EM FORMA DE JOGO — codigo.js
   --------------------------------------------------------------------------
   Visão geral: o jogador controla o Deivid, que agora carrega uma ESPADA.
   Cada construção do mapa é protegida por um VÍRUS. Ao derrotá-lo (5 golpes)
   a construção revela uma INFORMAÇÃO do portfólio e dá PONTOS. Ao visitar
   todas as construções aparece a tela de VITÓRIA e o jogo reinicia do zero.

   Índice deste arquivo:
     1. CONFIGURAÇÕES GERAIS ........ tamanhos, velocidades, pontos, contatos
     2. CONTEÚDO DO PORTFÓLIO ....... textos, links e posições (EDITE AQUI!)
     3. RECORTES DOS SPRITES ........ onde fica cada desenho nas imagens
     4. ESTADO GLOBAL
     5. CARREGAMENTO DE IMAGENS
     6. GERAÇÃO DO MUNDO ............ terreno, trilhas, prédios, vírus, vegetação
     7. ENTRADA ..................... teclado, mouse e toque (joystick)
     8. FÍSICA E COLISÃO
     9. ATUALIZAÇÃO ................. jogador, golpes, vírus, efeitos
    10. DESENHO (renderização no canvas)
    11. MINIMAPA
    12. PAINEL DE INFORMAÇÃO
    13. PONTOS, VITÓRIA E REINÍCIO
    14. INTERFACE E INÍCIO DO JOGO
    15. LOOP PRINCIPAL

   Para mudar textos, links ou a posição das construções, mexa apenas nas
   seções 1 e 2.
   ========================================================================== */

'use strict';


/* ==========================================================================
   1. CONFIGURAÇÕES GERAIS
   ========================================================================== */
const CONFIG = {
  // Tamanho de cada quadradinho do chão, em pixels do "mundo".
  tamanhoTile: 48,

  // Tamanho do mapa, medido em tiles (88 x 68 = 4224 x 3264 pixels).
  colunas: 88,
  linhas: 68,

  // Velocidade do personagem, em pixels por segundo.
  velocidadeAndar: 150,
  velocidadeCorrer: 250,    // segurando Shift (teclado) ou empurrando o joystick até o fim

  // Combate
  vidaInimigo: 5,           // golpes necessários para derrotar um vírus
  danoGolpe: 1,             // dano de cada golpe de espada

  // Pontuação
  pontosPorLocal: 100,      // pontos ao visitar (liberar) cada construção
  pontosBonus: 50,          // bônus do cristal secreto

  // false = o minimapa NÃO mostra onde estão as construções que você ainda
  // não visitou (é preciso explorar o mapa para encontrá-las).
  minimapaMostraLocais: false,

  // Distância (em pixels) para interagir com placas, portal, baú etc.
  alcanceInteracao: 70,

  // Mude este número para gerar uma floresta diferente (mesmo número = mesma floresta).
  semente: 20260611,

  // Endereço do seu GitHub (usado no portal).
  github: 'https://github.com/deividfrechou',

  // Contatos mostrados no "Baú de contato" e na tela de vitória.
  // Itens com url vazia ('') não aparecem. Preencha os que quiser, por exemplo:
  //   { rotulo: 'E-mail',   url: 'mailto:seuemail@exemplo.com' }
  //   { rotulo: 'LinkedIn', url: 'https://www.linkedin.com/in/seu-perfil' }
  contatos: [
    { rotulo: 'GitHub',   url: 'https://github.com/deividfrechou' },
    { rotulo: 'E-mail',   url: '' },
    { rotulo: 'LinkedIn', url: '' }
  ],

  // Nome usado para salvar o progresso no navegador.
  chaveArmazenamento: 'portfolio-deivid-progresso-v2'
};

// Atalho para o tamanho do tile (usado em muitas contas).
const T = CONFIG.tamanhoTile;


/* ==========================================================================
   2. CONTEÚDO DO PORTFÓLIO  (EDITE AQUI!)
   --------------------------------------------------------------------------
   Cada LOCAL é uma construção protegida por um vírus.

   Campos de cada local:
     id        identificador único (sem espaços)
     rotulo    nome curto que aparece sobre o prédio
     nome      título do painel de informação
     predio    qual desenho usar (veja SPR.predios na seção 3)
     col,linha posição: col = centro do prédio (em tiles),
               linha = onde fica o "chão" do prédio (em tiles).
               Mexa à vontade para espalhar ou aproximar as construções!
     inimigo   qual vírus protege (veja INIMIGOS na seção 3):
               bug, olho, bau, verme, sombra, morcego, virus, fantasma
     cor       cor do pontinho no minimapa (depois de visitado)
     itens     lista de informações. Cada item pode ser um texto simples
               ou { t: 'texto', tags: ['a','b'] } (as "tags" viram
               etiquetinhas, ótimas para skills)
     links     (opcional) botões exibidos no painel: { rotulo, url }
   ========================================================================== */
const LOCAIS = [

  /* ---------------- Apresentação (perto da praça) ---------------- */
  {
    id: 'sobre', rotulo: 'Sobre mim', nome: 'Sobre mim',
    predio: 'casa', col: 35.5, linha: 23.6, inimigo: 'bug', cor: '#c0583f',
    itens: [
      'Olá! Eu sou o Deivid: professor de informática há 17 anos e programador web.',
      'Este portfólio é um jogo: cada construção da cidade guarda uma parte da minha história, protegida por um vírus.',
      'Encontre todas as construções, derrote os vírus e descubra tudo sobre mim.'
    ]
  },

  /* ---------------- Formação ---------------- */
  {
    id: 'faculdade', rotulo: 'Faculdade', nome: 'Faculdade — Formação',
    predio: 'faculdade', col: 13.5, linha: 15.4, inimigo: 'olho', cor: '#a8643f',
    itens: [
      'Análise e Desenvolvimento de Sistemas',
      'Curso de Java com Banco de Dados',
      'Programador Web'
    ]
  },

  /* ---------------- Experiência profissional ---------------- */
  {
    id: 'empresa', rotulo: 'Empresa', nome: 'Empresa — Experiência profissional',
    predio: 'predio', col: 69.4, linha: 32.5, inimigo: 'bau', cor: '#4a78c2',
    itens: [
      '17 anos como professor de informática.',
      { t: 'Onde trabalhei', tags: ['Escola New Point', 'Data Control', 'Senac', 'Microlins', 'Novo Lar'] }
    ]
  },

  /* ---------------- Skills ---------------- */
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

  /* ---------------- Projetos ---------------- */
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
  }
];

/* --------------------------------------------------------------------------
   OBJETOS ESPECIAIS: placa, troféu, portal, baú e cristal secreto.
   Não têm vírus: basta chegar perto e apertar E (ou tocar no botão "i").
     sprite    desenho (veja SPR.objetos na seção 3)
     escala    tamanho do desenho
     col,linha posição (em tiles; "linha" é onde o objeto pisa no chão)
     acao      texto do aviso que aparece quando você chega perto
     trilha    true = o gerador de mapa liga este objeto à rede de trilhas
   -------------------------------------------------------------------------- */
const ESPECIAIS = [
  {
    id: 'placa', nome: 'Placa de boas-vindas', sprite: 'placa', escala: 0.7, col: 47.5, linha: 31.5,
    acao: 'Ler a placa',
    itens: [
      'Bem-vindo à cidade do portfólio! Vírus protegem cada construção.',
      'Ande com as setas, WASD ou o joystick. Segure Shift (ou empurre o joystick até o fim) para correr. Ataque com Espaço (ou J), ou com o botão da espada no celular.',
      'Cada vírus aguenta 5 golpes. Derrotado o vírus, a construção revela uma informação e dá pontos.',
      'As construções estão espalhadas pelo mapa: explore todas as direções, inclusive do outro lado do rio, e use o minimapa para se orientar.',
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
    // Os botões do baú vêm de CONFIG.contatos (só os que têm url preenchida).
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

/* Objetos de enfeite (sem informação), na forma [sprite, escala, col, linha]. */
const ENFEITES = [
  // Praça central
  ['fonte', 0.9, 45, 29.9],
  ['banco', 0.7, 42.4, 27.5], ['banco', 0.7, 47.6, 27.5],
  ['poste', 0.8, 41.5, 26.9], ['poste', 0.8, 48.5, 26.9],
  ['poste', 0.8, 41.5, 31.9], ['poste', 0.8, 48.5, 31.9],
  // Caminho até o portal
  ['poste', 0.8, 43.2, 20.5], ['poste', 0.8, 46.8, 20.5],
  ['cristal', 0.6, 42.6, 13.8], ['cristal', 0.6, 47.4, 13.8],
  // Caixotes e barris perto das lojas do sul
  ['caixa', 0.55, 67.6, 62.4], ['caixa', 0.55, 68.6, 62.5], ['barril', 0.55, 69.6, 62.2],
  ['barril', 0.55, 17.0, 63.2], ['caixa', 0.55, 18.0, 63.3],
  // Poços e cercas espalhados
  ['poco', 0.75, 31.0, 30.4],
  ['poco', 0.75, 57.0, 56.6],
  ['cercaAlta', 0.55, 57.5, 24.6], ['cercaAlta', 0.55, 58.5, 24.6], ['cercaAlta', 0.55, 59.5, 24.6],
  ['cercaAlta', 0.55, 60.5, 24.6], ['cercaAlta', 0.55, 61.5, 24.6],
  ['cercaBaixa', 0.55, 36.5, 36.8], ['cercaBaixa', 0.55, 37.5, 36.8], ['cercaBaixa', 0.55, 38.5, 36.8],
  ['cercaBaixa', 0.55, 39.5, 36.8]
];


/* ==========================================================================
   3. RECORTES DOS SPRITES
   --------------------------------------------------------------------------
   As imagens são "folhas de sprites": várias figuras na mesma imagem.
   Cada recorte é [x, y, largura, altura], em pixels da imagem original.
   ========================================================================== */
/* CAMINHO DAS IMAGENS (todas dentro da pasta "assets", ao lado do index.html).
   Cada imagem tem uma lista: o jogo tenta o 1º caminho e, se o arquivo não
   existir, tenta os seguintes. Se você renomear um arquivo, é só mudar aqui. */
const ARQUIVOS = {
  construcoes: ['assets/construcoes_1.png', 'assets/construcoes.png'],   // prédios e objetos
  personagem:  ['assets/deivao_21ccb0.png', 'assets/deivao.png'],        // personagem com espada (anda, corre e ataca)
  virus:       ['assets/virus_1.png', 'assets/virus.png'],               // os inimigos
  mapa:        ['assets/mapa_1.png', 'assets/mapa.png']                  // chão, árvores, flores...
};

const SPR = {

  /* ---- Prédios (construcoes_1.png) ---- */
  predios: {
    casa:       [  16, 116, 202, 185],   // casa de telhado vermelho
    faculdade:  [ 232,  52, 207, 250],   // prédio com torre de relógio
    biblioteca: [ 457,  84, 206, 218],   // prédio clássico com colunas
    predio:     [ 682,  68, 204, 234],   // prédio de tijolos e vidro
    cupula:     [ 900,  78, 249, 225],   // prédio com cúpula azul
    igreja:     [1161,  45, 165, 256],   // capela
    lab:        [  14, 346, 205, 191],   // casa tecnológica com antena
    tecnologia: [ 233, 350, 207, 187],   // laboratório futurista
    fliperama:  [ 465, 355, 190, 172],   // fliperama neon
    cabana:     [ 672, 340, 221, 198],   // casinha de campo com heras
    loja:       [ 908, 352, 201, 183],   // loja com toldo azul
    mercado:    [1132, 347, 196, 186]    // mercadinho com frutas
  },

  /* ---- Objetos (construcoes_1.png, linha de baixo) ---- */
  objetos: {
    caixa:      [  20, 614,  72,  89],
    barril:     [ 133, 613,  69,  90],
    bau:        [ 240, 622,  80,  74],
    cercaAlta:  [ 346, 604,  92,  47],
    cercaBaixa: [ 346, 662,  92,  50],
    banco:      [ 454, 622, 101,  71],
    poco:       [ 571, 599,  97, 114],
    fonte:      [ 676, 603, 104, 106],
    poste:      [ 811, 589,  59, 131],
    placa:      [ 911, 608,  81, 105],
    portal:     [1010, 595, 108, 123],
    trofeu:     [1146, 597,  60, 120],
    cristal:    [1251, 598,  76, 115]
  },

  /* ---- Natureza (mapa_1.png, lado direito) ---- */
  natureza: {
    arvoreRedonda: [ 718,  68, 144, 183],
    arvoreMedia:   [ 879,  84, 125, 154],
    pinheiro:      [1015,  54, 114, 204],
    cerejeira:     [1144,  54, 149, 202],
    arvoreGrande:  [ 715, 294, 144, 149],
    salgueiro:     [ 883, 282, 127, 171],
    arvorePequena: [1043, 305,  79, 137],
    palmeira:      [1153, 281, 141, 175],
    arbusto:       [ 713, 487, 122,  98],
    florBranca:    [ 860, 493,  92,  91],
    florVermelha:  [ 974, 499,  70,  84],
    florAzul:      [1060, 499,  63,  84],
    florAmarela:   [1142, 499,  74,  86],
    arbustoMusgo:  [1222, 499,  96,  86],
    pedras:        [ 717, 619, 120,  84],
    tronco:        [ 866, 619, 103,  86],
    toco:          [ 987, 622, 104,  83],
    capim1:        [1114, 617,  68,  91],
    capim2:        [1220, 624,  77,  85]
  }
};

/* ---- Tiles do chão (mapa_1.png, grade 6 x 6 à esquerda) ----
   Cada tile é indicado por [coluna, linha] dentro da grade.
   Os recortes têm 2 pixels de folga nas bordas para não "vazar" o vizinho. */
const GRADE_X = [3, 118, 230, 343, 455, 568];
const GRADE_Y = [43, 156, 270, 385, 499, 612];
const LADO_TILE = 94;

const TILES = {
  grama:         [0, 0],
  gramaDensa:    [1, 0],
  pedra:         [4, 0],   // paralelepípedo (praça)
  agua:          [5, 0],
  aguaBordaSul:  [5, 1],   // água com um pouquinho de areia embaixo
  ponte:         [5, 2],
  areia:         [4, 3]    // caminhos
};

/* ---- Personagem com espada (deivao_21ccb0.png) ----
   A folha tem 4 linhas x 8 colunas de quadros, cada um com 168 x 189 pixels.
   Cada quadro é indicado por [linha, coluna].
   O personagem "pisa" no ponto (ancoraX, ancoraY) de cada quadro. */
const PERS = {
  celulaL: 168, celulaA: 189,
  ancoraX: 84,  ancoraY: 181,
  escala: 0.36,                        // tamanho no jogo (~60 px de altura)

  // Quadro parado em cada direção
  parado: { baixo: [0, 0], cima: [0, 5], esquerda: [1, 0], direita: [1, 6] },

  // Quadros de caminhada
  andar: {
    baixo:    [[0, 0], [0, 3]],                 // de frente, com a espada sempre visível
    cima:     [[0, 5], [0, 6], [0, 7], [0, 6]],
    esquerda: [[1, 0], [1, 1], [1, 4], [1, 5]],
    direita:  [[1, 6], [1, 3], [1, 6], [1, 7]]
  },
  // Segundos por quadro na caminhada
  tempoQuadro: { baixo: 0.2, cima: 0.16, esquerda: 0.15, direita: 0.15 },

  // Quadros de CORRIDA (4ª linha da folha). Um quadro pode ter um 3º valor
  // "true", que significa "desenhe espelhado" (usado para simular a passada
  // de costas, já que só existe um quadro de costas correndo).
  correr: {
    baixo:    [[3, 0], [3, 0, true]],           // de frente, com espada (2º quadro espelhado)
    cima:     [[3, 5], [3, 5, true]],
    esquerda: [[3, 1], [3, 2], [3, 1], [3, 2]],
    direita:  [[3, 4], [3, 6], [3, 7], [3, 6]]
  },
  tempoQuadroCorrer: 0.09,             // corrida: quadros mais rápidos

  // Golpe de espada: 4 quadros em cada direção (o 2º quadro é o da "pancada").
  // Para cima só existe o personagem de costas; o "corte" é desenhado por código
  // (veja desenharCorteCima).
  ataque: {
    baixo:    [[2, 0], [2, 1], [2, 2], [2, 3]],
    cima:     [[0, 4], [0, 4], [0, 4], [0, 5]],
    direita:  [[2, 6], [2, 2], [2, 3], [1, 7]],
    esquerda: [[2, 4], [2, 5], [1, 1], [1, 0]]
  },
  duracaoQuadroAtaque: 0.075,          // 4 quadros = 0,3 s por golpe
  quadroDoGolpe: 1                     // em qual quadro a espada acerta
};

/* ---- Vírus (virus_1.png) ----
   Mesma ideia: quadros de 168 x 189, indicados por [linha, coluna].
     quadros: 2 quadros de animação "parado"
     dano:    quadro mostrado logo depois de levar um golpe
     voa:     true = flutua acima do chão */
const CELULA_VIRUS = { l: 168, a: 189, ancoraX: 84, ancoraY: 168 };
const INIMIGOS = {
  bug:      { quadros: [[0, 0], [0, 1]], dano: [2, 1], escala: 0.42, voa: false, cor: '#4caf3a' },
  olho:     { quadros: [[0, 2], [0, 3]], dano: [3, 2], escala: 0.42, voa: true,  cor: '#a64fd8' },
  bau:      { quadros: [[0, 4], [0, 5]], dano: [3, 4], escala: 0.42, voa: false, cor: '#c9503a' },
  verme:    { quadros: [[0, 6], [0, 7]], dano: [3, 6], escala: 0.42, voa: false, cor: '#d9443a' },
  sombra:   { quadros: [[1, 0], [1, 1]], dano: [3, 1], escala: 0.42, voa: true,  cor: '#6a5fd8' },
  morcego:  { quadros: [[1, 2], [1, 3]], dano: [2, 3], escala: 0.40, voa: true,  cor: '#e0a030' },
  virus:    { quadros: [[1, 4], [1, 5]], dano: [2, 5], escala: 0.42, voa: true,  cor: '#e0463a' },
  fantasma: { quadros: [[1, 6], [1, 7]], dano: [2, 7], escala: 0.42, voa: true,  cor: '#58e05a' }
};
// Quadros da explosão quando o vírus morre
const EXPLOSAO = [[3, 3], [3, 5], [3, 7]];
const DURACAO_MORTE = 0.55;


/* ==========================================================================
   4. ESTADO GLOBAL
   ========================================================================== */
const tela = document.getElementById('jogo');
const ctx = tela.getContext('2d');

const imgs = {};                 // imagens carregadas

// 'carregando' | 'menu' | 'jogando' | 'info' | 'vitoria'
let estado = 'carregando';

// Mundo (preenchido em construirMundo)
const MUNDO_L = CONFIG.colunas * T;
const MUNDO_A = CONFIG.linhas * T;
let chao = [];                   // matriz [linha][coluna] com o nome do tile
let solidoTile = [];             // matriz [linha][coluna] com true se bloqueia
let reservado = [];              // tiles onde NÃO se plantam árvores
let estaticos = [];              // objetos fixos (prédios, árvores, props), ordenados por profundidade
let decalques = [];              // flores e capim (ficam no chão, sem colisão)
let colisores = [];              // retângulos que bloqueiam o jogador
let inimigos = [];               // vírus vivos
let interativos = [];            // portas de locais + objetos especiais
let colunasRio = {};             // por coluna: quais linhas são água (usado na ponte)
let mapaMini = null;             // imagem pronta do minimapa
let pontoPonte = 44;             // coluna esquerda da ponte (calculada no mapa)

// Pontos de partida
const INICIO = { x: 45 * T, y: 31.2 * T };

// Jogador (x, y = posição dos PÉS, em pixels do mundo)
const jogador = {
  x: INICIO.x, y: INICIO.y,
  dir: 'baixo', andando: false, correndo: false, tempoAnim: 0,
  atacando: false, ataqueT: 0, ataqueQuadro: 0, ataqueDir: 'baixo', golpeAplicado: false,
  recarga: 0
};

// Câmera (canto superior esquerdo da área visível, em pixels do mundo)
const camera = { x: 0, y: 0 };
let tremor = 0;                  // intensidade do "chacoalhão" da tela

// Área visível (em unidades do mundo) e zoom (calculados em ajustarTela)
let telaL = 0, telaA = 0, zoom = 1, vigneta = null;

let tempo = 0;                   // tempo total em segundos (para animações)
let alvo = null;                 // { tipo: 'inimigo' | 'interativo', ref } mais próximo do jogador
let particulas = [];             // faíscas e pedacinhos
let textosFlutuantes = [];       // "-1", "+100"...
const brancos = new Map();       // cache dos vírus "piscando em branco"

// Progresso
let visitados = new Set();       // ids dos locais já liberados
let bonus = new Set();           // ids de bônus já coletados
let pontos = 0;
let venceu = false;
let avisoTopoTimer = null;
let ehToque = false;             // aparelho de toque?
let infoAtual = null;            // interativo cujo painel está aberto

// Atalhos para elementos da página
const el = {
  hud:          document.getElementById('hud'),
  pontos:       document.getElementById('pontos'),
  contador:     document.getElementById('contador'),
  minimapa:     document.getElementById('minimapa'),
  telaCheia:    document.getElementById('botao-tela-cheia'),
  aviso:        document.getElementById('aviso-interacao'),
  avisoTecla:   document.getElementById('aviso-tecla'),
  avisoTexto:   document.getElementById('aviso-texto'),
  avisoTopo:    document.getElementById('aviso-topo'),
  info:         document.getElementById('info'),
  retrato:      document.getElementById('retrato'),
  infoTitulo:   document.getElementById('info-titulo'),
  infoSub:      document.getElementById('info-subtitulo'),
  infoLista:    document.getElementById('info-lista'),
  infoLinks:    document.getElementById('info-links'),
  infoContinuar:document.getElementById('info-continuar'),
  infoFechar:   document.getElementById('info-fechar'),
  vitoria:      document.getElementById('vitoria'),
  vitTrofeu:    document.getElementById('vitoria-trofeu'),
  vitPontuacao: document.getElementById('vitoria-pontuacao'),
  vitLinks:     document.getElementById('vitoria-links'),
  botaoReiniciar: document.getElementById('botao-reiniciar'),
  toque:        document.getElementById('controles-toque'),
  joystick:     document.getElementById('joystick'),
  joystickBotao:document.getElementById('joystick-botao'),
  botaoAtaque:  document.getElementById('botao-ataque'),
  botaoInteragir: document.getElementById('botao-interagir'),
  telaInicial:  document.getElementById('tela-inicial'),
  botaoIniciar: document.getElementById('botao-iniciar'),
  instrToque:   document.getElementById('instrucoes-toque'),
  erro:         document.getElementById('mensagem-erro')
};


/* ==========================================================================
   5. CARREGAMENTO DE IMAGENS
   ========================================================================== */

/** Tenta carregar uma imagem a partir de uma lista de caminhos (usa o primeiro que existir). */
function carregarImagem(chave, caminhos) {
  return new Promise((resolver, rejeitar) => {
    let tentativa = 0;
    const tentar = () => {
      const img = new Image();
      img.onload = () => { imgs[chave] = img; resolver(); };
      img.onerror = () => {
        tentativa++;
        if (tentativa < caminhos.length) tentar();
        else rejeitar(new Error(caminhos[0]));      // nenhum caminho funcionou
      };
      img.src = caminhos[tentativa];
    };
    tentar();
  });
}

function carregarTudo() {
  return Promise.all(Object.entries(ARQUIVOS).map(([chave, caminhos]) => carregarImagem(chave, caminhos)));
}


/* ==========================================================================
   6. GERAÇÃO DO MUNDO
   --------------------------------------------------------------------------
   O mapa é montado pelo código (não é um arquivo de mapa):
     1. terreno: grama, rio sinuoso, lagos
     2. trilhas de terra TORTAS ligando cada construção à praça (com ponte)
     3. prédios (espalhados), vírus que os protegem e objetos especiais
     4. vegetação aleatória (sempre igual, graças à "semente")
   ========================================================================== */

/** Gerador de números aleatórios com semente: mesma semente => mesma sequência. */
function criarRng(semente) {
  let a = semente >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Número "aleatório" estável (0 a 1) a partir de duas coordenadas. */
function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Cria um objeto desenhável e, se pedido, o seu retângulo de colisão.
 *  - img:    'construcoes' ou 'mapa'
 *  - recorte [x,y,l,a] na imagem original
 *  - cx, pesY: centro horizontal e linha do "chão" do objeto (em pixels do mundo)
 *  - op.descer: pixels do desenho que ficam abaixo do chão (ex.: sombra da árvore)
 *  - op.colisao: { l: fração da largura, aFrac ou aPx: altura, r: recuo do fundo }
 */
function criarObjeto(img, recorte, escala, cx, pesY, op = {}) {
  const [sx, sy, sw, sh] = recorte;
  const dw = sw * escala, dh = sh * escala;
  const obj = {
    img, sx, sy, sw, sh, dw, dh,
    dx: cx - dw / 2,
    dy: pesY - dh + (op.descer || 0),
    sortY: pesY
  };
  if (op.colisao) {
    const c = op.colisao;
    const altura = c.aPx !== undefined ? c.aPx : dh * c.aFrac;
    colisores.push({
      x: cx - (dw * c.l) / 2,
      y: pesY - (c.r || 0) - altura,
      w: dw * c.l,
      h: altura
    });
  }
  return obj;
}

/** Marca tiles como "reservados" (sem árvores) em volta de um retângulo em pixels. */
function reservarPx(x0, y0, x1, y1, folga) {
  const c0 = Math.floor(x0 / T) - folga, c1 = Math.floor(x1 / T) + folga;
  const l0 = Math.floor(y0 / T) - folga, l1 = Math.floor(y1 / T) + folga;
  for (let l = l0; l <= l1; l++) {
    for (let c = c0; c <= c1; c++) {
      if (l >= 0 && l < CONFIG.linhas && c >= 0 && c < CONFIG.colunas) reservado[l][c] = true;
    }
  }
}

function construirMundo() {
  const L = CONFIG.colunas, A = CONFIG.linhas;
  const rng = criarRng(CONFIG.semente);

  estaticos = []; decalques = []; colisores = []; inimigos = []; interativos = [];
  particulas = []; textosFlutuantes = [];

  /* ---------- 6.1 TERRENO ---------- */

  // Base: grama, com manchas de grama mais densa para dar variação.
  chao = Array.from({ length: A }, (_, l) =>
    Array.from({ length: L }, (_, c) => (hash2(c >> 2, l >> 2) < 0.3 ? 'gramaDensa' : 'grama')));
  solidoTile = Array.from({ length: A }, () => Array(L).fill(false));

  const ehAgua = nome => nome === 'agua' || nome === 'aguaBordaSul';

  // Pinta um retângulo de tiles (limites em tiles, inclusive).
  const pintar = (c0, l0, c1, l1, nome, solido = false) => {
    for (let l = l0; l <= l1; l++) {
      for (let c = c0; c <= c1; c++) {
        if (l < 0 || l >= A || c < 0 || c >= L) continue;
        chao[l][c] = nome;
        solidoTile[l][c] = solido;
      }
    }
  };

  // Lago em forma de elipse com margem de areia.
  const lagoa = (cc, cl, rc, rl) => {
    for (let l = Math.floor(cl - rl - 2); l <= Math.ceil(cl + rl + 2); l++) {
      for (let c = Math.floor(cc - rc - 2); c <= Math.ceil(cc + rc + 2); c++) {
        if (l < 0 || l >= A || c < 0 || c >= L) continue;
        const dAgua = ((c - cc) / rc) ** 2 + ((l - cl) / rl) ** 2;
        const dAreia = ((c - cc) / (rc + 1.3)) ** 2 + ((l - cl) / (rl + 1.3)) ** 2;
        if (dAgua <= 1) { chao[l][c] = 'agua'; solidoTile[l][c] = true; }
        else if (dAreia <= 1) { chao[l][c] = 'areia'; solidoTile[l][c] = false; }
      }
    }
    // Onde a água encontra areia embaixo, usa o tile com a "ondinha" de areia.
    for (let l = 0; l < A - 1; l++) {
      for (let c = 0; c < L; c++) {
        if (chao[l][c] === 'agua' && chao[l + 1][c] === 'areia') chao[l][c] = 'aguaBordaSul';
      }
    }
  };
  lagoa(76, 6.5, 6, 2.8);      // lago no canto nordeste
  lagoa(9, 60.5, 4.8, 2.4);    // laguinho no canto sudoeste

  // Rio sinuoso que cruza o mapa inteiro, de ponta a ponta.
  const rioY = c => 47 + 3.2 * Math.sin(c / 10 + 0.8) + 1.4 * Math.sin(c / 4.1 + 2);
  const centro = c => Math.round(rioY(Math.max(0, Math.min(L - 1, c))));
  colunasRio = {};
  for (let c = 0; c < L; c++) {
    const m = centro(c);
    chao[m - 2][c] = 'areia';                 // margem norte
    chao[m + 2][c] = 'areia';                 // margem sul
    colunasRio[c] = [m - 1, m, m + 1];
    for (let k = 0; k < 3; k++) {
      const l = m - 1 + k;
      chao[l][c] = (k === 2) ? 'aguaBordaSul' : 'agua';
      solidoTile[l][c] = true;
    }
  }

  // Escolhe onde fica a ponte: o ponto do rio (perto do centro) com menos curva.
  let melhorCurva = 1e9;
  for (let c = 40; c <= 48; c++) {
    const curva = Math.abs(centro(c - 1) - centro(c)) + Math.abs(centro(c) - centro(c + 1)) +
                  Math.abs(centro(c + 1) - centro(c + 2));
    if (curva < melhorCurva) { melhorCurva = curva; pontoPonte = c; }
  }
  const ladoDe = (c, l) => (l < centro(Math.round(c)) ? 'norte' : 'sul');

  /* ---------- 6.2 TRILHAS TORTAS ---------- */
  // "Estampa" um quadrado 2x2 de terra, sem passar por cima da água.
  const estampar = (c, l) => {
    for (let dl = 0; dl < 2; dl++) {
      for (let dc = 0; dc < 2; dc++) {
        const cc = c + dc, ll = l + dl;
        if (cc < 0 || ll < 0 || cc >= L || ll >= A) continue;
        if (ehAgua(chao[ll][cc])) continue;
        chao[ll][cc] = 'areia'; solidoTile[ll][cc] = false;
      }
    }
  };

  // Desenha uma trilha que "serpenteia" entre dois pontos (em tiles).
  // As pontas ficam fixas; no meio o caminho oscila para os lados.
  const trilha = (c0, l0, c1, l1, lista, tortuosidade = 1) => {
    const dc = c1 - c0, dl = l1 - l0;
    const dist = Math.hypot(dc, dl) || 1;
    const passos = Math.max(2, Math.ceil(dist * 2));
    const amp = Math.min(2.4, dist * 0.14) * tortuosidade;
    const ciclos = 1 + Math.floor(dist / 15);
    const fase = rng() * Math.PI * 2;
    const px = -dl / dist, py = dc / dist;           // direção "para o lado"
    for (let i = 0; i <= passos; i++) {
      const t = i / passos;
      const oscila = Math.sin(t * Math.PI * 2 * ciclos + fase) * amp * Math.sin(Math.PI * t);
      const x = c0 + dc * t + px * oscila;
      const y = l0 + dl * t + py * oscila;
      estampar(Math.floor(x - 0.5), Math.floor(y - 0.5));
      if (i % 2 === 0) lista.push([x, y]);
    }
  };

  // Rede de trilhas de cada margem do rio (lista de pontos já ligados).
  const rede = { norte: [], sul: [] };
  const praca = { c0: 41, l0: 26, c1: 48, l1: 31 };    // praça central (em tiles)
  rede.norte.push([44.5, 25], [40, 28.5], [49, 28.5], [44.5, 32.5]);

  // Ponte reta ligando as duas margens (as tábuas entram depois).
  const bnL = centro(pontoPonte) - 3, bsL = centro(pontoPonte) + 3;
  for (let l = bnL; l <= bsL; l++) estampar(pontoPonte, l);
  trilha(44.5, 32.5, pontoPonte + 1, bnL, rede.norte, 0.6);   // praça -> ponte
  rede.norte.push([pontoPonte + 1, bnL]);
  rede.sul.push([pontoPonte + 1, bsL]);

  // Destinos: todas as construções e os objetos ligados à rede de trilhas.
  const destinos = LOCAIS.map(l => ({ c: l.col, l: l.linha }));
  for (const esp of ESPECIAIS) if (esp.trilha) destinos.push({ c: esp.col, l: esp.linha + 0.6 });

  for (const lado of ['norte', 'sul']) {
    const lista = destinos
      .filter(d => ladoDe(d.c, d.l) === lado)
      .sort((a, b) => Math.hypot(a.c - 45, a.l - 30) - Math.hypot(b.c - 45, b.l - 30));
    for (const d of lista) {
      // Liga ao ponto mais próximo da rede (assim a rede cresce como uma árvore).
      let melhor = null, menor = 1e9;
      for (const p of rede[lado]) {
        const dist = Math.hypot(p[0] - d.c, p[1] - d.l);
        if (dist < menor) { menor = dist; melhor = p; }
      }
      trilha(d.c, d.l, melhor[0], melhor[1], rede[lado]);
      rede[lado].push([d.c, d.l]);
    }
  }

  // Clareira de terra em frente a cada construção (onde o vírus fica).
  for (const loc of LOCAIS) {
    pintar(Math.floor(loc.col) - 2, Math.ceil(loc.linha), Math.floor(loc.col) + 2, Math.ceil(loc.linha) + 2, 'areia');
  }

  // Ponte: troca a água por tábuas nas duas colunas da ponte.
  for (const c of [pontoPonte, pontoPonte + 1]) {
    for (const l of colunasRio[c]) { chao[l][c] = 'ponte'; solidoTile[l][c] = false; }
  }

  // Praça de paralelepípedos no centro.
  pintar(praca.c0, praca.l0, praca.c1, praca.l1, 'pedra');

  // Reserva (sem árvores) tudo que não é grama, mais folga em volta.
  reservado = Array.from({ length: A }, () => Array(L).fill(false));
  for (let l = 0; l < A; l++) {
    for (let c = 0; c < L; c++) {
      if (chao[l][c] === 'grama' || chao[l][c] === 'gramaDensa') continue;
      // Folga de 1 tile em volta de caminhos e água (2 tiles em volta da praça).
      const f = chao[l][c] === 'pedra' ? 2 : 1;
      for (let dl = -f; dl <= f; dl++) {
        for (let dc = -f; dc <= f; dc++) {
          const ll = l + dl, cc = c + dc;
          if (ll >= 0 && ll < A && cc >= 0 && cc < L) reservado[ll][cc] = true;
        }
      }
    }
  }

  /* ---------- 6.3 PRÉDIOS, VÍRUS E OBJETOS ---------- */
  for (const loc of LOCAIS) {
    const rec = SPR.predios[loc.predio];
    const cx = loc.col * T, pesY = loc.linha * T;
    const predio = criarObjeto('construcoes', rec, 1.0, cx, pesY, {
      // A parte de baixo do prédio bloqueia; a parte de cima o jogador pode "passar atrás".
      colisao: { l: 0.84, aFrac: 0.30, r: 6 }
    });
    estaticos.push(predio);
    reservarPx(predio.dx, predio.dy, predio.dx + predio.dw, pesY + T, 1);
    loc._predio = predio;   // guardado para o minimapa e os rótulos

    // Ponto de interação da porta (só funciona depois de derrotar o vírus).
    const porta = {
      tipo: 'local', id: loc.id, x: cx, y: pesY + 40,
      acao: 'Rever informações', nome: loc.nome, itens: loc.itens, links: loc.links || [],
      retrato: { img: 'construcoes', rect: rec },
      predio, rotulo: loc.rotulo, cor: loc.cor, loc
    };
    interativos.push(porta);

    // O vírus fica na frente da construção, a não ser que ela já tenha sido visitada.
    if (!visitados.has(loc.id)) {
      const ini = criarInimigo(loc, cx, pesY + 66);
      inimigos.push(ini);
      colisores.push(ini.colisor);
    }
  }

  // Colisão leve para objetos pequenos (só a base).
  const colisaoProp = { l: 0.7, aFrac: 0.3, r: 2 };

  for (const esp of ESPECIAIS) {
    const rec = SPR.objetos[esp.sprite];
    const cx = esp.col * T, pesY = esp.linha * T;
    const obj = criarObjeto('construcoes', rec, esp.escala, cx, pesY, { colisao: colisaoProp });
    estaticos.push(obj);
    reservarPx(obj.dx, obj.dy, obj.dx + obj.dw, pesY, esp.sprite === 'cristal' ? 2 : 1);
    interativos.push({
      tipo: 'especial', id: esp.id, x: cx, y: pesY + 6,
      acao: esp.acao, nome: esp.nome, itens: esp.itens, links: esp.links || [],
      retrato: { img: 'construcoes', rect: rec }, bonus: !!esp.bonus
    });
  }

  // Enfeites fixos + postes perto da ponte (a posição da ponte é calculada).
  const enfeites = ENFEITES.concat([
    ['poste', 0.8, pontoPonte - 0.9, bnL + 0.6],
    ['poste', 0.8, pontoPonte + 2.9, bnL + 0.6],
    ['poste', 0.8, pontoPonte - 0.9, bsL + 1.2],
    ['poste', 0.8, pontoPonte + 2.9, bsL + 1.2]
  ]);
  for (const [sprite, escala, col, linha] of enfeites) {
    const rec = SPR.objetos[sprite];
    const obj = criarObjeto('construcoes', rec, escala, col * T, linha * T, { colisao: colisaoProp });
    estaticos.push(obj);
    reservarPx(obj.dx, obj.dy, obj.dx + obj.dw, linha * T, 1);
  }

  /* ---------- 6.4 VEGETAÇÃO ---------- */
  plantarVegetacao(rng);

  // Ordena por profundidade: quem está mais embaixo na tela é desenhado por último.
  estaticos.sort((a, b) => a.sortY - b.sortY);

  // Prepara a imagem do minimapa (uma vez só).
  mapaMini = criarMinimapaBase();
}

/** Cria um vírus guardião. (x, y) = posição do chão onde ele fica. */
function criarInimigo(loc, x, y) {
  return {
    local: loc, tipo: loc.inimigo,
    x, y, hp: CONFIG.vidaInimigo, hpMax: CONFIG.vidaInimigo,
    morrendo: false, tMorte: 0,
    flash: 0, invuln: 0, knockX: 0, knockY: 0,
    fase: Math.random() * 6,
    colisor: { x: x - 17, y: y - 12, w: 34, h: 12 }
  };
}

/** Planta árvores, arbustos, flores, pedras etc. em lugares livres. */
function plantarVegetacao(rng) {
  const L = CONFIG.colunas, A = CONFIG.linhas;
  const nat = SPR.natureza;

  // Grade para checar rapidamente se já existe árvore por perto.
  const CEL = 128;
  const grade = new Map();
  const chave = (cx, cy) => cx + ',' + cy;
  const livre = (x, y, minDist) => {
    const cx = Math.floor(x / CEL), cy = Math.floor(y / CEL);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const lista = grade.get(chave(cx + dx, cy + dy));
        if (!lista) continue;
        for (const p of lista) if (Math.hypot(p.x - x, p.y - y) < minDist) return false;
      }
    }
    return true;
  };
  const registrar = (x, y) => {
    const k = chave(Math.floor(x / CEL), Math.floor(y / CEL));
    if (!grade.has(k)) grade.set(k, []);
    grade.get(k).push({ x, y });
  };

  // Há água por perto? (salgueiros e palmeiras gostam de água)
  const pertoDeAgua = (tx, ty) => {
    for (let l = ty - 4; l <= ty + 4; l++) {
      for (let c = tx - 4; c <= tx + 4; c++) {
        if (l < 0 || l >= A || c < 0 || c >= L) continue;
        if (chao[l][c] === 'agua' || chao[l][c] === 'aguaBordaSul') return true;
      }
    }
    return false;
  };

  // Sorteio com pesos: [[nome, peso], ...]
  const sortear = lista => {
    const total = lista.reduce((s, i) => s + i[1], 0);
    let r = rng() * total;
    for (const [nome, peso] of lista) { r -= peso; if (r <= 0) return nome; }
    return lista[0][0];
  };

  // Lista todos os tiles livres e embaralha (para não ficar com padrão).
  const candidatos = [];
  for (let l = 0; l < A; l++) for (let c = 0; c < L; c++) if (!reservado[l][c]) candidatos.push([c, l]);
  for (let i = candidatos.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidatos[i], candidatos[j]] = [candidatos[j], candidatos[i]];
  }

  for (const [tx, ty] of candidatos) {
    const distBorda = Math.min(tx, ty, L - 1 - tx, A - 1 - ty);
    // Mais árvores perto das bordas (formam uma floresta que "fecha" o mapa).
    const prob = distBorda <= 1 ? 0.95 : distBorda <= 3 ? 0.55 : distBorda <= 7 ? 0.2 : 0.075;

    if (rng() < prob) {
      const x = (tx + 0.5) * T + (rng() - 0.5) * T * 0.6;
      let y = (ty + 0.95) * T;
      if (ty < 3) y = (3.2 + rng() * 0.6) * T;   // árvores do topo precisam caber na tela
      const minDist = distBorda <= 3 ? 78 : 118;
      if (livre(x, y, minDist)) {
        const agua = pertoDeAgua(tx, ty);
        const tipo = sortear([
          ['arvoreRedonda', 3], ['arvoreMedia', 3], ['arvoreGrande', 2],
          ['arvorePequena', 2], ['pinheiro', ty < 14 ? 4 : 1.5], ['cerejeira', 0.7],
          ['salgueiro', agua ? 5 : 0], ['palmeira', agua ? 3 : 0]
        ]);
        const escala = 0.8 + rng() * 0.15;
        estaticos.push(criarObjeto('mapa', nat[tipo], escala, x, y, {
          descer: 12,
          colisao: { l: 0.2, aPx: 12, r: 4 }
        }));
        registrar(x, y);
        continue;
      }
    }

    // Se não plantou árvore, talvez coloque um detalhe pequeno no chão.
    const x = (tx + 0.5) * T + (rng() - 0.5) * T * 0.5;
    const y = (ty + 0.9) * T;
    const r = rng();
    if (r < 0.045) {
      const flor = sortear([['florBranca', 1], ['florVermelha', 1], ['florAzul', 1], ['florAmarela', 1]]);
      decalques.push(criarObjeto('mapa', nat[flor], 0.42, x, y));
    } else if (r < 0.075) {
      decalques.push(criarObjeto('mapa', nat[rng() < 0.5 ? 'capim1' : 'capim2'], 0.42, x, y));
    } else if (r < 0.088) {
      estaticos.push(criarObjeto('mapa', nat.arbusto, 0.55, x, y, { colisao: { l: 0.7, aFrac: 0.4, r: 2 } }));
    } else if (r < 0.094) {
      estaticos.push(criarObjeto('mapa', nat.pedras, 0.5, x, y, { colisao: { l: 0.7, aFrac: 0.45, r: 2 } }));
    } else if (r < 0.098) {
      estaticos.push(criarObjeto('mapa', nat.tronco, 0.55, x, y, { colisao: { l: 0.8, aFrac: 0.4, r: 2 } }));
    } else if (r < 0.1) {
      estaticos.push(criarObjeto('mapa', nat.toco, 0.5, x, y, { colisao: { l: 0.7, aFrac: 0.4, r: 2 } }));
    }
  }

  decalques.sort((a, b) => a.sortY - b.sortY);
}


/* ==========================================================================
   7. ENTRADA (teclado, mouse e toque)
   ========================================================================== */
const teclas = new Set();                        // teclas seguradas agora
const joy = { ativo: false, id: null, x: 0, y: 0 };   // joystick virtual (valores de -1 a 1)
let toqueAtaque = false;                         // botão de ataque (toque) está pressionado?
let vitoriaDesde = 0;                            // quando a tela de vitória apareceu

const TECLAS_ATAQUE = ['Space', 'KeyJ', 'KeyK'];
const TECLAS_INTERAGIR = ['KeyE', 'Enter'];

window.addEventListener('keydown', e => {
  // Evita que as setas e o espaço rolem a página.
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  teclas.add(e.code);
  if (!e.repeat) aoApertarTecla(e.code);
});
window.addEventListener('keyup', e => teclas.delete(e.code));
window.addEventListener('blur', () => teclas.clear());      // perdeu o foco: solta tudo

/** Ações de "um aperto só" (não de segurar). */
function aoApertarTecla(codigo) {
  if (estado === 'menu') {
    if (codigo === 'Enter' || codigo === 'Space') iniciarJogo();
    return;
  }
  if (estado === 'info') {
    if (codigo === 'Escape' || codigo === 'Enter' || codigo === 'Space' || codigo === 'KeyE') fecharInfo();
    return;
  }
  if (estado === 'vitoria') {
    // Pequena espera para ninguém reiniciar sem querer enquanto ainda aperta Espaço.
    if (codigo === 'Enter' && performance.now() - vitoriaDesde > 1500) reiniciarJogo();
    return;
  }
  if (estado === 'jogando') {
    if (TECLAS_ATAQUE.includes(codigo)) iniciarAtaque();
    else if (TECLAS_INTERAGIR.includes(codigo)) interagir();
  }
}

/** Lê o que o jogador está pedindo: devolve um vetor (x, y) de tamanho até 1. */
function lerDirecao() {
  let x = 0, y = 0;
  if (teclas.has('ArrowLeft')  || teclas.has('KeyA')) x -= 1;
  if (teclas.has('ArrowRight') || teclas.has('KeyD')) x += 1;
  if (teclas.has('ArrowUp')    || teclas.has('KeyW')) y -= 1;
  if (teclas.has('ArrowDown')  || teclas.has('KeyS')) y += 1;
  if (x !== 0 || y !== 0) {
    const n = Math.hypot(x, y);                  // na diagonal não pode ser mais rápido
    return { x: x / n, y: y / n };
  }
  return { x: joy.x, y: joy.y };                 // sem teclado: usa o joystick (analógico)
}

/** Alguma tecla de direção está apertada? (para saber se o jogador usa teclado ou joystick) */
function lerTeclado() {
  return ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].some(k => teclas.has(k));
}

function querAtacar() {
  return toqueAtaque || TECLAS_ATAQUE.some(k => teclas.has(k));
}


/* ==========================================================================
   8. FÍSICA E COLISÃO
   ========================================================================== */

/** O tile nessa posição (em tiles) bloqueia? Fora do mapa também bloqueia. */
function tileSolido(c, l) {
  if (c < 0 || l < 0 || c >= CONFIG.colunas || l >= CONFIG.linhas) return true;
  return solidoTile[l][c];
}

/** O jogador, se estivesse com os pés em (px, py), bateria em alguma coisa? */
function bate(px, py) {
  // "Caixa dos pés": pequena e baixa, para dar a sensação de profundidade.
  const x0 = px - 9, x1 = px + 9, y0 = py - 10, y1 = py;

  // Limites do mundo
  if (x0 < 4 || x1 > MUNDO_L - 4 || y0 < 4 || y1 > MUNDO_A - 2) return true;

  // Tiles bloqueados (água): confere os 4 cantos da caixa.
  for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    if (tileSolido(Math.floor(cx / T), Math.floor(cy / T))) return true;
  }

  // Objetos (prédios, árvores, vírus, props)
  for (const r of colisores) {
    if (x1 > r.x && x0 < r.x + r.w && y1 > r.y && y0 < r.y + r.h) return true;
  }
  return false;
}

/** Move o jogador separando os eixos X e Y (assim ele "desliza" nas paredes). */
function mover(dx, dy) {
  if (!bate(jogador.x + dx, jogador.y)) jogador.x += dx;
  if (!bate(jogador.x, jogador.y + dy)) jogador.y += dy;
}


/* ==========================================================================
   9. ATUALIZAÇÃO (lógica a cada quadro)
   ========================================================================== */
function atualizar(dt) {
  tempo += dt;

  if (estado === 'jogando') {
    atualizarJogador(dt);
    atualizarAlvo();
  } else {
    jogador.andando = false;
  }

  if (estado !== 'carregando') atualizarInimigos(dt);
  atualizarEfeitos(dt);
  atualizarCamera(dt);
}

function atualizarJogador(dt) {
  if (jogador.recarga > 0) jogador.recarga -= dt;

  // Durante o golpe o personagem fica parado.
  if (jogador.atacando) {
    jogador.andando = false;
    atualizarAtaque(dt);
    return;
  }

  // Segurar o botão de ataque encadeia golpes.
  if (querAtacar() && jogador.recarga <= 0) {
    iniciarAtaque();
    return;
  }

  const d = lerDirecao();
  const forca = Math.min(1, Math.hypot(d.x, d.y));
  jogador.andando = forca > 0.05;

  if (jogador.andando) {
    // Corre com Shift (teclado) ou empurrando o joystick até o fim (toque).
    const usandoTeclado = lerTeclado();
    jogador.correndo = teclas.has('ShiftLeft') || teclas.has('ShiftRight') ||
                       (!usandoTeclado && forca > 0.85);
    // No joystick, empurrar menos faz andar mais devagar.
    const suave = usandoTeclado ? 1 : Math.max(0.55, Math.min(1, forca / 0.85));
    const vel = jogador.correndo ? CONFIG.velocidadeCorrer : CONFIG.velocidadeAndar * suave;
    const norma = Math.hypot(d.x, d.y);
    mover((d.x / norma) * vel * dt, (d.y / norma) * vel * dt);

    // Escolhe para onde o personagem olha. Nas diagonais ele "teima" em manter o
    // eixo atual (horizontal ou vertical), a menos que o outro eixo domine bastante.
    const ax = Math.abs(d.x), ay = Math.abs(d.y);
    const olhaVertical = jogador.dir === 'cima' || jogador.dir === 'baixo';
    const paraLados = () => (d.x < 0 ? 'esquerda' : 'direita');
    const paraCimaBaixo = () => (d.y < 0 ? 'cima' : 'baixo');
    if (olhaVertical) {
      jogador.dir = (ax > ay * 1.3 || ay === 0) ? paraLados() : paraCimaBaixo();
    } else {
      jogador.dir = (ay > ax * 1.3 || ax === 0) ? paraCimaBaixo() : paraLados();
    }

    jogador.tempoAnim += dt;
  } else {
    jogador.correndo = false;
    jogador.tempoAnim = 0;
  }
}

/** Começa um golpe de espada (se der). */
function iniciarAtaque() {
  if (estado !== 'jogando' || jogador.atacando || jogador.recarga > 0) return;
  jogador.atacando = true;
  jogador.ataqueT = 0;
  jogador.ataqueQuadro = 0;
  jogador.ataqueDir = jogador.dir;
  jogador.golpeAplicado = false;
}

function atualizarAtaque(dt) {
  jogador.ataqueT += dt;
  const q = Math.floor(jogador.ataqueT / PERS.duracaoQuadroAtaque);
  if (q >= 4) {                                   // golpe terminou
    jogador.atacando = false;
    jogador.recarga = 0.05;
    return;
  }
  jogador.ataqueQuadro = q;
  // A espada "acerta" no quadro do meio da animação, uma única vez por golpe.
  if (q >= PERS.quadroDoGolpe && !jogador.golpeAplicado) {
    jogador.golpeAplicado = true;
    aplicarGolpe();
  }
}

/** Área na frente do jogador onde a espada acerta. */
function areaDoGolpe() {
  const { x, y } = jogador;
  switch (jogador.ataqueDir) {
    case 'baixo':    return { x0: x - 34, y0: y - 8,  x1: x + 34, y1: y + 46 };
    case 'cima':     return { x0: x - 34, y0: y - 70, x1: x + 34, y1: y - 10 };
    case 'esquerda': return { x0: x - 66, y0: y - 52, x1: x - 2,  y1: y + 6 };
    default:         return { x0: x + 2,  y0: y - 52, x1: x + 66, y1: y + 6 };
  }
}

function aplicarGolpe() {
  const r = areaDoGolpe();
  for (const ini of inimigos) {
    if (ini.morrendo || ini.invuln > 0) continue;
    // O vírus é tratado como um círculo na altura do corpo.
    const cx = ini.x + ini.knockX, cy = ini.y - 30;
    const px = Math.max(r.x0, Math.min(cx, r.x1));
    const py = Math.max(r.y0, Math.min(cy, r.y1));
    if (Math.hypot(cx - px, cy - py) <= 26) ferirInimigo(ini);
  }
}

function ferirInimigo(ini) {
  ini.hp -= CONFIG.danoGolpe;
  ini.flash = 0.2;
  ini.invuln = 0.2;

  // Recuo: o vírus é empurrado para longe do jogador e depois volta.
  const dx = ini.x - jogador.x, dy = ini.y - jogador.y;
  const n = Math.hypot(dx, dy) || 1;
  ini.knockX = (dx / n) * 16;
  ini.knockY = (dy / n) * 9;

  tremor = Math.max(tremor, 3);
  faiscas(ini.x, ini.y - 30, 10, ['#fff7c0', '#ffd24a', INIMIGOS[ini.tipo].cor]);
  textoFlutuante(ini.x, ini.y - 76, '-' + CONFIG.danoGolpe, '#ff8a7a');

  if (ini.hp <= 0) {
    ini.hp = 0;
    ini.morrendo = true;
    ini.tMorte = 0;
    tremor = 7;
    faiscas(ini.x, ini.y - 30, 26, ['#ffffff', '#ffd24a', INIMIGOS[ini.tipo].cor]);
    // Libera a passagem assim que o vírus começa a se desfazer.
    const i = colisores.indexOf(ini.colisor);
    if (i >= 0) colisores.splice(i, 1);
  }
}

function atualizarInimigos(dt) {
  for (let i = inimigos.length - 1; i >= 0; i--) {
    const ini = inimigos[i];
    ini.flash = Math.max(0, ini.flash - dt);
    ini.invuln = Math.max(0, ini.invuln - dt);
    const k = Math.exp(-dt * 9);                  // o recuo vai sumindo
    ini.knockX *= k; ini.knockY *= k;

    if (ini.morrendo) {
      ini.tMorte += dt;
      if (ini.tMorte >= DURACAO_MORTE) {
        inimigos.splice(i, 1);
        concluirLocal(ini.local);                 // vírus derrotado: libera a informação
      }
    }
  }
}

/** Descobre o que está ao alcance e mostra o aviso correspondente. */
function atualizarAlvo() {
  let novo = null, melhor = 1e9;

  // 1º: vírus vivos por perto.
  for (const ini of inimigos) {
    if (ini.morrendo) continue;
    const d = Math.hypot(ini.x - jogador.x, (ini.y - jogador.y) * 1.2);
    if (d < 130 && d < melhor) { melhor = d; novo = { tipo: 'inimigo', ref: ini }; }
  }

  // 2º: portas já liberadas e objetos especiais.
  if (!novo) {
    let menor = CONFIG.alcanceInteracao;
    for (const it of interativos) {
      if (it.tipo === 'local' && !visitados.has(it.id)) continue;   // ainda tem vírus
      const d = Math.hypot(it.x - jogador.x, (it.y - jogador.y) * 1.3);
      if (d < menor) { menor = d; novo = { tipo: 'interativo', ref: it }; }
    }
  }

  const mudou = (!alvo) !== (!novo) || (alvo && novo && alvo.ref !== novo.ref);
  if (mudou) { alvo = novo; mostrarAviso(); }
}

/** Escreve o aviso "[tecla] ação" conforme o alvo atual. */
function mostrarAviso() {
  if (!alvo) {
    el.aviso.hidden = true;
    el.botaoInteragir.hidden = true;
    return;
  }
  el.aviso.hidden = false;
  if (alvo.tipo === 'inimigo') {
    el.avisoTecla.innerHTML = ehToque ? '' : '<kbd>Espaço</kbd>';
    el.avisoTexto.textContent = ehToque ? 'Toque na espada para atacar!' : 'Ataque o vírus!';
    el.botaoInteragir.hidden = true;
  } else {
    el.avisoTecla.innerHTML = ehToque ? '' : '<kbd>E</kbd>';
    el.avisoTexto.textContent = ehToque ? alvo.ref.acao + ' (botão i)' : alvo.ref.acao;
    el.botaoInteragir.hidden = false;
  }
}

/** Abre a informação do alvo (porta liberada, placa, baú...). */
function interagir() {
  if (estado !== 'jogando' || !alvo || alvo.tipo !== 'interativo') return;
  const it = alvo.ref;
  let sub = it.tipo === 'local' ? 'Local já visitado' : '';

  // Cristal secreto: bônus de pontos na primeira vez.
  if (it.bonus && !bonus.has(it.id)) {
    bonus.add(it.id);
    ganharPontos(CONFIG.pontosBonus, it.x, it.y - 60);
    guardarProgresso();
    sub = 'Bônus! +' + CONFIG.pontosBonus + ' pontos';
  }
  abrirInfo(it, sub);
}

/* ---------- Efeitos visuais ---------- */
function faiscas(x, y, n, cores) {
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2, vel = 60 + Math.random() * 140;
    particulas.push({
      x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 40,
      vida: 0.35 + Math.random() * 0.3, vidaMax: 0.65,
      cor: cores[Math.floor(Math.random() * cores.length)],
      tam: 2 + Math.floor(Math.random() * 3)
    });
  }
}

function textoFlutuante(x, y, texto, cor) {
  textosFlutuantes.push({ x, y, texto, cor, vida: 0.9 });
}

function atualizarEfeitos(dt) {
  for (let i = particulas.length - 1; i >= 0; i--) {
    const p = particulas[i];
    p.vida -= dt;
    if (p.vida <= 0) { particulas.splice(i, 1); continue; }
    p.vy += 380 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  for (let i = textosFlutuantes.length - 1; i >= 0; i--) {
    const t = textosFlutuantes[i];
    t.vida -= dt;
    t.y -= 28 * dt;
    if (t.vida <= 0) textosFlutuantes.splice(i, 1);
  }
  tremor = Math.max(0, tremor - dt * 18);
}

/** Câmera segue o jogador suavemente e nunca sai do mapa. */
function atualizarCamera(dt) {
  const visL = telaL, visA = telaA;
  const alvoX = Math.max(0, Math.min(MUNDO_L - visL, jogador.x - visL / 2));
  const alvoY = Math.max(0, Math.min(MUNDO_A - visA, jogador.y - 30 - visA / 2));
  const k = Math.min(1, dt * 8);
  camera.x += (alvoX - camera.x) * k;
  camera.y += (alvoY - camera.y) * k;
}


/* ==========================================================================
   10. DESENHO (renderização no canvas)
   ========================================================================== */

/** Ajusta o tamanho do canvas e o zoom sempre que a janela muda. */
function ajustarTela() {
  const dpr = window.devicePixelRatio || 1;
  tela.width = Math.round(window.innerWidth * dpr);
  tela.height = Math.round(window.innerHeight * dpr);

  // Zoom: mostra aproximadamente 10 tiles de altura em computadores e tablets;
  // em celulares o zoom é menor para caber mais mapa na tela.
  // Os valores são múltiplos de 0,25 para os tiles terem tamanho "redondo".
  const alvoZoom = Math.min(window.innerHeight / 470, window.innerWidth / 640);
  const zoomCss = Math.max(0.75, Math.min(3, Math.round(alvoZoom * 4) / 4));
  zoom = zoomCss * dpr;

  // Área visível, medida em unidades do MUNDO (é o que a câmera usa).
  telaL = tela.width / zoom;
  telaA = tela.height / zoom;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Vinheta (cantos levemente escurecidos), recriada a cada redimensionamento.
  vigneta = ctx.createRadialGradient(tela.width / 2, tela.height / 2, Math.min(tela.width, tela.height) * 0.35,
                                     tela.width / 2, tela.height / 2, Math.max(tela.width, tela.height) * 0.75);
  vigneta.addColorStop(0, 'rgba(8,10,25,0)');
  vigneta.addColorStop(1, 'rgba(8,10,25,0.38)');
}

function desenhar() {
  const Z = zoom;

  // Fundo (aparece só se a janela for maior que o mapa).
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2d6a2a';
  ctx.fillRect(0, 0, tela.width, tela.height);

  // "Chacoalhão" da tela quando algo é atingido.
  const sx = tremor > 0 ? Math.round((Math.random() - 0.5) * tremor * 2) : 0;
  const sy = tremor > 0 ? Math.round((Math.random() - 0.5) * tremor * 2) : 0;

  // A partir daqui, tudo é desenhado em coordenadas do MUNDO.
  // Arredondamos o deslocamento para pixels inteiros: evita frestas entre tiles.
  ctx.setTransform(Z, 0, 0, Z, Math.round(-camera.x * Z) + sx, Math.round(-camera.y * Z) + sy);

  const vx0 = camera.x, vy0 = camera.y, vx1 = camera.x + telaL, vy1 = camera.y + telaA;

  desenharChao(vx0, vy0, vx1, vy1);

  // Flores e capim (no chão, atrás de tudo).
  for (const o of decalques) if (visivel(o, vx0, vy0, vx1, vy1)) desenharObjeto(o);

  // Lista de tudo que fica "em pé" no mapa, ordenada por profundidade.
  const lista = [];
  for (const o of estaticos) if (visivel(o, vx0, vy0, vx1, vy1)) lista.push(o);
  for (const ini of inimigos) lista.push({ sortY: ini.y, desenhar: () => desenharInimigo(ini) });
  lista.push({ sortY: jogador.y, desenhar: desenharJogador });
  lista.sort((a, b) => a.sortY - b.sortY);
  for (const item of lista) item.desenhar ? item.desenhar() : desenharObjeto(item);

  // Camada de cima: nomes, barras de vida, partículas e textos.
  desenharRotulos();
  for (const ini of inimigos) if (!ini.morrendo) desenharBarraVida(ini);
  desenharEfeitos();

  // Vinheta em coordenadas de tela.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = vigneta;
  ctx.fillRect(0, 0, tela.width, tela.height);

  desenharMinimapa();
}

function visivel(o, x0, y0, x1, y1) {
  return o.dx + o.dw > x0 && o.dx < x1 && o.dy + o.dh > y0 && o.dy < y1;
}

function desenharObjeto(o) {
  ctx.drawImage(imgs[o.img], o.sx, o.sy, o.sw, o.sh, o.dx, o.dy, o.dw, o.dh);
}

/** Desenha só os tiles que aparecem na tela. */
function desenharChao(vx0, vy0, vx1, vy1) {
  const c0 = Math.max(0, Math.floor(vx0 / T)), c1 = Math.min(CONFIG.colunas - 1, Math.floor(vx1 / T));
  const l0 = Math.max(0, Math.floor(vy0 / T)), l1 = Math.min(CONFIG.linhas - 1, Math.floor(vy1 / T));
  const folga = 1 / zoom;                          // 1 pixel de tela de sobreposição (sem frestas)
  const img = imgs.mapa;
  const brilho = Math.floor(tempo * 2);

  for (let l = l0; l <= l1; l++) {
    for (let c = c0; c <= c1; c++) {
      const nome = chao[l][c];
      const [tc, tl] = TILES[nome];
      ctx.drawImage(img, GRADE_X[tc] + 2, GRADE_Y[tl] + 2, LADO_TILE, LADO_TILE,
                    c * T, l * T, T + folga, T + folga);

      // Pequenos brilhos piscando na água, só para dar vida.
      if (nome === 'agua' && hash2(c * 3 + brilho, l * 7) < 0.035) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(c * T + 10 + hash2(c, l) * 22, l * T + 14 + hash2(l, c) * 18, 7, 2);
      }
    }
  }
}

/** Desenha um quadro [linha, coluna] de uma folha de sprites, "pisando" em (x, y). */
function desenharQuadro(img, cel, larg, alt, ancoraX, ancoraY, x, y, escala, espelhar) {
  const sx = cel[1] * larg, sy = cel[0] * alt;
  if (espelhar) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, larg, alt, -ancoraX * escala, y - ancoraY * escala, larg * escala, alt * escala);
    ctx.restore();
  } else {
    ctx.drawImage(img, sx, sy, larg, alt, x - ancoraX * escala, y - ancoraY * escala, larg * escala, alt * escala);
  }
}

function desenharJogador() {
  const dir = jogador.dir;
  let cel, espelhar = false, deslocY = 0;

  if (jogador.atacando) {
    // Golpe de espada (quadros próprios para cada direção).
    cel = PERS.ataque[jogador.ataqueDir][jogador.ataqueQuadro];
    if (cel[2]) espelhar = true;
  } else if (jogador.andando) {
    const correndo = jogador.correndo;
    const seq = correndo ? PERS.correr[dir] : PERS.andar[dir];
    const tq = correndo ? PERS.tempoQuadroCorrer : PERS.tempoQuadro[dir];
    cel = seq[Math.floor(jogador.tempoAnim / tq) % seq.length];
    if (cel[2]) espelhar = true;                                       // quadro espelhado (passada de costas)
    deslocY = -Math.abs(Math.sin(jogador.tempoAnim * (correndo ? 20 : 12))) * (correndo ? 2.5 : 1.5);   // pulinho
  } else {
    cel = PERS.parado[dir];
  }

  desenharSombra(jogador.x, jogador.y, 13);
  desenharQuadro(imgs.personagem, cel, PERS.celulaL, PERS.celulaA, PERS.ancoraX, PERS.ancoraY,
                 jogador.x, jogador.y + deslocY + 2, PERS.escala, espelhar);

  // Golpe para cima: só há o personagem de costas, então o corte é desenhado aqui.
  if (jogador.atacando && jogador.ataqueDir === 'cima' && jogador.ataqueQuadro >= 1 && jogador.ataqueQuadro <= 2) {
    desenharCorteCima();
  }
}

/** Arco brilhante (o "corte" da espada) para o golpe para cima. */
function desenharCorteCima() {
  const prog = jogador.ataqueQuadro === 1 ? 0.55 : 1;
  const cx = jogador.x, cy = jogador.y - 26;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(160, 235, 255, 0.85)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, Math.PI * 1.12, Math.PI * (1.12 + 0.76 * prog));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, Math.PI * 1.15, Math.PI * (1.15 + 0.7 * prog));
  ctx.stroke();
  ctx.restore();
}

/** Versão toda branca de um quadro de vírus (usada no "piscar" quando leva dano). */
function quadroBranco(cel) {
  const chave = cel[0] + ',' + cel[1];
  if (!brancos.has(chave)) {
    const c = document.createElement('canvas');
    c.width = CELULA_VIRUS.l; c.height = CELULA_VIRUS.a;
    const x = c.getContext('2d');
    x.drawImage(imgs.virus, cel[1] * CELULA_VIRUS.l, cel[0] * CELULA_VIRUS.a, CELULA_VIRUS.l, CELULA_VIRUS.a,
                0, 0, CELULA_VIRUS.l, CELULA_VIRUS.a);
    x.globalCompositeOperation = 'source-atop';      // pinta só onde já há desenho
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, c.width, c.height);
    brancos.set(chave, c);
  }
  return brancos.get(chave);
}

function desenharInimigo(ini) {
  const def = INIMIGOS[ini.tipo];
  const C = CELULA_VIRUS;
  const px = ini.x + ini.knockX, py = ini.y + ini.knockY;
  const flutua = def.voa ? -12 + Math.sin(tempo * 3 + ini.fase) * 3 : Math.sin(tempo * 3 + ini.fase) * 1.2;

  desenharSombra(ini.x, ini.y, def.voa ? 15 : 19);

  if (ini.morrendo) {
    // Explosão: 3 quadros, centrada no corpo do vírus.
    const k = Math.min(2, Math.floor(ini.tMorte / (DURACAO_MORTE / 3)));
    const e = def.escala * 1.3;
    ctx.globalAlpha = Math.max(0.2, 1 - ini.tMorte / DURACAO_MORTE * 0.7);
    ctx.drawImage(imgs.virus, EXPLOSAO[k][1] * C.l, EXPLOSAO[k][0] * C.a, C.l, C.a,
                  px - C.l * e / 2, py - 32 - C.a * e / 2, C.l * e, C.a * e);
    ctx.globalAlpha = 1;
    return;
  }

  let cel = def.quadros[Math.floor(tempo * 3 + ini.fase) % 2];
  let origem = imgs.virus, sx = cel[1] * C.l, sy = cel[0] * C.a;

  if (ini.flash > 0.1) {                      // 1º instante: pisca em branco
    origem = quadroBranco(cel); sx = 0; sy = 0;
  } else if (ini.flash > 0) {                 // depois: mostra a cara de "dói!"
    cel = def.dano; sx = cel[1] * C.l; sy = cel[0] * C.a;
  }

  const e = def.escala;
  ctx.drawImage(origem, sx, sy, C.l, C.a,
                px - C.ancoraX * e, py + flutua - C.ancoraY * e, C.l * e, C.a * e);
}

function desenharSombra(x, y, raio) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, raio, raio * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Barra de vida do vírus: 5 quadradinhos, um por golpe necessário. */
function desenharBarraVida(ini) {
  const def = INIMIGOS[ini.tipo];
  const w = 46, h = 8;
  const x = Math.round(ini.x + ini.knockX - w / 2);
  const y = Math.round(ini.y + ini.knockY - 68 + (def.voa ? -12 : 0));
  ctx.fillStyle = '#000';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#3a1218';
  ctx.fillRect(x, y, w, h);
  const seg = (w - (ini.hpMax - 1)) / ini.hpMax;
  ctx.fillStyle = ini.hp <= 2 ? '#ff9a2e' : '#e8433b';
  for (let i = 0; i < ini.hp; i++) {
    ctx.fillRect(Math.round(x + i * (seg + 1)), y + 1, Math.floor(seg), h - 2);
  }
}

/** Nomes sobre os prédios (aparecem quando o jogador se aproxima). */
function desenharRotulos() {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '8px "Press Start 2P", "Courier New", monospace';

  for (const it of interativos) {
    if (it.tipo !== 'local') continue;
    const p = it.predio;
    const dist = Math.hypot(p.dx + p.dw / 2 - jogador.x, p.dy + p.dh / 2 - jogador.y);
    const opac = Math.max(0, Math.min(1, (420 - dist) / 150));
    if (opac <= 0) continue;

    const feito = visitados.has(it.id);
    const larg = ctx.measureText(it.rotulo).width + 14;
    const x = p.dx + p.dw / 2, y = p.dy - 8;
    ctx.globalAlpha = opac;
    ctx.fillStyle = 'rgba(21,26,48,0.9)';
    ctx.fillRect(Math.round(x - larg / 2), Math.round(y - 9), Math.round(larg), 18);
    ctx.strokeStyle = feito ? '#5fd35f' : '#f4e9c8';     // borda verde = já visitado
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(x - larg / 2), Math.round(y - 9), Math.round(larg), 18);
    ctx.fillStyle = feito ? '#5fd35f' : '#f4e9c8';
    ctx.fillText(it.rotulo, x, y + 1);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

function desenharEfeitos() {
  for (const p of particulas) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / p.vidaMax * 1.4));
    ctx.fillStyle = p.cor;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.tam, p.tam);
  }
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.font = 'bold 10px "Press Start 2P", "Courier New", monospace';
  for (const t of textosFlutuantes) {
    ctx.globalAlpha = Math.max(0, Math.min(1, t.vida * 2));
    ctx.fillStyle = '#000';
    ctx.fillText(t.texto, t.x + 1, t.y + 1);
    ctx.fillStyle = t.cor;
    ctx.fillText(t.texto, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
}


/* ==========================================================================
   11. MINIMAPA
   --------------------------------------------------------------------------
   Mostra o terreno e a posição do jogador. As construções só aparecem
   depois de visitadas (a menos que CONFIG.minimapaMostraLocais seja true).
   ========================================================================== */
const COR_MINI = {
  grama: '#5aa83a', gramaDensa: '#4e9a32', areia: '#e2c07a', pedra: '#8b8f9a',
  agua: '#3f8fe0', aguaBordaSul: '#3f8fe0', ponte: '#9a6a3a'
};

/** Desenha uma vez só o fundo do minimapa (2 pixels por tile). */
function criarMinimapaBase() {
  const c = document.createElement('canvas');
  c.width = CONFIG.colunas * 2; c.height = CONFIG.linhas * 2;
  const x = c.getContext('2d');
  for (let l = 0; l < CONFIG.linhas; l++) {
    for (let col = 0; col < CONFIG.colunas; col++) {
      x.fillStyle = COR_MINI[chao[l][col]];
      x.fillRect(col * 2, l * 2, 2, 2);
    }
  }
  // Árvores como pontinhos escuros.
  x.fillStyle = '#2f6e2a';
  for (const o of estaticos) {
    if (o.img === 'mapa' && o.dh > 120) x.fillRect(Math.round((o.dx + o.dw / 2) / T * 2) - 1, Math.round((o.dy + o.dh) / T * 2) - 2, 2, 2);
  }
  return c;
}

function desenharMinimapa() {
  if (estado === 'menu' || estado === 'carregando') return;
  const m = el.minimapa.getContext('2d');
  m.drawImage(mapaMini, 0, 0);

  // Construções: só as visitadas (verde), ou todas se a configuração permitir.
  for (const loc of LOCAIS) {
    const feito = visitados.has(loc.id);
    if (!feito && !CONFIG.minimapaMostraLocais) continue;
    const p = loc._predio;
    m.fillStyle = loc.cor;
    m.fillRect(Math.round(p.dx / T * 2), Math.round((p.dy + p.dh * 0.35) / T * 2),
               Math.round(p.dw / T * 2), Math.round(p.dh * 0.65 / T * 2));
    const px = Math.round((p.dx + p.dw / 2) / T * 2), py = Math.round((p.dy + p.dh) / T * 2);
    m.fillStyle = '#151a30';
    m.fillRect(px - 3, py - 3, 6, 6);
    m.fillStyle = feito ? '#5fd35f' : '#f2b632';
    m.fillRect(px - 2, py - 2, 4, 4);
  }

  // Jogador: ponto branco piscando.
  if (Math.floor(tempo * 3) % 2 === 0) {
    const jx = Math.round(jogador.x / T * 2), jy = Math.round(jogador.y / T * 2);
    m.fillStyle = '#151a30'; m.fillRect(jx - 3, jy - 3, 6, 6);
    m.fillStyle = '#ffffff'; m.fillRect(jx - 2, jy - 2, 4, 4);
  }
}


/* ==========================================================================
   12. PAINEL DE INFORMAÇÃO
   --------------------------------------------------------------------------
   Abre sozinho quando o vírus de uma construção é derrotado e mostra todas
   as informações de uma vez. Também abre ao interagir com placas, portal,
   baú etc. (e para rever uma construção já liberada).
   ========================================================================== */

function abrirInfo(it, subtitulo) {
  estado = 'info';
  infoAtual = it;
  jogador.atacando = false;
  jogador.andando = false;
  toqueAtaque = false;
  soltarJoystick();

  el.infoTitulo.textContent = it.nome;
  el.infoSub.textContent = subtitulo || '';
  el.infoSub.hidden = !subtitulo;
  desenharRetrato(it.retrato);

  // Lista de informações (tudo de uma vez).
  el.infoLista.innerHTML = '';
  for (const item of it.itens) {
    const texto = typeof item === 'string' ? item : item.t;
    const tags = (typeof item === 'string' ? null : item.tags) || [];

    const li = document.createElement('li');
    li.className = 'item';
    const marca = document.createElement('span');
    marca.className = 'marca';
    marca.textContent = '▸';
    const conteudo = document.createElement('div');
    conteudo.className = 'conteudo';
    conteudo.textContent = texto;
    if (tags.length) {
      const caixa = document.createElement('div');
      caixa.className = 'tags';
      for (const t of tags) {
        const chip = document.createElement('span');
        chip.className = 'tag';
        chip.textContent = t;
        caixa.appendChild(chip);
      }
      conteudo.appendChild(caixa);
    }
    li.append(marca, conteudo);
    el.infoLista.appendChild(li);
  }

  // Botões de link (projetos, GitHub, contatos).
  el.infoLinks.innerHTML = '';
  for (const l of it.links || []) {
    const a = document.createElement('a');
    a.className = 'botao';
    a.href = l.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = l.rotulo + ' ↗';
    el.infoLinks.appendChild(a);
  }

  el.info.hidden = false;
  el.infoLista.scrollTop = 0;
  el.aviso.hidden = true;
  el.botaoInteragir.hidden = true;
  alvo = null;
  atualizarControlesToque();
}

function fecharInfo() {
  if (estado !== 'info') return;
  estado = 'jogando';
  infoAtual = null;
  el.info.hidden = true;
  jogador.recarga = 0.4;          // evita um golpe "sem querer" ao fechar com Espaço
  alvo = null;
  atualizarControlesToque();

  // Visitou todas as construções? Então venceu!
  if (!venceu && visitados.size === LOCAIS.length) mostrarVitoria();
}

/** Desenha a miniatura (prédio, objeto) no quadro de retrato do painel. */
function desenharRetrato(r) {
  const c = el.retrato.getContext('2d');
  c.clearRect(0, 0, 64, 64);
  c.imageSmoothingEnabled = true;
  const [sx, sy, sw, sh] = r.rect;
  const e = Math.min(58 / sw, 58 / sh);
  const dw = sw * e, dh = sh * e;
  c.drawImage(imgs[r.img], sx, sy, sw, sh, (64 - dw) / 2, (64 - dh) / 2, dw, dh);
}


/* ==========================================================================
   13. PONTOS, VITÓRIA E REINÍCIO
   ========================================================================== */

/** Soma pontos, mostra "+N" no mapa e atualiza o placar. */
function ganharPontos(qtd, x, y) {
  pontos += qtd;
  textoFlutuante(x, y, '+' + qtd, '#ffe27a');
  atualizarHud();
}

function atualizarHud() {
  el.pontos.textContent = pontos;
  el.contador.textContent = visitados.size + '/' + LOCAIS.length;
}

/** Chamada quando o vírus de uma construção termina de se desfazer. */
function concluirLocal(loc) {
  const porta = interativos.find(i => i.tipo === 'local' && i.id === loc.id);
  const primeira = !visitados.has(loc.id);
  if (primeira) {
    visitados.add(loc.id);
    ganharPontos(CONFIG.pontosPorLocal, porta.x, porta.y - 70);
    guardarProgresso();
  }
  abrirInfo(porta, primeira ? 'Informação desbloqueada! +' + CONFIG.pontosPorLocal + ' pontos' : 'Local já visitado');
}

/* ---------- Salvar / carregar progresso (no próprio navegador) ---------- */
function guardarProgresso() {
  try {
    localStorage.setItem(CONFIG.chaveArmazenamento,
      JSON.stringify({ v: [...visitados], b: [...bonus], p: pontos }));
  } catch (e) { /* sem armazenamento: tudo bem, o jogo continua */ }
}

function carregarProgresso() {
  visitados = new Set(); bonus = new Set(); pontos = 0;
  try {
    const salvo = JSON.parse(localStorage.getItem(CONFIG.chaveArmazenamento) || 'null');
    if (!salvo) return;
    const idsLocais = new Set(LOCAIS.map(l => l.id));
    visitados = new Set((salvo.v || []).filter(id => idsLocais.has(id)));
    bonus = new Set(salvo.b || []);
    pontos = Number(salvo.p) || 0;
  } catch (e) { /* dados inválidos: começa do zero */ }
}

function apagarProgresso() {
  try { localStorage.removeItem(CONFIG.chaveArmazenamento); } catch (e) { /* ignora */ }
}

/* ---------- Vitória ---------- */
function mostrarVitoria() {
  venceu = true;
  estado = 'vitoria';
  vitoriaDesde = performance.now();

  // Já apaga o progresso salvo: se a página for recarregada, o jogo começa do zero.
  apagarProgresso();

  el.vitPontuacao.textContent = pontos;

  // Troféu desenhado no quadro da tela de vitória.
  const c = el.vitTrofeu.getContext('2d');
  c.clearRect(0, 0, 96, 96);
  c.imageSmoothingEnabled = true;
  const [sx, sy, sw, sh] = SPR.objetos.trofeu;
  const e = Math.min(90 / sw, 90 / sh);
  c.drawImage(imgs.construcoes, sx, sy, sw, sh, (96 - sw * e) / 2, (96 - sh * e) / 2, sw * e, sh * e);

  // Botões de contato (só os que têm url preenchida).
  el.vitLinks.innerHTML = '';
  for (const l of CONFIG.contatos.filter(c2 => c2.url)) {
    const a = document.createElement('a');
    a.className = 'botao';
    a.href = l.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = l.rotulo + ' ↗';
    el.vitLinks.appendChild(a);
  }

  el.aviso.hidden = true;
  el.vitoria.hidden = false;
  atualizarControlesToque();
}

/** Zera todos os dados e volta para a tela inicial, pronto para jogar de novo. */
function reiniciarJogo() {
  if (estado !== 'vitoria') return;

  apagarProgresso();
  visitados = new Set(); bonus = new Set(); pontos = 0; venceu = false;
  alvo = null; infoAtual = null; tremor = 0;

  // Jogador de volta ao ponto de partida.
  Object.assign(jogador, {
    x: INICIO.x, y: INICIO.y, dir: 'baixo', andando: false, atacando: false, recarga: 0, tempoAnim: 0
  });

  construirMundo();            // recria o mundo, inclusive todos os vírus
  atualizarHud();
  centralizarCamera();

  el.vitoria.hidden = true;
  el.hud.hidden = true;
  el.aviso.hidden = true;
  el.telaInicial.hidden = false;
  estado = 'menu';
  atualizarControlesToque();
  el.botaoIniciar.focus();
}

function centralizarCamera() {
  camera.x = Math.max(0, Math.min(MUNDO_L - telaL, jogador.x - telaL / 2));
  camera.y = Math.max(0, Math.min(MUNDO_A - telaA, jogador.y - 30 - telaA / 2));
}


/* ==========================================================================
   14. INTERFACE E INÍCIO DO JOGO
   ========================================================================== */

/* ---------- Controles de toque ---------- */

/** Mostra os controles de toque só quando faz sentido (aparelho de toque + jogo rodando). */
function atualizarControlesToque() {
  const jogando = (estado === 'jogando' || estado === 'info');
  el.toque.hidden = !(ehToque && jogando);
  el.instrToque.hidden = !ehToque;
  el.telaCheia.hidden = !(ehToque && jogando && document.documentElement.requestFullscreen);
}

/** Alguém tocou na tela: passa a mostrar os controles de toque. */
function detectarToque() {
  if (ehToque) return;
  ehToque = true;
  atualizarControlesToque();
  mostrarAviso();
}

/** Calcula o vetor do joystick (de -1 a 1) a partir do ponto tocado. */
function moverJoystick(e) {
  const r = el.joystick.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const max = r.width * 0.34;                      // até onde o botão pode ir
  const d = Math.hypot(dx, dy);
  if (d > max) { dx *= max / d; dy *= max / d; }
  el.joystickBotao.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';

  const nx = dx / max, ny = dy / max;
  const forca = Math.hypot(nx, ny);
  if (forca < 0.22) { joy.x = 0; joy.y = 0; }      // "zona morta": evita andar sem querer
  else { joy.x = nx; joy.y = ny; }
}

function soltarJoystick() {
  joy.ativo = false; joy.id = null; joy.x = 0; joy.y = 0;
  el.joystickBotao.style.transform = 'translate(0px,0px)';
}

function configurarToque() {
  const base = el.joystick;
  base.addEventListener('pointerdown', e => {
    e.preventDefault();
    joy.ativo = true; joy.id = e.pointerId;
    try { base.setPointerCapture(e.pointerId); } catch (erro) { /* sem captura: tudo bem */ }
    moverJoystick(e);
  });
  base.addEventListener('pointermove', e => {
    if (joy.ativo && e.pointerId === joy.id) moverJoystick(e);
  });
  for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    base.addEventListener(tipo, e => { if (e.pointerId === joy.id) soltarJoystick(); });
  }

  // Botão da espada: segurar encadeia golpes.
  const atk = el.botaoAtaque;
  atk.addEventListener('pointerdown', e => {
    e.preventDefault();
    try { atk.setPointerCapture(e.pointerId); } catch (erro) { /* sem captura: tudo bem */ }
    atk.classList.add('pressionado');
    toqueAtaque = true;
    if (estado === 'jogando') iniciarAtaque();
  });
  const soltarAtaque = () => { toqueAtaque = false; atk.classList.remove('pressionado'); };
  for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) atk.addEventListener(tipo, soltarAtaque);

  // Botão "i": ver informação.
  el.botaoInteragir.addEventListener('pointerdown', e => { e.preventDefault(); interagir(); });

  // Evita menu de "segurar o dedo" e zoom por gesto nos controles.
  el.toque.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => {
    if (!e.target.closest('#info-lista, #tela-inicial-caixa, #vitoria-caixa')) e.preventDefault();
  }, { passive: false });

  // Primeiro toque na tela: ativa o modo toque (inclusive em tablets e notebooks com tela de toque).
  window.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') detectarToque(); }, { passive: true });

  // Mouse: clicar no mapa também ataca.
  tela.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button === 0 && estado === 'jogando') iniciarAtaque();
  });

  // Tela cheia (útil em celular e tablet; o iPhone não permite).
  el.telaCheia.addEventListener('click', e => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
    e.currentTarget.blur();
  });
}

function configurarInterface() {
  // Painel de informação.
  el.infoContinuar.addEventListener('click', e => { fecharInfo(); e.currentTarget.blur(); });
  el.infoFechar.addEventListener('click', e => { fecharInfo(); e.currentTarget.blur(); });

  // Vitória e início.
  el.botaoReiniciar.addEventListener('click', e => { reiniciarJogo(); e.currentTarget.blur(); });
  el.botaoIniciar.addEventListener('click', e => { iniciarJogo(); e.currentTarget.blur(); });

  configurarToque();

  window.addEventListener('resize', ajustarTela);
  window.addEventListener('orientationchange', () => setTimeout(ajustarTela, 200));
}

function iniciarJogo() {
  if (estado !== 'menu') return;
  estado = 'jogando';
  el.telaInicial.hidden = true;
  el.hud.hidden = false;
  atualizarControlesToque();
}

/** Junta todas as peças: carrega imagens, monta o mundo e liga o loop. */
function iniciar() {
  ehToque = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  // O minimapa tem 2 pixels por tile.
  el.minimapa.width = CONFIG.colunas * 2;
  el.minimapa.height = CONFIG.linhas * 2;

  ajustarTela();
  configurarInterface();
  atualizarControlesToque();

  carregarTudo()
    .then(() => {
      carregarProgresso();
      construirMundo();
      atualizarHud();
      centralizarCamera();

      estado = 'menu';
      el.botaoIniciar.disabled = false;
      el.botaoIniciar.textContent = 'Começar a explorar';
      el.botaoIniciar.focus();
    })
    .catch(erro => {
      el.erro.hidden = false;
      el.erro.textContent = 'Não consegui carregar a imagem "' + erro.message + '". ' +
        'Confira se a pasta "assets" está ao lado do index.html e se contém: ' +
        Object.values(ARQUIVOS).map(c => c[0].replace('assets/', '')).join(', ') + '.';
      el.botaoIniciar.textContent = 'Erro ao carregar';
    });

  requestAnimationFrame(quadro);
}


/* ==========================================================================
   15. LOOP PRINCIPAL
   --------------------------------------------------------------------------
   O navegador chama "quadro" cerca de 60 vezes por segundo. A cada vez:
   calculamos quanto tempo passou (dt), atualizamos a lógica e redesenhamos.
   ========================================================================== */
let ultimoQuadro = performance.now();

function quadro(agora) {
  const dt = Math.min(0.05, (agora - ultimoQuadro) / 1000);   // limita para não "teleportar" ao voltar de outra aba
  ultimoQuadro = agora;

  if (estado !== 'carregando') {
    atualizar(dt);
    desenhar();
  }
  requestAnimationFrame(quadro);
}

iniciar();
