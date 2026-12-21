/* ==========================================================================
   PORTFÓLIO EM FORMA DE JOGO — codigo.js
   --------------------------------------------------------------------------
   Visão geral: o jogador controla o Deivid em um mapa visto de cima
   (estilo RPG 16 bits). Cada construção tem uma pessoa para conversar,
   e cada conversa fala de uma parte do portfólio.

   Índice deste arquivo:
     1. CONFIGURAÇÕES GERAIS ........ tamanhos, velocidades, contatos
     2. CONTEÚDO DO PORTFÓLIO ....... textos e links (EDITE AQUI!)
     3. RECORTES DOS SPRITES ........ onde fica cada desenho nas imagens
     4. ESTADO GLOBAL ............... variáveis compartilhadas
     5. CARREGAMENTO DE IMAGENS
     6. GERAÇÃO DO MUNDO ............ terreno, prédios, props, vegetação
     7. ENTRADA ..................... teclado e toque
     8. FÍSICA E COLISÃO
     9. ATUALIZAÇÃO (lógica a cada quadro)
    10. DESENHO (renderização no canvas)
    11. MINIMAPA
    12. DIÁLOGO .................... caixa de conversa
    13. INTERFACE E INÍCIO DO JOGO
    14. LOOP PRINCIPAL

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

  // Tamanho do mapa, medido em tiles (72 x 56 = 3456 x 2688 pixels).
  colunas: 72,
  linhas: 56,

  // Velocidades do personagem, em pixels por segundo.
  velocidadeAndar: 150,
  velocidadeCorrer: 250,   // segurando Shift

  // Distância (em pixels) para o jogador conseguir conversar/interagir.
  alcanceInteracao: 70,

  // Mude este número para gerar uma floresta diferente (mesmo número = mesma floresta).
  semente: 20260611,

  // Endereço do seu GitHub (usado no portal e no baú de contato).
  github: 'https://github.com/deividfrechou',

  // Contatos mostrados no "Baú de contato".
  // Itens com url vazia ('') não aparecem. Preencha os que quiser, por exemplo:
  //   { rotulo: 'E-mail',   url: 'mailto:seuemail@exemplo.com' }
  //   { rotulo: 'LinkedIn', url: 'https://www.linkedin.com/in/seu-perfil' }
  contatos: [
    { rotulo: 'GitHub',   url: 'https://github.com/deividfrechou' },
    { rotulo: 'E-mail',   url: '' },
    { rotulo: 'LinkedIn', url: '' }
  ],

  // Nome usado para salvar no navegador quais locais já foram visitados.
  chaveArmazenamento: 'portfolio-deivid-visitados'
};

// Atalho para o tamanho do tile (usado em muitas contas).
const T = CONFIG.tamanhoTile;


/* ==========================================================================
   2. CONTEÚDO DO PORTFÓLIO  (EDITE AQUI!)
   --------------------------------------------------------------------------
   Cada LOCAL é uma construção com uma pessoa (NPC) na porta.

   Campos de cada local:
     id        identificador único (sem espaços)
     rotulo    nome curto que aparece sobre o prédio e no aviso
     nome      nome completo, mostrado no cabeçalho da conversa
     predio    qual desenho usar (veja SPR.predios na seção 3)
     col,linha posição: col = centro do prédio (em tiles),
               linha = onde fica o "chão" do prédio (em tiles)
     npc       { nome: cargo da pessoa, cor: cor da camiseta }
     cor       cor do pontinho no minimapa
     falas     lista de falas. Cada clique na seta para baixo mostra a próxima.
               Uma fala pode ser um texto simples ou { t: 'texto', tags: ['a','b'] }
               (as "tags" aparecem como etiquetinhas, ótimo para skills)
     links     (opcional) botões exibidos no fim da conversa: { rotulo, url }
   ========================================================================== */
const LOCAIS = [

  /* ---------------- Ponto de partida: apresentação ---------------- */
  {
    id: 'sobre', rotulo: 'Sobre mim', nome: 'Casa do Deivid',
    predio: 'casa', col: 27.6, linha: 25,
    npc: { nome: 'Guia da Cidade', cor: '#c0392b' }, cor: '#c0583f',
    falas: [
      'Olá, visitante! Seja bem-vindo ao portfólio do Deivid.',
      'Ele é professor de informática há 17 anos e programador web.',
      'Cada lugar desta cidade conta uma parte da história dele. Chegue perto de cada pessoa e aperte E para conversar.',
      'Visite a faculdade, a empresa, o laboratório de skills e as casinhas dos projetos. Seu progresso aparece no canto da tela.',
      'Boa exploração!'
    ]
  },

  /* ---------------- Formação ---------------- */
  {
    id: 'faculdade', rotulo: 'Faculdade', nome: 'Faculdade — Formação',
    predio: 'faculdade', col: 12, linha: 14,
    npc: { nome: 'Secretária Acadêmica', cor: '#8e44ad' }, cor: '#a8643f',
    falas: [
      'Bem-vindo à Faculdade! Aqui eu conto sobre a formação do Deivid.',
      'Análise e Desenvolvimento de Sistemas.',
      'Curso de Java com Banco de Dados.',
      'Programador Web.',
      'É a base que ele leva para a sala de aula e para os projetos.'
    ]
  },

  /* ---------------- Experiência profissional ---------------- */
  {
    id: 'empresa', rotulo: 'Empresa', nome: 'Empresa — Experiência profissional',
    predio: 'predio', col: 44.5, linha: 25,
    npc: { nome: 'Gerente de RH', cor: '#16a085' }, cor: '#4a78c2',
    falas: [
      'Bem-vindo à Empresa! Aqui ficam as experiências profissionais do Deivid.',
      'No total são 17 anos como professor de informática.',
      'Escola New Point.',
      'Data Control.',
      'Senac.',
      'Microlins.',
      'Novo Lar.',
      'Foram muitos anos ensinando tecnologia na prática.'
    ]
  },

  /* ---------------- Skills ---------------- */
  {
    id: 'skills', rotulo: 'Skills', nome: 'Laboratório — Skills',
    predio: 'tecnologia', col: 23, linha: 34,
    npc: { nome: 'Dev do Laboratório', cor: '#2980b9' }, cor: '#3fb6c9',
    falas: [
      'Este é o Laboratório de Skills. Veja as tecnologias que o Deivid domina:',
      { t: 'Front-end',          tags: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'React'] },
      { t: 'Back-end e linguagens', tags: ['PHP', 'Node', 'Python'] },
      { t: 'Desktop',            tags: ['Java Desktop'] },
      { t: 'Ferramentas e CMS',  tags: ['GitHub', 'WordPress'] },
      'Tudo isso aparece nos projetos espalhados pela cidade.'
    ]
  },

  /* ---------------- Projetos ---------------- */
  {
    id: 'biblioteca', rotulo: 'Sistema Biblioteca', nome: 'Projeto — Sistema Biblioteca',
    predio: 'biblioteca', col: 24, linha: 14,
    npc: { nome: 'Bibliotecária', cor: '#d35400' }, cor: '#cdbb8e',
    falas: [
      'Aqui funciona o Sistema Biblioteca.',
      'É uma plataforma completa de gestão de usuários, livros e empréstimos de livros.'
    ]
  },
  {
    id: 'forca', rotulo: 'Jogo da Forca', nome: 'Projeto — Jogo da Forca',
    predio: 'fliperama', col: 48, linha: 34,
    npc: { nome: 'Atendente do Fliperama', cor: '#e84393' }, cor: '#d04ca0',
    falas: [
      'Bem-vindo ao Fliperama! Este é o Jogo da Forca.',
      'Um jogo web da forca, com palavras aleatórias e muita diversão.'
    ]
  },
  {
    id: 'blog-atividades', rotulo: 'Blog de Atividades', nome: 'Projeto — Blog de Atividades',
    predio: 'cabana', col: 60, linha: 34,
    npc: { nome: 'Monitor da Turma', cor: '#27ae60' }, cor: '#4b8a3e',
    falas: [
      'Esta casinha guarda o Blog de Atividades.',
      'É um blog com exercícios para que os alunos do Deivid possam baixar e praticar seus conhecimentos.'
    ]
  },
  {
    id: 'biblioteca-digital', rotulo: 'Biblioteca Digital', nome: 'Projeto — Biblioteca Pública Digital',
    predio: 'cupula', col: 47, linha: 14,
    npc: { nome: 'Bibliotecário Digital', cor: '#34495e' }, cor: '#3d6fd0',
    falas: [
      'Este é o prédio da Biblioteca Pública Digital.',
      'Foi uma atividade da faculdade.',
      'Use o botão abaixo para visitar o projeto no navegador.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/cyber-livros/' }]
  },
  {
    id: 'blog-gringo', rotulo: 'Blog Gringo', nome: 'Projeto — Blog Gringo para venda online',
    predio: 'loja', col: 22, linha: 47,
    npc: { nome: 'Vendedora', cor: '#f39c12' }, cor: '#3b5f9c',
    falas: [
      'Bem-vindo à loja! Aqui está o Blog Gringo.',
      'É um blog em inglês voltado para a venda online.',
      'Use o botão abaixo para visitar o projeto no navegador.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://review-wise.com/' }]
  },
  {
    id: 'calculadora-clt', rotulo: 'Calculadora CLT', nome: 'Projeto — Calculadora CLT',
    predio: 'lab', col: 10, linha: 34,
    npc: { nome: 'Contador', cor: '#7f8c8d' }, cor: '#8a6a3c',
    falas: [
      'Esta é a casa da Calculadora CLT.',
      'Foi uma atividade da faculdade.',
      'Use o botão abaixo para visitar o projeto no navegador.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/calculadora-clt/' }]
  },
  {
    id: 'promessa', rotulo: 'Promessa do Amanhecer', nome: 'Projeto — Landing page Promessa do Amanhecer',
    predio: 'igreja', col: 59, linha: 14,
    npc: { nome: 'Sacristão', cor: '#6c5ce7' }, cor: '#e8e2d0',
    falas: [
      'Esta é a capela da Promessa do Amanhecer.',
      'É uma landing page criada pelo Deivid.',
      'Use o botão abaixo para visitar o projeto no navegador.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/promessa-do-amanhecer/' }]
  },
  {
    id: 'listify', rotulo: 'Lista de Compras', nome: 'Projeto — Lista de compras (Listify)',
    predio: 'mercado', col: 48, linha: 47,
    npc: { nome: 'Atendente do Mercado', cor: '#c0392b' }, cor: '#4f9a3a',
    falas: [
      'Bem-vindo ao Mercado! Aqui mora o Listify.',
      'É uma lista de compras de supermercado.',
      'Use o botão abaixo para visitar o projeto no navegador.'
    ],
    links: [{ rotulo: 'Abrir projeto', url: 'https://deividfrechou.github.io/listify/' }]
  }
];

/* --------------------------------------------------------------------------
   OBJETOS ESPECIAIS: placa, troféu, portal, baú e cristal secreto.
   São objetos do cenário com os quais também dá para interagir.
     sprite   desenho (veja SPR.objetos na seção 3)
     escala   tamanho do desenho
     col,linha posição (em tiles; "linha" é onde o objeto pisa no chão)
     acao     texto do aviso "E → ..."
   -------------------------------------------------------------------------- */
const ESPECIAIS = [
  {
    id: 'placa', nome: 'Placa de boas-vindas', sprite: 'placa', escala: 0.7, col: 39.2, linha: 29.0,
    acao: 'Ler a placa',
    falas: [
      'Bem-vindo à cidade do portfólio!',
      'Use as setas ou WASD para andar e Shift para correr.',
      'Chegue perto das pessoas e aperte E ou Espaço para conversar.',
      'Durante a conversa, a seta para baixo mostra a próxima informação.',
      'A faculdade fica a noroeste, a empresa logo a leste da praça e o laboratório de skills a sudoeste. Os projetos estão espalhados pelo mapa.'
    ]
  },
  {
    id: 'trofeu', nome: 'Troféu da carreira', sprite: 'trofeu', escala: 0.62, col: 33.0, linha: 28.8,
    acao: 'Ver o troféu',
    falas: [
      'Troféu da carreira.',
      '17 anos como professor de informática.'
    ]
  },
  {
    id: 'portal', nome: 'Portal do GitHub', sprite: 'portal', escala: 1.0, col: 36, linha: 9.6,
    acao: 'Entrar no portal',
    falas: [
      'Este portal leva ao GitHub do Deivid.',
      'Lá ficam os códigos dos projetos.'
    ],
    links: [{ rotulo: 'Abrir GitHub', url: CONFIG.github }]
  },
  {
    id: 'bau', nome: 'Baú de contato', sprite: 'bau', escala: 0.7, col: 36, linha: 52.6,
    acao: 'Abrir o baú',
    falas: [
      'Você chegou ao fim da estrada e encontrou o Baú de contato!',
      'Quer conversar ou propor um projeto? Use os botões abaixo.'
    ],
    // Os botões do baú vêm de CONFIG.contatos (só os que têm url preenchida).
    links: CONFIG.contatos.filter(c => c.url)
  },
  {
    id: 'cristal', nome: 'Cristal secreto', sprite: 'cristal', escala: 0.7, col: 69.2, linha: 24.4,
    acao: 'Tocar no cristal',
    falas: [
      'Você achou o Cristal Secreto!',
      'Poucos exploram o mapa até este canto. Obrigado pela curiosidade!'
    ]
  }
];

/* Objetos de enfeite (sem conversa), na forma [sprite, escala, col, linha].
   Todos bloqueiam a passagem de leve. */
const ENFEITES = [
  // Praça central
  ['fonte', 0.9, 36, 26.9],
  ['banco', 0.7, 33.3, 24.4], ['banco', 0.7, 38.7, 24.4],
  ['poste', 0.8, 31.6, 22.9], ['poste', 0.8, 40.4, 22.9],
  ['poste', 0.8, 31.6, 29.7], ['poste', 0.8, 40.4, 29.7],
  // Ao longo da estrada principal
  ['poste', 0.8, 34.3, 12.0], ['poste', 0.8, 37.7, 12.0],
  ['poste', 0.8, 34.3, 19.0], ['poste', 0.8, 37.7, 19.0],
  ['poste', 0.8, 34.3, 32.0], ['poste', 0.8, 37.7, 32.0],
  ['poste', 0.8, 34.3, 45.0], ['poste', 0.8, 37.7, 45.0],
  // Perto da ponte
  ['banco', 0.7, 31.5, 36.6], ['banco', 0.7, 40.5, 36.6],
  // Cristais que enfeitam o portal
  ['cristal', 0.6, 33.2, 9.8], ['cristal', 0.6, 38.8, 9.8],
  // Poço e caixotes
  ['poco', 0.75, 29.0, 45.4],
  ['caixa', 0.55, 52.4, 48.6], ['caixa', 0.55, 53.4, 48.7], ['barril', 0.55, 54.4, 48.4],
  ['barril', 0.55, 17.2, 48.6], ['caixa', 0.55, 18.2, 48.7],
  // Cercas
  ['cercaAlta', 0.55, 40.5, 50.2], ['cercaAlta', 0.55, 41.5, 50.2], ['cercaAlta', 0.55, 42.5, 50.2],
  ['cercaAlta', 0.55, 43.5, 50.2], ['cercaAlta', 0.55, 44.5, 50.2], ['cercaAlta', 0.55, 45.5, 50.2],
  ['cercaBaixa', 0.55, 52.0, 50.2], ['cercaBaixa', 0.55, 53.0, 50.2], ['cercaBaixa', 0.55, 54.0, 50.2],
  ['cercaBaixa', 0.55, 55.0, 50.2], ['cercaBaixa', 0.55, 56.0, 50.2]
];


/* ==========================================================================
   3. RECORTES DOS SPRITES
   --------------------------------------------------------------------------
   As três imagens são "folhas de sprites": várias figuras na mesma imagem.
   Cada recorte é [x, y, largura, altura], em pixels da imagem original.
   ========================================================================== */
const ARQUIVOS = {
  construcoes: 'construcoes.png',   // prédios e objetos
  personagem:  'deivao.png',        // o personagem
  mapa:        'mapa.png'           // chão, árvores, flores...
};

const SPR = {

  /* ---- Prédios (construcoes.png) ---- */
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

  /* ---- Objetos (construcoes.png, linha de baixo) ---- */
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

  /* ---- Natureza (mapa.png, lado direito) ---- */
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

/* ---- Tiles do chão (mapa.png, grade 6 x 6 à esquerda) ----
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

/* ---- Personagem (deivao.png) ----
   A imagem tem 4 linhas (direções) x 4 colunas (quadros de animação).
   Linhas: 0 = de frente, 1 = de costas, 2 = olhando para a esquerda, 3 = direita. */
const PERS = {
  largura: 140,                         // largura do recorte de cada quadro
  altura: 192,                          // altura do recorte
  linhasY: [17, 234, 450, 666],         // onde começa cada linha
  centrosX: [144, 432, 720, 1008],      // centro de cada coluna
  escala: 0.30,                         // tamanho no jogo (0.30 => ~58 px de altura)
  direcoes: { baixo: 0, cima: 1, esquerda: 2, direita: 3 }
};


/* ==========================================================================
   4. ESTADO GLOBAL
   ========================================================================== */
const tela = document.getElementById('jogo');
const ctx = tela.getContext('2d');

const imgs = {};                 // imagens carregadas: imgs.construcoes, imgs.personagem, imgs.mapa

// 'carregando' | 'menu' | 'jogando' | 'dialogo'
let estado = 'carregando';

// Mundo (preenchido em construirMundo)
const MUNDO_L = CONFIG.colunas * T;
const MUNDO_A = CONFIG.linhas * T;
let chao = [];                   // matriz [linha][coluna] com o nome do tile
let solidoTile = [];             // matriz [linha][coluna] com true se bloqueia
let reservado = [];              // matriz usada para não plantar árvores em cima de caminhos
let estaticos = [];              // objetos fixos (prédios, árvores, props), ordenados por profundidade
let decalques = [];              // flores e capim (ficam no chão, sem colisão)
let colisores = [];              // retângulos que bloqueiam o jogador
let npcs = [];                   // pessoas nas portas
let interativos = [];            // tudo com que dá para conversar
let colunasRio = {};             // por coluna: quais linhas são água (usado na ponte)
let mapaMini = null;             // imagem pronta do minimapa

// Jogador (x, y = posição dos PÉS, em pixels do mundo)
const jogador = {
  x: 36 * T, y: 28.4 * T,
  dir: 'baixo', andando: false, correndo: false, tempoAnim: 0
};

// Câmera (canto superior esquerdo da área visível, em pixels do mundo)
const camera = { x: 0, y: 0 };

// Área visível (em unidades do mundo) e zoom (calculados em ajustarTela)
let telaL = 0, telaA = 0, zoom = 1, vigneta = null;

let tempo = 0;                   // tempo total em segundos (para animações)
let alvo = null;                 // interativo mais próximo do jogador
let conversa = null;             // conversa em andamento
let visitados = new Set();       // ids dos locais já visitados
let avisoTopoTimer = null;

// Atalhos para elementos da página
const el = {
  hud:          document.getElementById('hud'),
  contador:     document.getElementById('contador'),
  minimapa:     document.getElementById('minimapa'),
  aviso:        document.getElementById('aviso-interacao'),
  avisoTexto:   document.getElementById('aviso-texto'),
  avisoTopo:    document.getElementById('aviso-topo'),
  dialogo:      document.getElementById('dialogo'),
  retrato:      document.getElementById('retrato'),
  nome:         document.getElementById('dialogo-nome'),
  local:        document.getElementById('dialogo-local'),
  log:          document.getElementById('dialogo-log'),
  links:        document.getElementById('dialogo-links'),
  dica:         document.getElementById('dialogo-dica'),
  proximo:      document.getElementById('dialogo-proximo'),
  fechar:       document.getElementById('dialogo-fechar'),
  toque:        document.getElementById('controles-toque'),
  botaoAcao:    document.getElementById('botao-acao'),
  telaInicial:  document.getElementById('tela-inicial'),
  botaoIniciar: document.getElementById('botao-iniciar'),
  erro:         document.getElementById('mensagem-erro')
};


/* ==========================================================================
   5. CARREGAMENTO DE IMAGENS
   ========================================================================== */

/** Carrega uma imagem e devolve uma Promise (promessa) que termina quando ela estiver pronta. */
function carregarImagem(chave, arquivo) {
  return new Promise((resolver, rejeitar) => {
    const img = new Image();
    img.onload = () => { imgs[chave] = img; resolver(); };
    img.onerror = () => rejeitar(new Error(arquivo));
    img.src = arquivo;
  });
}

function carregarTudo() {
  return Promise.all(Object.entries(ARQUIVOS).map(([chave, arquivo]) => carregarImagem(chave, arquivo)));
}


/* ==========================================================================
   6. GERAÇÃO DO MUNDO
   --------------------------------------------------------------------------
   O mapa é montado pelo código (não é um arquivo de mapa):
     1. terreno: grama, rio, lagos, estradas, praça, ponte
     2. prédios e NPCs
     3. objetos especiais e enfeites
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

  estaticos = []; decalques = []; colisores = []; npcs = []; interativos = [];

  /* ---------- 6.1 TERRENO ---------- */

  // Base: grama, com manchas de grama mais densa para dar variação.
  chao = Array.from({ length: A }, (_, l) =>
    Array.from({ length: L }, (_, c) => (hash2(c >> 2, l >> 2) < 0.3 ? 'gramaDensa' : 'grama')));
  solidoTile = Array.from({ length: A }, () => Array(L).fill(false));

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
  lagoa(63, 5.2, 6, 2.6);     // lago no canto nordeste
  lagoa(9, 52.6, 4.5, 2.2);   // laguinho no canto sudoeste

  // Rio que cruza o mapa inteiro (com curvinhas).
  colunasRio = {};
  for (let c = 0; c < L; c++) {
    const centro = Math.round(39.5 + 0.9 * Math.sin(c / 8) + 0.6 * Math.sin(c / 3.3));
    chao[centro - 2][c] = 'areia';            // margem norte
    chao[centro + 2][c] = 'areia';            // margem sul
    colunasRio[c] = [centro - 1, centro, centro + 1];
    for (let k = 0; k < 3; k++) {
      const l = centro - 1 + k;
      chao[l][c] = (k === 2) ? 'aguaBordaSul' : 'agua';
      solidoTile[l][c] = true;
    }
  }

  // Estradas de areia (limites em tiles).
  pintar(35, 9, 36, 53, 'areia');    // avenida principal (norte-sul)
  pintar(6, 14, 66, 15, 'areia');    // rua dos projetos de cima
  pintar(4, 25, 68, 26, 'areia');    // rua do meio (passa pela praça)
  pintar(6, 34, 66, 35, 'areia');    // rua antes do rio
  pintar(6, 47, 64, 48, 'areia');    // rua depois do rio

  // Ponte: troca a água por tábuas nas colunas da avenida.
  for (const c of [35, 36]) {
    for (const l of colunasRio[c]) { chao[l][c] = 'ponte'; solidoTile[l][c] = false; }
  }

  // Praça de paralelepípedos no centro.
  pintar(31, 22, 40, 29, 'pedra');

  // Reserva (sem árvores) tudo que não é grama, mais 1 tile de folga.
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

  /* ---------- 6.2 PRÉDIOS E NPCs ---------- */
  for (const loc of LOCAIS) {
    const rec = SPR.predios[loc.predio];
    const cx = loc.col * T, pesY = loc.linha * T;
    const predio = criarObjeto('construcoes', rec, 1.0, cx, pesY, {
      // A parte de baixo do prédio bloqueia; a parte de cima o jogador pode "passar atrás".
      colisao: { l: 0.84, aFrac: 0.30, r: 6 }
    });
    estaticos.push(predio);
    reservarPx(predio.dx, predio.dy, predio.dx + predio.dw, pesY + T, 1);

    // NPC fica ao lado da porta, em cima da rua.
    const nx = cx + predio.dw * 0.32, ny = pesY + 30;
    const npc = {
      x: nx, y: ny, sortY: ny, local: loc, visitado: false,
      canvas: criarSpriteNpc(loc.npc.cor)
    };
    colisores.push({ x: nx - 9, y: ny - 10, w: 18, h: 10 });
    npcs.push(npc);

    interativos.push({
      tipo: 'local', id: loc.id, x: nx, y: ny,
      acao: 'Conversar com ' + loc.npc.nome,
      quem: loc.npc.nome, local: loc.nome, falas: loc.falas, links: loc.links || [],
      retrato: { img: npc.canvas, rect: [14, 0, 112, 112] },
      predio, npc, rotulo: loc.rotulo, cor: loc.cor
    });
    loc._predio = predio;   // guarda para o minimapa e os rótulos
  }

  /* ---------- 6.3 OBJETOS ESPECIAIS E ENFEITES ---------- */
  // Escolhe o tamanho da colisão de um objeto pequeno (só a base).
  const colisaoProp = { l: 0.7, aFrac: 0.3, r: 2 };

  for (const esp of ESPECIAIS) {
    const rec = SPR.objetos[esp.sprite];
    const cx = esp.col * T, pesY = esp.linha * T;
    const obj = criarObjeto('construcoes', rec, esp.escala, cx, pesY, { colisao: colisaoProp });
    estaticos.push(obj);
    reservarPx(obj.dx, obj.dy, obj.dx + obj.dw, pesY, esp.sprite === 'cristal' ? 2 : 1);
    interativos.push({
      tipo: 'especial', id: esp.id, x: cx, y: pesY + 6,
      acao: esp.acao, quem: esp.nome, local: 'Cidade do portfólio',
      falas: esp.falas, links: esp.links || [],
      retrato: { img: imgs.construcoes, rect: rec }
    });
  }

  for (const [sprite, escala, col, linha] of ENFEITES) {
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
    const prob = distBorda <= 1 ? 0.95 : distBorda <= 3 ? 0.55 : distBorda <= 7 ? 0.16 : 0.05;

    if (rng() < prob) {
      const x = (tx + 0.5) * T + (rng() - 0.5) * T * 0.6;
      let y = (ty + 0.95) * T;
      if (ty < 3) y = (3.2 + rng() * 0.6) * T;   // árvores do topo precisam caber na tela
      const minDist = distBorda <= 3 ? 78 : 122;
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

/** Cria a versão "colorida" do personagem usada nos NPCs.
 *  Usa apenas desenho no canvas (sem ler pixels), então funciona até abrindo o
 *  index.html direto do computador (file://). */
function criarSpriteNpc(cor) {
  const c = document.createElement('canvas');
  c.width = PERS.largura; c.height = PERS.altura;
  const x = c.getContext('2d');
  x.drawImage(imgs.personagem, PERS.centrosX[0] - PERS.largura / 2, PERS.linhasY[0],
              PERS.largura, PERS.altura, 0, 0, PERS.largura, PERS.altura);
  // "source-atop" pinta só onde já existe desenho: tinge a camiseta e os braços.
  x.globalCompositeOperation = 'source-atop';
  x.globalAlpha = 0.6;
  x.fillStyle = cor;
  x.fillRect(0, 84, PERS.largura, 62);
  return c;
}


/* ==========================================================================
   7. ENTRADA (teclado e toque)
   ========================================================================== */
const teclas = new Set();                                   // teclas seguradas agora
const toque = { cima: false, baixo: false, esquerda: false, direita: false };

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
  if (estado === 'dialogo') {
    if (codigo === 'Escape') fecharDialogo();
    else if (['ArrowDown', 'Enter', 'Space', 'KeyE'].includes(codigo)) avancarDialogo();
    return;
  }
  if (estado === 'jogando' && ['Enter', 'Space', 'KeyE'].includes(codigo)) interagir();
}

/** Lê o que o jogador está pedindo: devolve um vetor (x, y) com valores -1, 0 ou 1. */
function lerDirecao() {
  let x = 0, y = 0;
  if (teclas.has('ArrowLeft')  || teclas.has('KeyA') || toque.esquerda) x -= 1;
  if (teclas.has('ArrowRight') || teclas.has('KeyD') || toque.direita)  x += 1;
  if (teclas.has('ArrowUp')    || teclas.has('KeyW') || toque.cima)     y -= 1;
  if (teclas.has('ArrowDown')  || teclas.has('KeyS') || toque.baixo)    y += 1;
  return { x, y };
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

  // Objetos (prédios, árvores, NPCs, props)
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

  atualizarDigitacao(dt);
  atualizarCamera(dt);
}

function atualizarJogador(dt) {
  const d = lerDirecao();
  jogador.andando = (d.x !== 0 || d.y !== 0);

  if (jogador.andando) {
    jogador.correndo = teclas.has('ShiftLeft') || teclas.has('ShiftRight');
    const vel = jogador.correndo ? CONFIG.velocidadeCorrer : CONFIG.velocidadeAndar;
    const norma = Math.hypot(d.x, d.y);            // na diagonal não pode ser mais rápido
    mover((d.x / norma) * vel * dt, (d.y / norma) * vel * dt);

    // Escolhe para onde o personagem olha.
    if (d.x !== 0 && d.y === 0) jogador.dir = d.x < 0 ? 'esquerda' : 'direita';
    else if (d.y !== 0 && d.x === 0) jogador.dir = d.y < 0 ? 'cima' : 'baixo';
    else if (jogador.dir === 'cima' || jogador.dir === 'baixo') jogador.dir = d.x < 0 ? 'esquerda' : 'direita';

    jogador.tempoAnim += dt * (jogador.correndo ? 1.5 : 1);
  } else {
    jogador.tempoAnim = 0;
  }
}

/** Descobre qual pessoa/objeto está ao alcance e mostra o aviso "E → ...". */
function atualizarAlvo() {
  let melhor = null, melhorDist = CONFIG.alcanceInteracao;
  for (const it of interativos) {
    // Multiplica a diferença vertical por 1.3 para o alcance ficar mais "redondo" na visão de cima.
    const dist = Math.hypot(it.x - jogador.x, (it.y - jogador.y) * 1.3);
    if (dist < melhorDist) { melhor = it; melhorDist = dist; }
  }
  if (melhor !== alvo) {
    alvo = melhor;
    el.aviso.hidden = !alvo;
    if (alvo) el.avisoTexto.textContent = alvo.acao;
  }
}

/** Câmera segue o jogador suavemente e nunca sai do mapa. */
function atualizarCamera(dt) {
  const visL = telaL, visA = telaA;
  const alvoX = Math.max(0, Math.min(MUNDO_L - visL, jogador.x - visL / 2));
  // Durante a conversa, a caixa de diálogo ocupa a parte de baixo da tela:
  // a câmera "empurra" o jogador para cima para ele continuar visível.
  const deslocamento = (estado === 'dialogo') ? visA * 0.26 : 0;
  const alvoY = Math.max(0, Math.min(MUNDO_A - visA, jogador.y - 30 - visA / 2 + deslocamento));
  const k = Math.min(1, dt * 8);
  camera.x += (alvoX - camera.x) * k;
  camera.y += (alvoY - camera.y) * k;
}

function interagir() {
  if (alvo) abrirDialogo(alvo);
}


/* ==========================================================================
   10. DESENHO (renderização no canvas)
   ========================================================================== */

/** Ajusta o tamanho do canvas e o zoom sempre que a janela muda. */
function ajustarTela() {
  const dpr = window.devicePixelRatio || 1;
  tela.width = Math.round(window.innerWidth * dpr);
  tela.height = Math.round(window.innerHeight * dpr);

  // Zoom: mostra aproximadamente 10 tiles de altura. Valores em meios (1, 1.5, 2, ...),
  // assim cada tile tem sempre um número "redondo" de pixels (sem frestas no chão).
  const alvoZoom = Math.min(window.innerHeight / 470, window.innerWidth / 640);
  const zoomCss = Math.max(1, Math.min(3, Math.round(alvoZoom * 2) / 2));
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

  // A partir daqui, tudo é desenhado em coordenadas do MUNDO.
  // Arredondamos o deslocamento para pixels inteiros: evita frestas entre tiles.
  ctx.setTransform(Z, 0, 0, Z, Math.round(-camera.x * Z), Math.round(-camera.y * Z));

  const vx0 = camera.x, vy0 = camera.y, vx1 = camera.x + telaL, vy1 = camera.y + telaA;

  desenharChao(vx0, vy0, vx1, vy1);

  // Flores e capim (no chão, atrás de tudo).
  for (const o of decalques) if (visivel(o, vx0, vy0, vx1, vy1)) desenharObjeto(o);

  // Lista de tudo que fica "em pé" no mapa, ordenada por profundidade.
  const lista = [];
  for (const o of estaticos) if (visivel(o, vx0, vy0, vx1, vy1)) lista.push(o);
  for (const n of npcs) lista.push({ sortY: n.sortY, desenhar: () => desenharNpc(n) });
  lista.push({ sortY: jogador.y, desenhar: desenharJogador });
  lista.sort((a, b) => a.sortY - b.sortY);
  for (const item of lista) item.desenhar ? item.desenhar() : desenharObjeto(item);

  // Camada de cima: nomes dos prédios e balões "!".
  desenharRotulos();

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

/** Posição do recorte do personagem para a direção e o quadro atuais. */
function desenharJogador() {
  const linha = PERS.direcoes[jogador.dir];
  // Ciclo de animação 0,1,2,3 (os quadros 1 e 3 são os passos).
  const quadro = jogador.andando ? Math.floor(jogador.tempoAnim / 0.14) % 4 : 0;
  const sx = PERS.centrosX[quadro] - PERS.largura / 2;
  const sy = PERS.linhasY[linha];
  const w = PERS.largura * PERS.escala, h = PERS.altura * PERS.escala;

  desenharSombra(jogador.x, jogador.y);
  ctx.drawImage(imgs.personagem, sx, sy, PERS.largura, PERS.altura,
                jogador.x - w / 2, jogador.y - h + 2, w, h);
}

function desenharNpc(n) {
  const w = PERS.largura * PERS.escala, h = PERS.altura * PERS.escala;
  const balanco = Math.round(Math.sin(tempo * 3 + n.x) * 1);       // respirando
  desenharSombra(n.x, n.y);
  ctx.drawImage(n.canvas, 0, 0, PERS.largura, PERS.altura,
                n.x - w / 2, n.y - h + 2 + balanco, w, h);
}

function desenharSombra(x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Nomes sobre os prédios (aparecem quando o jogador se aproxima) e balões "!" nos NPCs. */
function desenharRotulos() {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const it of interativos) {
    if (it.tipo !== 'local') continue;
    const p = it.predio;

    // Nome do prédio: some com a distância.
    const dist = Math.hypot(p.dx + p.dw / 2 - jogador.x, p.dy + p.dh / 2 - jogador.y);
    const opac = Math.max(0, Math.min(1, (460 - dist) / 160));
    if (opac > 0) {
      ctx.font = '8px "Press Start 2P", "Courier New", monospace';
      const larg = ctx.measureText(it.rotulo).width + 14;
      const x = p.dx + p.dw / 2, y = p.dy - 8;
      ctx.globalAlpha = opac;
      ctx.fillStyle = 'rgba(21,26,48,0.9)';
      ctx.fillRect(Math.round(x - larg / 2), Math.round(y - 9), Math.round(larg), 18);
      ctx.strokeStyle = '#f4e9c8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.round(x - larg / 2), Math.round(y - 9), Math.round(larg), 18);
      ctx.fillStyle = '#f4e9c8';
      ctx.fillText(it.rotulo, x, y + 1);
      ctx.globalAlpha = 1;
    }

    // Balão "!" sobre quem ainda não foi visitado.
    if (!visitados.has(it.id)) {
      const n = it.npc;
      const h = PERS.altura * PERS.escala;
      const y = n.y - h - 10 + Math.sin(tempo * 4 + n.x) * 3;
      ctx.font = 'bold 12px "Press Start 2P", "Courier New", monospace';
      ctx.fillStyle = '#f2b632';
      ctx.fillRect(n.x - 8, y - 9, 16, 18);
      ctx.fillStyle = '#151a30';
      ctx.fillText('!', n.x, y + 1);
    }
  }
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}


/* ==========================================================================
   11. MINIMAPA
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
  // Prédios como retângulos coloridos.
  for (const loc of LOCAIS) {
    const p = loc._predio;
    x.fillStyle = loc.cor;
    x.fillRect(Math.round(p.dx / T * 2), Math.round((p.dy + p.dh * 0.35) / T * 2),
               Math.round(p.dw / T * 2), Math.round(p.dh * 0.65 / T * 2));
  }
  return c;
}

function desenharMinimapa() {
  if (estado === 'menu' || estado === 'carregando') return;
  const m = el.minimapa.getContext('2d');
  m.drawImage(mapaMini, 0, 0);

  // Marcadores dos locais: dourado = falta visitar, verde = visitado.
  for (const it of interativos) {
    if (it.tipo !== 'local') continue;
    const px = Math.round(it.x / T * 2), py = Math.round(it.y / T * 2);
    m.fillStyle = '#151a30';
    m.fillRect(px - 3, py - 3, 6, 6);
    m.fillStyle = visitados.has(it.id) ? '#5fd35f' : '#f2b632';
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
   12. DIÁLOGO
   --------------------------------------------------------------------------
   Funcionamento: ao abrir, a primeira fala aparece. Cada vez que o jogador
   aperta a SETA PARA BAIXO (ou Enter/Espaço/E, ou clica em "Próximo"), a
   próxima fala é ACRESCENTADA embaixo das anteriores, como uma conversa.
   Se a fala ainda estiver sendo "digitada", o primeiro aperto a completa.
   ========================================================================== */

function abrirDialogo(it) {
  estado = 'dialogo';
  conversa = { it, falas: it.falas, indice: -1, digitando: null };

  el.nome.textContent = it.quem;
  el.local.textContent = it.local;
  desenharRetrato(it.retrato);

  el.log.innerHTML = '';
  el.links.innerHTML = '';
  el.dialogo.hidden = false;
  el.aviso.hidden = true;

  if (it.tipo === 'local') marcarVisitado(it.id);
  avancarDialogo();
}

function fecharDialogo() {
  if (estado !== 'dialogo') return;
  estado = 'jogando';
  conversa = null;
  el.dialogo.hidden = true;
  alvo = null;                 // força o aviso a ser recalculado
  atualizarAlvo();
}

/** Mostra a próxima fala (ou fecha, se já acabou). */
function avancarDialogo() {
  if (!conversa) return;

  // Fala ainda sendo digitada: completa na hora.
  if (conversa.digitando) { finalizarDigitacao(); return; }

  // Já mostrou tudo: fecha.
  if (conversa.indice >= conversa.falas.length - 1) { fecharDialogo(); return; }

  conversa.indice++;
  adicionarFala(conversa.falas[conversa.indice]);
  atualizarRodape();
}

function adicionarFala(fala) {
  const texto = typeof fala === 'string' ? fala : fala.t;
  const tags = (typeof fala === 'string' ? null : fala.tags) || [];

  // As falas anteriores ficam levemente apagadas, para destacar a nova.
  el.log.querySelectorAll('.fala').forEach(f => f.classList.add('antiga'));

  const div = document.createElement('div');
  div.className = 'fala';
  const marca = document.createElement('span');
  marca.className = 'marca';
  marca.textContent = '▸';
  const conteudo = document.createElement('div');
  conteudo.className = 'conteudo';
  const span = document.createElement('span');
  conteudo.appendChild(span);
  div.append(marca, conteudo);
  el.log.appendChild(div);

  conversa.digitando = { span, conteudo, texto, tags, pos: 0, acum: 0 };
  rolarLog();
}

/** Efeito de máquina de escrever (chamado a cada quadro). */
function atualizarDigitacao(dt) {
  if (!conversa || !conversa.digitando) return;
  const d = conversa.digitando;
  d.acum += dt * 70;                              // 70 letras por segundo
  const n = Math.floor(d.acum);
  if (n < 1) return;
  d.acum -= n;
  d.pos = Math.min(d.texto.length, d.pos + n);
  d.span.textContent = d.texto.slice(0, d.pos);
  if (d.pos >= d.texto.length) finalizarDigitacao();
}

function finalizarDigitacao() {
  const d = conversa.digitando;
  d.span.textContent = d.texto;
  if (d.tags.length) {
    const caixa = document.createElement('div');
    caixa.className = 'tags';
    for (const t of d.tags) {
      const chip = document.createElement('span');
      chip.className = 'tag';
      chip.textContent = t;
      caixa.appendChild(chip);
    }
    d.conteudo.appendChild(caixa);
  }
  conversa.digitando = null;
  atualizarRodape();
  rolarLog();
}

/** Atualiza botões e dica do rodapé conforme o ponto da conversa. */
function atualizarRodape() {
  if (!conversa) return;
  const ultima = conversa.indice >= conversa.falas.length - 1;
  const terminou = ultima && !conversa.digitando;

  el.proximo.textContent = ultima ? 'Fechar ✕' : 'Próximo ▼';
  el.dica.textContent = ultima ? 'Esc para sair' : '▼ Seta para baixo';

  // Os botões de link aparecem quando a última fala termina.
  el.links.innerHTML = '';
  if (terminou && conversa.it.links) {
    for (const l of conversa.it.links) {
      const a = document.createElement('a');
      a.className = 'botao';
      a.href = l.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = l.rotulo + ' ↗';
      el.links.appendChild(a);
    }
  }
}

function rolarLog() { el.log.scrollTop = el.log.scrollHeight; }

/** Desenha o rostinho (ou objeto) no quadro de retrato da conversa. */
function desenharRetrato(r) {
  const c = el.retrato.getContext('2d');
  c.clearRect(0, 0, 64, 64);
  c.imageSmoothingEnabled = true;
  const [sx, sy, sw, sh] = r.rect;
  const e = Math.min(58 / sw, 58 / sh);
  const dw = sw * e, dh = sh * e;
  c.drawImage(r.img, sx, sy, sw, sh, (64 - dw) / 2, (64 - dh) / 2, dw, dh);
}

/** Guarda o progresso e avisa quando o jogador visitou tudo. */
function marcarVisitado(id) {
  if (visitados.has(id)) return;
  visitados.add(id);
  try { localStorage.setItem(CONFIG.chaveArmazenamento, JSON.stringify([...visitados])); } catch (e) { /* sem armazenamento: tudo bem */ }
  atualizarContador();
  if (visitados.size === LOCAIS.length) {
    mostrarAviso('Você visitou todos os locais! Obrigado por conhecer meu portfólio.', 6000);
  }
}

function atualizarContador() {
  el.contador.textContent = visitados.size + '/' + LOCAIS.length;
}

function mostrarAviso(texto, ms) {
  el.avisoTopo.textContent = texto;
  el.avisoTopo.hidden = false;
  clearTimeout(avisoTopoTimer);
  avisoTopoTimer = setTimeout(() => { el.avisoTopo.hidden = true; }, ms);
}


/* ==========================================================================
   13. INTERFACE E INÍCIO DO JOGO
   ========================================================================== */

function configurarInterface() {
  // Botões da caixa de diálogo.
  el.proximo.addEventListener('click', e => { avancarDialogo(); e.currentTarget.blur(); });
  el.fechar.addEventListener('click', e => { fecharDialogo(); e.currentTarget.blur(); });
  el.log.addEventListener('click', avancarDialogo);          // tocar na conversa também avança

  // Botão "Começar".
  el.botaoIniciar.addEventListener('click', e => { iniciarJogo(); e.currentTarget.blur(); });

  // Controles de toque: direcional e botão A.
  document.querySelectorAll('#direcional button').forEach(btn => {
    const dir = btn.dataset.dir;
    const ligar = e => { e.preventDefault(); toque[dir] = true; };
    const desligar = () => { toque[dir] = false; };
    btn.addEventListener('pointerdown', ligar);
    btn.addEventListener('pointerup', desligar);
    btn.addEventListener('pointerleave', desligar);
    btn.addEventListener('pointercancel', desligar);
  });
  el.botaoAcao.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (estado === 'dialogo') avancarDialogo();
    else if (estado === 'jogando') interagir();
  });

  window.addEventListener('resize', ajustarTela);
}

function iniciarJogo() {
  if (estado !== 'menu') return;
  estado = 'jogando';
  el.telaInicial.hidden = true;
  el.hud.hidden = false;

  // Mostra os controles de toque só em aparelhos com tela de toque.
  const ehToque = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  el.toque.hidden = !ehToque;
}

function carregarProgresso() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CONFIG.chaveArmazenamento) || '[]');
    const idsValidos = new Set(LOCAIS.map(l => l.id));
    visitados = new Set(salvo.filter(id => idsValidos.has(id)));
  } catch (e) {
    visitados = new Set();
  }
  atualizarContador();
}

/** Junta todas as peças: carrega imagens, monta o mundo e liga o loop. */
function iniciar() {
  ajustarTela();
  configurarInterface();

  carregarTudo()
    .then(() => {
      carregarProgresso();
      construirMundo();

      // Câmera já começa no jogador (sem "voar" até ele).
      const visL = telaL, visA = telaA;
      camera.x = Math.max(0, Math.min(MUNDO_L - visL, jogador.x - visL / 2));
      camera.y = Math.max(0, Math.min(MUNDO_A - visA, jogador.y - 30 - visA / 2));

      estado = 'menu';
      el.botaoIniciar.disabled = false;
      el.botaoIniciar.textContent = 'Começar a explorar';
      el.botaoIniciar.focus();
    })
    .catch(erro => {
      el.erro.hidden = false;
      el.erro.textContent = 'Não consegui carregar a imagem "' + erro.message + '". ' +
        'Confira se construcoes.png, deivao.png e mapa.png estão na mesma pasta do index.html.';
      el.botaoIniciar.textContent = 'Erro ao carregar';
    });

  requestAnimationFrame(quadro);
}


/* ==========================================================================
   14. LOOP PRINCIPAL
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
