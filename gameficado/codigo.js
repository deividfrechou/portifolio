// codigo.js
//
// O motor do jogo. O Deivão anda por um mapa visto de cima, cada construção é
// guardada por um vírus e, depois de derrotá-lo com a espada, a construção
// mostra uma informação do portfólio e dá pontos.
//
// Este arquivo depende de dois outros que precisam ser carregados antes dele
// (veja o game.html):
//   - som.js    -> músicas e efeitos
//   - dados.js  -> configurações e textos (CONFIG, IMAGENS, LOCAIS, ESPECIAIS, ENFEITES)
//
// Como o arquivo está organizado, de cima para baixo:
//   1. recortes dos sprites       (onde está cada desenho dentro das imagens)
//   2. variáveis do jogo
//   3. carregar as imagens
//   4. montar o mundo             (chão, rio, trilhas, prédios, vírus, árvores)
//   5. controles                  (teclado, mouse e toque)
//   6. colisão
//   7. atualização a cada quadro  (movimento, golpes, vírus)
//   8. desenho na tela
//   9. minimapa
//  10. painel de informação
//  11. pontos, vitória e reinício
//  12. botões e toque na interface
//  13. início do jogo e loop principal

'use strict';

// Tamanho do quadradinho do chão (vem do dados.js). Usamos muito, por isso o atalho.
const T = CONFIG.tamanhoTile;


// ---------------------------------------------------------------------------
// 1. Recortes dos sprites
// ---------------------------------------------------------------------------
// As imagens são "folhas de sprites": vários desenhos na mesma imagem.
// Cada recorte é [x, y, largura, altura], em pixels da imagem original.

const SPR = {

  // construcoes_1.png, linhas de cima: os prédios
  predios: {
    casa:       [  16, 116, 202, 185],   // casa de telhado vermelho
    faculdade:  [ 232,  52, 207, 250],   // prédio com torre de relógio
    biblioteca: [ 457,  84, 206, 218],   // prédio clássico, com colunas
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

  // construcoes_1.png, linha de baixo: objetos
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

  // mapa_1.png, lado direito: árvores, flores, pedras...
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

// mapa_1.png, lado esquerdo: uma grade de 6 x 6 tiles (quadradinhos do chão).
// GRADE_X e GRADE_Y dizem onde começa cada coluna e cada linha da grade.
// Cortamos 2 pixels de folga em cada borda para não "vazar" o tile vizinho.
const GRADE_X = [3, 118, 230, 343, 455, 568];
const GRADE_Y = [43, 156, 270, 385, 499, 612];
const LADO_TILE = 94;

// Cada tile é [coluna, linha] dentro da grade.
const TILES = {
  grama:        [0, 0],
  gramaDensa:   [1, 0],
  pedra:        [4, 0],   // paralelepípedo da praça
  agua:         [5, 0],
  aguaBordaSul: [5, 1],   // água com um pouquinho de areia embaixo
  ponte:        [5, 2],
  areia:        [4, 3]    // os caminhos de terra
};

// deivao_21ccb0.png: 4 linhas x 8 colunas de quadros, cada um com 168 x 189 pixels.
// Cada quadro é indicado por [linha, coluna]. O personagem "pisa" no ponto
// (ancoraX, ancoraY) de cada quadro, e é por ali que a gente posiciona ele no mapa.
const PERS = {
  celulaL: 168, celulaA: 189,
  ancoraX: 84,  ancoraY: 181,
  escala: 0.36,                         // com isso o personagem fica com uns 60 px de altura

  // quadro de quando ele está parado
  parado: { baixo: [0, 0], cima: [0, 5], esquerda: [1, 0], direita: [1, 6] },

  // quadros da caminhada. De frente a gente alterna entre os dois quadros em
  // que a espada aparece (um com ela de cada lado).
  andar: {
    baixo:    [[0, 0], [0, 3]],
    cima:     [[0, 5], [0, 6], [0, 7], [0, 6]],
    esquerda: [[1, 0], [1, 1], [1, 4], [1, 5]],
    direita:  [[1, 6], [1, 3], [1, 6], [1, 7]]
  },
  tempoQuadro: { baixo: 0.2, cima: 0.16, esquerda: 0.15, direita: 0.15 },   // segundos por quadro

  // quadros da corrida (última linha da folha). Um quadro com um terceiro valor
  // "true" é desenhado espelhado: só existe um quadro de costas correndo, então
  // espelhamos ele para parecer que as pernas se alternam.
  correr: {
    baixo:    [[3, 0], [3, 0, true]],
    cima:     [[3, 5], [3, 5, true]],
    esquerda: [[3, 1], [3, 2], [3, 1], [3, 2]],
    direita:  [[3, 4], [3, 6], [3, 7], [3, 6]]
  },
  tempoQuadroCorrer: 0.09,

  // golpe de espada: 4 quadros para cada direção. O segundo é o da "pancada".
  // Para cima não existe golpe de costas na folha, então repetimos o quadro de
  // costas e desenhamos o corte da espada por código (veja desenharCorteCima).
  ataque: {
    baixo:    [[2, 0], [2, 1], [2, 2], [2, 3]],
    cima:     [[0, 4], [0, 4], [0, 4], [0, 5]],
    direita:  [[2, 6], [2, 2], [2, 3], [1, 7]],
    esquerda: [[2, 4], [2, 5], [1, 1], [1, 0]]
  },
  tempoQuadroAtaque: 0.075,             // 4 quadros = 0,3 segundo por golpe
  quadroDaPancada: 1                    // em qual quadro a espada realmente acerta
};

// virus_1.png: quadros de 168 x 189, também indicados por [linha, coluna].
//   quadros -> os dois quadros da animação normal
//   dano    -> o quadro que aparece logo depois de levar um golpe
//   voa     -> true = flutua um pouco acima do chão
//   cor     -> cor das faíscas quando ele apanha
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

// os 3 quadros da explosão quando o vírus morre, e quanto tempo ela dura
const EXPLOSAO = [[3, 3], [3, 5], [3, 7]];
const DURACAO_MORTE = 0.55;


// ---------------------------------------------------------------------------
// 2. Variáveis do jogo
// ---------------------------------------------------------------------------
const tela = document.getElementById('jogo');
const ctx = tela.getContext('2d');

const imgs = {};          // as imagens já carregadas (imgs.mapa, imgs.virus...)

// O que o jogo está fazendo agora:
//   'carregando' -> baixando as imagens
//   'menu'       -> tela inicial do jogo
//   'jogando'    -> jogando normalmente
//   'info'       -> painel de informação aberto
//   'vitoria'    -> tela de "Parabéns!"
let estado = 'carregando';

// Tamanho do mundo em pixels
const MUNDO_L = CONFIG.colunas * T;
const MUNDO_A = CONFIG.linhas * T;

let chao = [];            // matriz [linha][coluna] com o nome do tile de cada posição
let solidoTile = [];      // matriz [linha][coluna]: true se o tile bloqueia (água)
let reservado = [];       // tiles onde NÃO podemos plantar árvore (caminhos, praça...)
let estaticos = [];       // tudo que fica parado em pé: prédios, árvores, objetos
let decalques = [];       // flores e capim, que ficam no chão e não bloqueiam
let colisores = [];       // retângulos que o jogador não consegue atravessar
let inimigos = [];        // os vírus que ainda estão vivos
let interativos = [];     // portas das construções e objetos especiais
let colunasRio = {};      // para cada coluna do mapa, quais linhas são água
let mapaMini = null;      // a imagem do minimapa, que desenhamos uma vez só
let pontoPonte = 44;      // coluna onde a ponte começa (calculada ao montar o mapa)

// Onde o jogador aparece no começo (na praça)
const INICIO = { x: 45 * T, y: 31.2 * T };

// O jogador. x e y são a posição dos PÉS, em pixels do mundo.
const jogador = {
  x: INICIO.x, y: INICIO.y,
  dir: 'baixo',
  andando: false, correndo: false, tempoAnim: 0,
  atacando: false, ataqueT: 0, ataqueQuadro: 0, ataqueDir: 'baixo', golpeAplicado: false,
  recarga: 0                            // pequena espera entre um golpe e outro
};

// A câmera: canto superior esquerdo da parte do mundo que aparece na tela
const camera = { x: 0, y: 0 };
let tremor = 0;                         // força do "chacoalhão" da tela quando algo apanha

// Quanto do mundo cabe na tela (em pixels do mundo) e o zoom. Calculados em ajustarTela().
let telaL = 0, telaA = 0, zoom = 1, vinheta = null;

let tempo = 0;                          // segundos desde que o jogo abriu (para as animações)
let alvo = null;                        // o que está perto do jogador: { tipo, ref }
let particulas = [];                    // faíscas
let textosFlutuantes = [];              // os "-1" e "+100" que sobem
const brancos = new Map();              // guarda os vírus "piscando em branco" já prontos

// Progresso do jogador
let visitados = new Set();              // ids das construções já liberadas
let bonus = new Set();                  // ids dos bônus já pegos
let pontos = 0;
let venceu = false;
let ehToque = false;                    // está num aparelho de toque?
let timerAviso = null;

// Os elementos da página que a gente mexe por aqui
const el = {
  hud:            document.getElementById('hud'),
  pontos:         document.getElementById('pontos'),
  contador:       document.getElementById('contador'),
  minimapa:       document.getElementById('minimapa'),
  botoesSom:      document.querySelectorAll('.botao-som'),     // tem um na tela inicial e outro no placar
  telaCheia:      document.getElementById('botao-tela-cheia'),
  aviso:          document.getElementById('aviso-interacao'),
  avisoTecla:     document.getElementById('aviso-tecla'),
  avisoTexto:     document.getElementById('aviso-texto'),
  info:           document.getElementById('info'),
  retrato:        document.getElementById('retrato'),
  infoTitulo:     document.getElementById('info-titulo'),
  infoSub:        document.getElementById('info-subtitulo'),
  infoLista:      document.getElementById('info-lista'),
  infoLinks:      document.getElementById('info-links'),
  infoContinuar:  document.getElementById('info-continuar'),
  infoFechar:     document.getElementById('info-fechar'),
  vitoria:        document.getElementById('vitoria'),
  vitTrofeu:      document.getElementById('vitoria-trofeu'),
  vitPontuacao:   document.getElementById('vitoria-pontuacao'),
  vitLinks:       document.getElementById('vitoria-links'),
  botaoReiniciar: document.getElementById('botao-reiniciar'),
  toque:          document.getElementById('controles-toque'),
  joystick:       document.getElementById('joystick'),
  joystickBotao:  document.getElementById('joystick-botao'),
  botaoAtaque:    document.getElementById('botao-ataque'),
  botaoInteragir: document.getElementById('botao-interagir'),
  telaInicial:    document.getElementById('tela-inicial'),
  botaoIniciar:   document.getElementById('botao-iniciar'),
  instrToque:     document.getElementById('instrucoes-toque'),
  erro:           document.getElementById('mensagem-erro')
};


// ---------------------------------------------------------------------------
// 3. Carregar as imagens
// ---------------------------------------------------------------------------

// Carrega uma imagem tentando cada caminho da lista, um depois do outro,
// até algum funcionar. Se nenhum funcionar, a promessa falha com o primeiro caminho.
function carregarImagem(chave, caminhos) {
  return new Promise((resolver, rejeitar) => {
    let tentativa = 0;

    function tentar() {
      const img = new Image();
      img.onload = () => {
        imgs[chave] = img;
        resolver();
      };
      img.onerror = () => {
        tentativa++;
        if (tentativa < caminhos.length) tentar();
        else rejeitar(new Error(caminhos[0]));
      };
      img.src = caminhos[tentativa];
    }

    tentar();
  });
}

// Carrega as quatro imagens ao mesmo tempo e espera todas ficarem prontas.
function carregarTudo() {
  const pedidos = Object.entries(IMAGENS).map(([chave, caminhos]) => carregarImagem(chave, caminhos));
  return Promise.all(pedidos);
}


// ---------------------------------------------------------------------------
// 4. Montar o mundo
// ---------------------------------------------------------------------------
// O mapa não vem de um arquivo: a gente monta tudo por código, nesta ordem:
//   1. grama, rio e lagos
//   2. trilhas de terra ligando cada construção à praça
//   3. prédios, vírus e objetos
//   4. árvores, flores e pedras espalhadas
// Como o sorteio usa uma "semente" fixa (CONFIG.semente), o mapa sai sempre igual.

// Gerador de números aleatórios com semente: a mesma semente dá sempre a mesma
// sequência. Usamos no lugar do Math.random() para o mapa não mudar a cada vez.
function criarRng(semente) {
  let a = semente >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Um número "aleatório" (entre 0 e 1) que depende só das coordenadas.
// Serve para variar a grama sem precisar guardar nada.
function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

// Cria um objeto desenhável (prédio, árvore, banco...) e, se pedirmos, já
// registra o retângulo de colisão dele.
//   img     'construcoes' ou 'mapa'
//   recorte [x, y, largura, altura] dentro da imagem
//   cx, pesY  centro e "chão" do objeto, em pixels do mundo
//   op.descer   quantos pixels do desenho ficam abaixo do chão (a sombra da árvore, por exemplo)
//   op.colisao  { l: fração da largura que bloqueia, aFrac ou aPx: altura, r: recuo do fundo }
function criarObjeto(img, recorte, escala, cx, pesY, op = {}) {
  const [sx, sy, sw, sh] = recorte;
  const dw = sw * escala;
  const dh = sh * escala;

  const obj = {
    img, sx, sy, sw, sh, dw, dh,
    dx: cx - dw / 2,
    dy: pesY - dh + (op.descer || 0),
    sortY: pesY                          // usado para decidir quem fica na frente de quem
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

// Marca como "reservados" os tiles em volta de um retângulo (em pixels),
// para não nascer árvore em cima dele.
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
  const L = CONFIG.colunas;
  const A = CONFIG.linhas;
  const rng = criarRng(CONFIG.semente);

  // limpa tudo do mundo anterior (importante quando o jogo reinicia)
  estaticos = []; decalques = []; colisores = []; inimigos = []; interativos = [];
  particulas = []; textosFlutuantes = [];

  // ----- chão: começa tudo de grama, com umas manchas de grama mais densa -----
  chao = [];
  for (let l = 0; l < A; l++) {
    const linha = [];
    for (let c = 0; c < L; c++) {
      linha.push(hash2(c >> 2, l >> 2) < 0.3 ? 'gramaDensa' : 'grama');
    }
    chao.push(linha);
  }
  solidoTile = Array.from({ length: A }, () => Array(L).fill(false));

  const ehAgua = nome => nome === 'agua' || nome === 'aguaBordaSul';

  // Pinta um retângulo de tiles (limites inclusive, em tiles).
  function pintar(c0, l0, c1, l1, nome, solido = false) {
    for (let l = l0; l <= l1; l++) {
      for (let c = c0; c <= c1; c++) {
        if (l < 0 || l >= A || c < 0 || c >= L) continue;
        chao[l][c] = nome;
        solidoTile[l][c] = solido;
      }
    }
  }

  // Faz um lago redondo (elipse) com uma margem de areia em volta.
  function lagoa(centroC, centroL, raioC, raioL) {
    for (let l = Math.floor(centroL - raioL - 2); l <= Math.ceil(centroL + raioL + 2); l++) {
      for (let c = Math.floor(centroC - raioC - 2); c <= Math.ceil(centroC + raioC + 2); c++) {
        if (l < 0 || l >= A || c < 0 || c >= L) continue;
        const dAgua = ((c - centroC) / raioC) ** 2 + ((l - centroL) / raioL) ** 2;
        const dAreia = ((c - centroC) / (raioC + 1.3)) ** 2 + ((l - centroL) / (raioL + 1.3)) ** 2;
        if (dAgua <= 1) {
          chao[l][c] = 'agua';
          solidoTile[l][c] = true;
        } else if (dAreia <= 1) {
          chao[l][c] = 'areia';
          solidoTile[l][c] = false;
        }
      }
    }
    // Onde a água encontra areia logo embaixo, usamos o tile com a "ondinha" de areia.
    for (let l = 0; l < A - 1; l++) {
      for (let c = 0; c < L; c++) {
        if (chao[l][c] === 'agua' && chao[l + 1][c] === 'areia') chao[l][c] = 'aguaBordaSul';
      }
    }
  }
  lagoa(76, 6.5, 6, 2.8);      // lago no canto nordeste
  lagoa(9, 60.5, 4.8, 2.4);    // laguinho no canto sudoeste

  // ----- rio: uma curva suave (soma de duas ondas) que atravessa o mapa todo -----
  const alturaDoRio = c => 47 + 3.2 * Math.sin(c / 10 + 0.8) + 1.4 * Math.sin(c / 4.1 + 2);
  const centro = c => Math.round(alturaDoRio(Math.max(0, Math.min(L - 1, c))));

  colunasRio = {};
  for (let c = 0; c < L; c++) {
    const meio = centro(c);
    chao[meio - 2][c] = 'areia';                      // margem de cima
    chao[meio + 2][c] = 'areia';                      // margem de baixo
    colunasRio[c] = [meio - 1, meio, meio + 1];       // o rio tem 3 tiles de largura
    for (let k = 0; k < 3; k++) {
      const l = meio - 1 + k;
      chao[l][c] = (k === 2) ? 'aguaBordaSul' : 'agua';
      solidoTile[l][c] = true;
    }
  }

  // A ponte vai no pedaço do rio (perto do centro do mapa) que tem menos curva.
  let menorCurva = 1e9;
  for (let c = 40; c <= 48; c++) {
    const curva = Math.abs(centro(c - 1) - centro(c)) +
                  Math.abs(centro(c) - centro(c + 1)) +
                  Math.abs(centro(c + 1) - centro(c + 2));
    if (curva < menorCurva) {
      menorCurva = curva;
      pontoPonte = c;
    }
  }

  // Diz de que lado do rio um ponto está: 'norte' (em cima) ou 'sul' (embaixo).
  const ladoDoRio = (c, l) => (l < centro(Math.round(c)) ? 'norte' : 'sul');

  // ----- trilhas de terra -----
  // Coloca um quadrado de terra de 2x2 tiles, sem passar por cima da água.
  function estamparTerra(c, l) {
    for (let dl = 0; dl < 2; dl++) {
      for (let dc = 0; dc < 2; dc++) {
        const cc = c + dc, ll = l + dl;
        if (cc < 0 || ll < 0 || cc >= L || ll >= A) continue;
        if (ehAgua(chao[ll][cc])) continue;
        chao[ll][cc] = 'areia';
        solidoTile[ll][cc] = false;
      }
    }
  }

  // Desenha uma trilha que "serpenteia" entre dois pontos (em tiles). As pontas
  // ficam exatamente nos pontos pedidos, e no meio o caminho balança para os
  // lados (por isso as trilhas não ficam retas e alinhadas).
  // Guarda os pontos por onde passou em "lista", para outras trilhas se ligarem nela.
  function trilha(c0, l0, c1, l1, lista, tortuosidade = 1) {
    const dc = c1 - c0, dl = l1 - l0;
    const dist = Math.hypot(dc, dl) || 1;
    const passos = Math.max(2, Math.ceil(dist * 2));
    const amplitude = Math.min(2.4, dist * 0.14) * tortuosidade;   // o quanto balança
    const ondas = 1 + Math.floor(dist / 15);                       // quantas curvas
    const fase = rng() * Math.PI * 2;
    const ladoX = -dl / dist, ladoY = dc / dist;                   // direção "para o lado"

    for (let i = 0; i <= passos; i++) {
      const t = i / passos;
      // o seno de (PI * t) vale 0 nas pontas, assim o balanço some perto dos pontos finais
      const balanco = Math.sin(t * Math.PI * 2 * ondas + fase) * amplitude * Math.sin(Math.PI * t);
      const x = c0 + dc * t + ladoX * balanco;
      const y = l0 + dl * t + ladoY * balanco;
      estamparTerra(Math.floor(x - 0.5), Math.floor(y - 0.5));
      if (i % 2 === 0) lista.push([x, y]);
    }
  }

  // Cada lado do rio tem a sua rede de trilhas (a lista de pontos que já estão ligados).
  const rede = { norte: [], sul: [] };
  const praca = { c0: 41, l0: 26, c1: 48, l1: 31 };
  rede.norte.push([44.5, 25], [40, 28.5], [49, 28.5], [44.5, 32.5]);

  // Ponte: uma linha reta de terra de uma margem até a outra (as tábuas entram depois).
  const margemNorte = centro(pontoPonte) - 3;
  const margemSul = centro(pontoPonte) + 3;
  for (let l = margemNorte; l <= margemSul; l++) estamparTerra(pontoPonte, l);
  trilha(44.5, 32.5, pontoPonte + 1, margemNorte, rede.norte, 0.6);   // da praça até a ponte
  rede.norte.push([pontoPonte + 1, margemNorte]);
  rede.sul.push([pontoPonte + 1, margemSul]);

  // Tudo que precisa de trilha: as construções e os objetos marcados com "trilha: true".
  const destinos = LOCAIS.map(loc => ({ c: loc.col, l: loc.linha }));
  for (const esp of ESPECIAIS) {
    if (esp.trilha) destinos.push({ c: esp.col, l: esp.linha + 0.6 });
  }

  // Ligamos os destinos mais perto da praça primeiro. Cada novo destino se liga
  // ao ponto mais próximo da rede, e assim a rede vai crescendo como uma árvore.
  for (const lado of ['norte', 'sul']) {
    const doLado = destinos
      .filter(d => ladoDoRio(d.c, d.l) === lado)
      .sort((a, b) => Math.hypot(a.c - 45, a.l - 30) - Math.hypot(b.c - 45, b.l - 30));

    for (const d of doLado) {
      let maisPerto = null;
      let menorDistancia = 1e9;
      for (const ponto of rede[lado]) {
        const dist = Math.hypot(ponto[0] - d.c, ponto[1] - d.l);
        if (dist < menorDistancia) {
          menorDistancia = dist;
          maisPerto = ponto;
        }
      }
      trilha(d.c, d.l, maisPerto[0], maisPerto[1], rede[lado]);
      rede[lado].push([d.c, d.l]);
    }
  }

  // Uma clareira de terra na frente de cada construção, onde o vírus fica.
  for (const loc of LOCAIS) {
    pintar(Math.floor(loc.col) - 2, Math.ceil(loc.linha), Math.floor(loc.col) + 2, Math.ceil(loc.linha) + 2, 'areia');
  }

  // Agora sim, troca a água por tábuas nas duas colunas da ponte.
  for (const c of [pontoPonte, pontoPonte + 1]) {
    for (const l of colunasRio[c]) {
      chao[l][c] = 'ponte';
      solidoTile[l][c] = false;
    }
  }

  // Por último a praça de pedra no centro, por cima das trilhas.
  pintar(praca.c0, praca.l0, praca.c1, praca.l1, 'pedra');

  // ----- onde NÃO pode nascer árvore -----
  // Tudo que não é grama (trilhas, água, praça) mais uma folga em volta.
  reservado = Array.from({ length: A }, () => Array(L).fill(false));
  for (let l = 0; l < A; l++) {
    for (let c = 0; c < L; c++) {
      if (chao[l][c] === 'grama' || chao[l][c] === 'gramaDensa') continue;
      const folga = chao[l][c] === 'pedra' ? 2 : 1;      // a praça ganha uma folga maior
      for (let dl = -folga; dl <= folga; dl++) {
        for (let dc = -folga; dc <= folga; dc++) {
          const ll = l + dl, cc = c + dc;
          if (ll >= 0 && ll < A && cc >= 0 && cc < L) reservado[ll][cc] = true;
        }
      }
    }
  }

  // ----- prédios e vírus -----
  for (const loc of LOCAIS) {
    const recorte = SPR.predios[loc.predio];
    const cx = loc.col * T;
    const pesY = loc.linha * T;

    // Só a parte de baixo do prédio bloqueia. A de cima o jogador pode "passar
    // por trás", e o desenho dele fica na frente.
    const predio = criarObjeto('construcoes', recorte, 1.0, cx, pesY, {
      colisao: { l: 0.84, aFrac: 0.30, r: 6 }
    });
    estaticos.push(predio);
    reservarPx(predio.dx, predio.dy, predio.dx + predio.dw, pesY + T, 1);
    loc._predio = predio;       // guardamos aqui para o minimapa e para os nomes

    // A "porta": o lugar onde o jogador vai poder rever a informação depois
    // de derrotar o vírus.
    interativos.push({
      tipo: 'local', id: loc.id, x: cx, y: pesY + 40,
      acao: 'Rever informações', nome: loc.nome, itens: loc.itens, links: loc.links || [],
      retrato: { img: 'construcoes', rect: recorte },
      predio, rotulo: loc.rotulo, cor: loc.cor, loc
    });

    // O vírus fica na frente da construção, a não ser que ela já tenha sido visitada.
    if (!visitados.has(loc.id)) {
      const virus = criarInimigo(loc, cx, pesY + 66);
      inimigos.push(virus);
      colisores.push(virus.colisor);
    }
  }

  // ----- objetos especiais (placa, troféu, portal, baú, cristal) -----
  const colisaoPequena = { l: 0.7, aFrac: 0.3, r: 2 };    // só a base do objeto bloqueia

  for (const esp of ESPECIAIS) {
    const recorte = SPR.objetos[esp.sprite];
    const cx = esp.col * T;
    const pesY = esp.linha * T;
    const obj = criarObjeto('construcoes', recorte, esp.escala, cx, pesY, { colisao: colisaoPequena });
    estaticos.push(obj);
    reservarPx(obj.dx, obj.dy, obj.dx + obj.dw, pesY, esp.sprite === 'cristal' ? 2 : 1);

    interativos.push({
      tipo: 'especial', id: esp.id, x: cx, y: pesY + 6,
      acao: esp.acao, nome: esp.nome, itens: esp.itens, links: esp.links || [],
      retrato: { img: 'construcoes', rect: recorte }, bonus: !!esp.bonus
    });
  }

  // ----- enfeites -----
  // Além dos que estão no dados.js, colocamos postes nas pontas da ponte
  // (a posição da ponte só é conhecida agora).
  const todosEnfeites = ENFEITES.concat([
    ['poste', 0.8, pontoPonte - 0.9, margemNorte + 0.6],
    ['poste', 0.8, pontoPonte + 2.9, margemNorte + 0.6],
    ['poste', 0.8, pontoPonte - 0.9, margemSul + 1.2],
    ['poste', 0.8, pontoPonte + 2.9, margemSul + 1.2]
  ]);
  for (const [sprite, escala, col, linha] of todosEnfeites) {
    const obj = criarObjeto('construcoes', SPR.objetos[sprite], escala, col * T, linha * T, { colisao: colisaoPequena });
    estaticos.push(obj);
    reservarPx(obj.dx, obj.dy, obj.dx + obj.dw, linha * T, 1);
  }

  plantarVegetacao(rng);

  // Ordena do mais "alto" para o mais "baixo" na tela: quem está mais embaixo é
  // desenhado por último e fica na frente. É o que dá a sensação de profundidade.
  estaticos.sort((a, b) => a.sortY - b.sortY);

  mapaMini = criarMinimapaBase();
}

// Cria um vírus guardião. (x, y) é o ponto do chão onde ele fica.
function criarInimigo(loc, x, y) {
  return {
    local: loc,
    tipo: loc.inimigo,
    x, y,
    hp: CONFIG.vidaInimigo, hpMax: CONFIG.vidaInimigo,
    morrendo: false, tMorte: 0,
    flash: 0,                           // tempo restante do "piscar" quando leva dano
    invuln: 0,                          // depois de um golpe ele não leva outro na hora
    knockX: 0, knockY: 0,               // o empurrãozinho que ele leva ao ser atingido
    fase: Math.random() * 6,            // para cada vírus balançar num ritmo diferente
    colisor: { x: x - 17, y: y - 12, w: 34, h: 12 }
  };
}

// Espalha árvores, arbustos, flores e pedras pelos lugares livres.
function plantarVegetacao(rng) {
  const L = CONFIG.colunas;
  const A = CONFIG.linhas;
  const nat = SPR.natureza;

  // Para saber rápido se já tem árvore perto, guardamos as árvores numa grade de
  // "caixas" de 128 px. Assim não precisa comparar com todas as árvores do mapa.
  const TAM_CAIXA = 128;
  const caixas = new Map();
  const nomeCaixa = (cx, cy) => cx + ',' + cy;

  function lugarLivre(x, y, distanciaMinima) {
    const cx = Math.floor(x / TAM_CAIXA);
    const cy = Math.floor(y / TAM_CAIXA);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const lista = caixas.get(nomeCaixa(cx + dx, cy + dy));
        if (!lista) continue;
        for (const p of lista) {
          if (Math.hypot(p.x - x, p.y - y) < distanciaMinima) return false;
        }
      }
    }
    return true;
  }

  function registrarArvore(x, y) {
    const nome = nomeCaixa(Math.floor(x / TAM_CAIXA), Math.floor(y / TAM_CAIXA));
    if (!caixas.has(nome)) caixas.set(nome, []);
    caixas.get(nome).push({ x, y });
  }

  // Tem água num raio de 4 tiles? Salgueiro e palmeira gostam de ficar perto dela.
  function pertoDaAgua(tx, ty) {
    for (let l = ty - 4; l <= ty + 4; l++) {
      for (let c = tx - 4; c <= tx + 4; c++) {
        if (l < 0 || l >= A || c < 0 || c >= L) continue;
        if (chao[l][c] === 'agua' || chao[l][c] === 'aguaBordaSul') return true;
      }
    }
    return false;
  }

  // Sorteia um nome de uma lista [[nome, peso], ...]. Peso maior = sai mais vezes.
  function sortear(lista) {
    const total = lista.reduce((soma, item) => soma + item[1], 0);
    let r = rng() * total;
    for (const [nome, peso] of lista) {
      r -= peso;
      if (r <= 0) return nome;
    }
    return lista[0][0];
  }

  // Junta todos os tiles livres e embaralha, para a floresta não ficar com padrão.
  const candidatos = [];
  for (let l = 0; l < A; l++) {
    for (let c = 0; c < L; c++) {
      if (!reservado[l][c]) candidatos.push([c, l]);
    }
  }
  for (let i = candidatos.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidatos[i], candidatos[j]] = [candidatos[j], candidatos[i]];
  }

  for (const [tx, ty] of candidatos) {
    // Quanto mais perto da borda do mapa, maior a chance de ter árvore.
    // É isso que forma a "parede" de floresta em volta do mapa.
    const distBorda = Math.min(tx, ty, L - 1 - tx, A - 1 - ty);
    let chance = 0.075;
    if (distBorda <= 7) chance = 0.2;
    if (distBorda <= 3) chance = 0.55;
    if (distBorda <= 1) chance = 0.95;

    if (rng() < chance) {
      const x = (tx + 0.5) * T + (rng() - 0.5) * T * 0.6;
      let y = (ty + 0.95) * T;
      if (ty < 3) y = (3.2 + rng() * 0.6) * T;      // as do topo precisam caber inteiras na tela
      const distanciaMinima = distBorda <= 3 ? 78 : 118;

      if (lugarLivre(x, y, distanciaMinima)) {
        const aguaPerto = pertoDaAgua(tx, ty);
        const tipo = sortear([
          ['arvoreRedonda', 3], ['arvoreMedia', 3], ['arvoreGrande', 2],
          ['arvorePequena', 2], ['pinheiro', ty < 14 ? 4 : 1.5], ['cerejeira', 0.7],
          ['salgueiro', aguaPerto ? 5 : 0], ['palmeira', aguaPerto ? 3 : 0]
        ]);
        const escala = 0.8 + rng() * 0.15;
        // só o tronco bloqueia: dá para passar por baixo da copa
        estaticos.push(criarObjeto('mapa', nat[tipo], escala, x, y, {
          descer: 12,
          colisao: { l: 0.2, aPx: 12, r: 4 }
        }));
        registrarArvore(x, y);
        continue;
      }
    }

    // Não nasceu árvore aqui? Então talvez um detalhe pequeno no chão.
    const x = (tx + 0.5) * T + (rng() - 0.5) * T * 0.5;
    const y = (ty + 0.9) * T;
    const sorteio = rng();

    if (sorteio < 0.045) {
      const flor = sortear([['florBranca', 1], ['florVermelha', 1], ['florAzul', 1], ['florAmarela', 1]]);
      decalques.push(criarObjeto('mapa', nat[flor], 0.42, x, y));
    } else if (sorteio < 0.075) {
      decalques.push(criarObjeto('mapa', nat[rng() < 0.5 ? 'capim1' : 'capim2'], 0.42, x, y));
    } else if (sorteio < 0.088) {
      estaticos.push(criarObjeto('mapa', nat.arbusto, 0.55, x, y, { colisao: { l: 0.7, aFrac: 0.4, r: 2 } }));
    } else if (sorteio < 0.094) {
      estaticos.push(criarObjeto('mapa', nat.pedras, 0.5, x, y, { colisao: { l: 0.7, aFrac: 0.45, r: 2 } }));
    } else if (sorteio < 0.098) {
      estaticos.push(criarObjeto('mapa', nat.tronco, 0.55, x, y, { colisao: { l: 0.8, aFrac: 0.4, r: 2 } }));
    } else if (sorteio < 0.1) {
      estaticos.push(criarObjeto('mapa', nat.toco, 0.5, x, y, { colisao: { l: 0.7, aFrac: 0.4, r: 2 } }));
    }
  }

  decalques.sort((a, b) => a.sortY - b.sortY);
}


// ---------------------------------------------------------------------------
// 5. Controles (teclado, mouse e toque)
// ---------------------------------------------------------------------------
const teclas = new Set();                         // teclas que estão apertadas agora
const joy = { ativo: false, id: null, x: 0, y: 0 };   // joystick da tela: x e y vão de -1 a 1
let toqueAtaque = false;                          // o botão de ataque da tela está apertado?
let vitoriaDesde = 0;                             // a que horas a tela de vitória apareceu

const TECLAS_ATAQUE = ['Space', 'KeyJ', 'KeyK'];
const TECLAS_INTERAGIR = ['KeyE', 'Enter'];

window.addEventListener('keydown', e => {
  // Sem isso as setas e o espaço fariam a página rolar.
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  teclas.add(e.code);
  // e.repeat é true quando a tecla está só sendo segurada (repetição automática).
  // Aqui só queremos o primeiro aperto.
  if (!e.repeat) aoApertarTecla(e.code);
});

window.addEventListener('keyup', e => teclas.delete(e.code));

// Se a janela perder o foco a gente "solta" tudo, senão o personagem continuaria andando sozinho.
window.addEventListener('blur', () => teclas.clear());

// O que cada tecla faz no momento em que é apertada (depende da tela em que estamos).
function aoApertarTecla(codigo) {
  if (estado === 'menu') {
    if (codigo === 'Enter' || codigo === 'Space') iniciarJogo();
    return;
  }

  if (estado === 'info') {
    const fecha = ['Escape', 'Enter', 'Space', 'KeyE'];
    if (fecha.includes(codigo)) fecharInfo();
    return;
  }

  if (estado === 'vitoria') {
    // Espera um pouquinho para ninguém reiniciar sem querer, ainda apertando Espaço.
    if (codigo === 'Enter' && performance.now() - vitoriaDesde > 1500) reiniciarJogo();
    return;
  }

  if (estado === 'jogando') {
    if (TECLAS_ATAQUE.includes(codigo)) iniciarAtaque();
    else if (TECLAS_INTERAGIR.includes(codigo)) interagir();
  }
}

// Alguma tecla de direção está apertada?
function usandoTeclado() {
  const direcoes = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'];
  return direcoes.some(k => teclas.has(k));
}

// Descobre para onde o jogador quer ir. Devolve um vetor { x, y } com tamanho no máximo 1.
function lerDirecao() {
  let x = 0, y = 0;
  if (teclas.has('ArrowLeft')  || teclas.has('KeyA')) x -= 1;
  if (teclas.has('ArrowRight') || teclas.has('KeyD')) x += 1;
  if (teclas.has('ArrowUp')    || teclas.has('KeyW')) y -= 1;
  if (teclas.has('ArrowDown')  || teclas.has('KeyS')) y += 1;

  if (x !== 0 || y !== 0) {
    // Na diagonal x e y valem 1 ao mesmo tempo, e o vetor ficaria maior que 1
    // (andaria mais rápido). Dividimos pelo tamanho para igualar.
    const tamanho = Math.hypot(x, y);
    return { x: x / tamanho, y: y / tamanho };
  }
  return { x: joy.x, y: joy.y };      // sem teclado, vale o joystick
}

function querAtacar() {
  return toqueAtaque || TECLAS_ATAQUE.some(k => teclas.has(k));
}


// ---------------------------------------------------------------------------
// 6. Colisão
// ---------------------------------------------------------------------------

// O tile (coluna, linha) bloqueia? Fora do mapa também conta como bloqueado.
function tileSolido(c, l) {
  if (c < 0 || l < 0 || c >= CONFIG.colunas || l >= CONFIG.linhas) return true;
  return solidoTile[l][c];
}

// Se o jogador estivesse com os pés em (px, py), ele bateria em alguma coisa?
function bate(px, py) {
  // A "caixa dos pés" é pequena e baixa de propósito: assim o personagem pode
  // passar com a cabeça "por trás" das coisas, como em jogos de RPG.
  const x0 = px - 9, x1 = px + 9, y0 = py - 10, y1 = py;

  // limites do mundo
  if (x0 < 4 || x1 > MUNDO_L - 4 || y0 < 4 || y1 > MUNDO_A - 2) return true;

  // água: olhamos os 4 cantos da caixa
  const cantos = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
  for (const [cx, cy] of cantos) {
    if (tileSolido(Math.floor(cx / T), Math.floor(cy / T))) return true;
  }

  // prédios, árvores, vírus, objetos...
  for (const r of colisores) {
    if (x1 > r.x && x0 < r.x + r.w && y1 > r.y && y0 < r.y + r.h) return true;
  }
  return false;
}

// Move o jogador testando o eixo X e o eixo Y separados. Assim, se ele esbarrar
// numa parede andando na diagonal, ainda "escorrega" ao longo dela em vez de parar.
function mover(dx, dy) {
  if (!bate(jogador.x + dx, jogador.y)) jogador.x += dx;
  if (!bate(jogador.x, jogador.y + dy)) jogador.y += dy;
}


// ---------------------------------------------------------------------------
// 7. Atualização a cada quadro
// ---------------------------------------------------------------------------
// "dt" é o tempo (em segundos) desde o quadro anterior. Multiplicar os
// movimentos por ele faz o jogo andar na mesma velocidade em qualquer computador.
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

  // Enquanto dá o golpe, o personagem fica parado.
  if (jogador.atacando) {
    jogador.andando = false;
    atualizarAtaque(dt);
    return;
  }

  // Se o botão de ataque continua apertado, emenda outro golpe.
  if (querAtacar() && jogador.recarga <= 0) {
    iniciarAtaque();
    return;
  }

  const d = lerDirecao();
  const forca = Math.min(1, Math.hypot(d.x, d.y));    // no joystick: o quanto ele foi empurrado
  jogador.andando = forca > 0.05;

  if (!jogador.andando) {
    jogador.correndo = false;
    jogador.tempoAnim = 0;
    return;
  }

  // Corre com Shift (teclado) ou empurrando o joystick até o fim.
  const teclado = usandoTeclado();
  jogador.correndo = teclas.has('ShiftLeft') || teclas.has('ShiftRight') || (!teclado && forca > 0.85);

  // No joystick, empurrar menos faz andar mais devagar (mas nunca menos que 55%).
  const suavidade = teclado ? 1 : Math.max(0.55, Math.min(1, forca / 0.85));
  const velocidade = jogador.correndo ? CONFIG.velocidadeCorrer : CONFIG.velocidadeAndar * suavidade;

  const tamanho = Math.hypot(d.x, d.y);
  mover((d.x / tamanho) * velocidade * dt, (d.y / tamanho) * velocidade * dt);

  // Para onde ele olha. Na diagonal a gente mantém o eixo em que já estava
  // (horizontal ou vertical), só trocando se o outro eixo passar bem na frente.
  const ax = Math.abs(d.x), ay = Math.abs(d.y);
  const olhandoVertical = jogador.dir === 'cima' || jogador.dir === 'baixo';
  const ladoHorizontal = d.x < 0 ? 'esquerda' : 'direita';
  const ladoVertical = d.y < 0 ? 'cima' : 'baixo';

  if (olhandoVertical) {
    jogador.dir = (ax > ay * 1.3 || ay === 0) ? ladoHorizontal : ladoVertical;
  } else {
    jogador.dir = (ay > ax * 1.3 || ax === 0) ? ladoVertical : ladoHorizontal;
  }

  jogador.tempoAnim += dt;
}

// Começa um golpe de espada (se for possível agora).
function iniciarAtaque() {
  if (estado !== 'jogando' || jogador.atacando || jogador.recarga > 0) return;

  jogador.atacando = true;
  jogador.ataqueT = 0;
  jogador.ataqueQuadro = 0;
  jogador.ataqueDir = jogador.dir;     // o golpe vai na direção em que ele olhava ao começar
  jogador.golpeAplicado = false;
  Som.efeito('espada');
}

function atualizarAtaque(dt) {
  jogador.ataqueT += dt;
  const quadro = Math.floor(jogador.ataqueT / PERS.tempoQuadroAtaque);

  // passou dos 4 quadros: o golpe acabou
  if (quadro >= 4) {
    jogador.atacando = false;
    jogador.recarga = 0.05;
    return;
  }
  jogador.ataqueQuadro = quadro;

  // A espada só "acerta" quando chega no quadro da pancada, e uma vez por golpe.
  if (quadro >= PERS.quadroDaPancada && !jogador.golpeAplicado) {
    jogador.golpeAplicado = true;
    aplicarGolpe();
  }
}

// O retângulo na frente do jogador onde a espada acerta.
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
  const area = areaDoGolpe();

  for (const virus of inimigos) {
    if (virus.morrendo || virus.invuln > 0) continue;

    // Tratamos o vírus como um círculo (raio 26) na altura do corpo dele.
    // Vemos o ponto da área do golpe que está mais perto do centro do círculo:
    // se a distância for menor que o raio, a espada pegou nele.
    const cx = virus.x + virus.knockX;
    const cy = virus.y - 30;
    const pontoX = Math.max(area.x0, Math.min(cx, area.x1));
    const pontoY = Math.max(area.y0, Math.min(cy, area.y1));

    if (Math.hypot(cx - pontoX, cy - pontoY) <= 26) ferirInimigo(virus);
  }
}

function ferirInimigo(virus) {
  virus.hp -= CONFIG.danoGolpe;
  virus.flash = 0.2;
  virus.invuln = 0.2;

  // O vírus é empurrado para longe do jogador e depois volta ao lugar.
  const dx = virus.x - jogador.x;
  const dy = virus.y - jogador.y;
  const distancia = Math.hypot(dx, dy) || 1;
  virus.knockX = (dx / distancia) * 16;
  virus.knockY = (dy / distancia) * 9;

  tremor = Math.max(tremor, 3);
  faiscas(virus.x, virus.y - 30, 10, ['#fff7c0', '#ffd24a', INIMIGOS[virus.tipo].cor]);
  textoFlutuante(virus.x, virus.y - 76, '-' + CONFIG.danoGolpe, '#ff8a7a');

  if (virus.hp <= 0) {
    virus.hp = 0;
    virus.morrendo = true;
    virus.tMorte = 0;
    tremor = 7;
    faiscas(virus.x, virus.y - 30, 26, ['#ffffff', '#ffd24a', INIMIGOS[virus.tipo].cor]);
    Som.efeito('virus');

    // Já libera a passagem: o vírus deixa de bloquear assim que começa a se desfazer.
    const posicao = colisores.indexOf(virus.colisor);
    if (posicao >= 0) colisores.splice(posicao, 1);
  }
}

function atualizarInimigos(dt) {
  // Percorremos de trás para frente porque podemos remover itens da lista no meio do caminho.
  for (let i = inimigos.length - 1; i >= 0; i--) {
    const virus = inimigos[i];
    virus.flash = Math.max(0, virus.flash - dt);
    virus.invuln = Math.max(0, virus.invuln - dt);

    // O empurrão vai diminuindo até zero, e o vírus "volta" para o lugar.
    const encolher = Math.exp(-dt * 9);
    virus.knockX *= encolher;
    virus.knockY *= encolher;

    if (virus.morrendo) {
      virus.tMorte += dt;
      if (virus.tMorte >= DURACAO_MORTE) {
        inimigos.splice(i, 1);
        concluirLocal(virus.local);       // o vírus acabou: libera a informação
      }
    }
  }
}

// Vê o que está perto do jogador e mostra o aviso certo na tela.
function atualizarAlvo() {
  let novo = null;
  let menorDistancia = 1e9;

  // Primeiro: algum vírus vivo por perto?
  for (const virus of inimigos) {
    if (virus.morrendo) continue;
    const d = Math.hypot(virus.x - jogador.x, (virus.y - jogador.y) * 1.2);
    if (d < 130 && d < menorDistancia) {
      menorDistancia = d;
      novo = { tipo: 'inimigo', ref: virus };
    }
  }

  // Se não tem vírus, vemos as portas já liberadas e os objetos especiais.
  if (!novo) {
    let limite = CONFIG.alcanceInteracao;
    for (const item of interativos) {
      if (item.tipo === 'local' && !visitados.has(item.id)) continue;   // ainda tem vírus lá
      // A diferença vertical conta um pouco mais, porque o jogo é visto de cima.
      const d = Math.hypot(item.x - jogador.x, (item.y - jogador.y) * 1.3);
      if (d < limite) {
        limite = d;
        novo = { tipo: 'interativo', ref: item };
      }
    }
  }

  // Só mexemos no aviso se o alvo mudou, para não ficar reescrevendo todo quadro.
  const mudou = (!alvo) !== (!novo) || (alvo && novo && alvo.ref !== novo.ref);
  if (mudou) {
    alvo = novo;
    mostrarAviso();
  }
}

// Escreve o aviso "[tecla] ação" de acordo com o que está perto.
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

// Abre a informação do que está perto (porta já liberada, placa, baú...).
function interagir() {
  if (estado !== 'jogando' || !alvo || alvo.tipo !== 'interativo') return;

  const item = alvo.ref;
  let subtitulo = item.tipo === 'local' ? 'Local já visitado' : '';

  // O cristal secreto dá pontos extras, mas só na primeira vez.
  if (item.bonus && !bonus.has(item.id)) {
    bonus.add(item.id);
    ganharPontos(CONFIG.pontosBonus, item.x, item.y - 60);
    guardarProgresso();
    subtitulo = 'Bônus! +' + CONFIG.pontosBonus + ' pontos';
  }
  abrirInfo(item, subtitulo);
}

// ----- efeitos visuais (faíscas e textos que sobem) -----
function faiscas(x, y, quantidade, cores) {
  for (let i = 0; i < quantidade; i++) {
    const angulo = Math.random() * Math.PI * 2;
    const velocidade = 60 + Math.random() * 140;
    particulas.push({
      x, y,
      vx: Math.cos(angulo) * velocidade,
      vy: Math.sin(angulo) * velocidade - 40,      // o -40 dá um empurrãozinho para cima
      vida: 0.35 + Math.random() * 0.3,
      vidaMax: 0.65,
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
    if (p.vida <= 0) {
      particulas.splice(i, 1);
      continue;
    }
    p.vy += 380 * dt;                    // "gravidade" para as faíscas caírem
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  for (let i = textosFlutuantes.length - 1; i >= 0; i--) {
    const t = textosFlutuantes[i];
    t.vida -= dt;
    t.y -= 28 * dt;                      // o texto vai subindo
    if (t.vida <= 0) textosFlutuantes.splice(i, 1);
  }

  tremor = Math.max(0, tremor - dt * 18);
}

// A câmera segue o jogador com suavidade e nunca mostra o que está fora do mapa.
function atualizarCamera(dt) {
  const alvoX = Math.max(0, Math.min(MUNDO_L - telaL, jogador.x - telaL / 2));
  const alvoY = Math.max(0, Math.min(MUNDO_A - telaA, jogador.y - 30 - telaA / 2));

  // Em vez de pular direto para o alvo, andamos uma fração do caminho a cada quadro.
  const suavidade = Math.min(1, dt * 8);
  camera.x += (alvoX - camera.x) * suavidade;
  camera.y += (alvoY - camera.y) * suavidade;
}


// ---------------------------------------------------------------------------
// 8. Desenho na tela
// ---------------------------------------------------------------------------

// Ajusta o tamanho do canvas e o zoom. Roda na abertura e sempre que a janela muda de tamanho.
function ajustarTela() {
  const dpr = window.devicePixelRatio || 1;     // telas "retina" têm mais pixels do que parece
  tela.width = Math.round(window.innerWidth * dpr);
  tela.height = Math.round(window.innerHeight * dpr);

  // O zoom tenta mostrar uns 10 tiles de altura. Em celular ele é menor, para
  // caber mais mapa na tela. Arredondamos para múltiplos de 0,25 para os
  // quadradinhos do chão terem tamanho "redondo" e não aparecerem frestas entre eles.
  const zoomIdeal = Math.min(window.innerHeight / 470, window.innerWidth / 640);
  const zoomCss = Math.max(0.75, Math.min(3, Math.round(zoomIdeal * 4) / 4));
  zoom = zoomCss * dpr;

  // quanto do mundo cabe na tela, em pixels do mundo
  telaL = tela.width / zoom;
  telaA = tela.height / zoom;

  // Mudar o tamanho do canvas reseta essas opções, então definimos de novo.
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // A vinheta é aquele escurecido leve nos cantos da tela.
  const meioX = tela.width / 2, meioY = tela.height / 2;
  vinheta = ctx.createRadialGradient(meioX, meioY, Math.min(tela.width, tela.height) * 0.35,
                                     meioX, meioY, Math.max(tela.width, tela.height) * 0.75);
  vinheta.addColorStop(0, 'rgba(8,10,25,0)');
  vinheta.addColorStop(1, 'rgba(8,10,25,0.38)');
}

function desenhar() {
  const Z = zoom;

  // fundo (só aparece se a janela for maior que o mapa)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2d6a2a';
  ctx.fillRect(0, 0, tela.width, tela.height);

  // o "chacoalhão" quando um vírus apanha: desloca a tela um pouquinho para qualquer lado
  const balancoX = tremor > 0 ? Math.round((Math.random() - 0.5) * tremor * 2) : 0;
  const balancoY = tremor > 0 ? Math.round((Math.random() - 0.5) * tremor * 2) : 0;

  // A partir daqui desenhamos em coordenadas do MUNDO: o canvas aplica o zoom e
  // move tudo para o lugar certo da tela. Arredondamos o deslocamento para um
  // número inteiro de pixels, senão aparecem frestas entre os tiles.
  ctx.setTransform(Z, 0, 0, Z, Math.round(-camera.x * Z) + balancoX, Math.round(-camera.y * Z) + balancoY);

  const esq = camera.x, topo = camera.y, dir = camera.x + telaL, base = camera.y + telaA;

  desenharChao(esq, topo, dir, base);

  // flores e capim ficam no chão, atrás de tudo
  for (const o of decalques) {
    if (visivel(o, esq, topo, dir, base)) desenharObjeto(o);
  }

  // Tudo que fica "em pé" vai numa lista só e é ordenado pela posição vertical.
  // Quem tem o pé mais embaixo na tela é desenhado depois e fica na frente.
  const lista = [];
  for (const o of estaticos) {
    if (visivel(o, esq, topo, dir, base)) lista.push(o);
  }
  for (const virus of inimigos) {
    lista.push({ sortY: virus.y, desenhar: () => desenharInimigo(virus) });
  }
  lista.push({ sortY: jogador.y, desenhar: desenharJogador });
  lista.sort((a, b) => a.sortY - b.sortY);

  for (const item of lista) {
    if (item.desenhar) item.desenhar();
    else desenharObjeto(item);
  }

  // por cima de tudo: nomes dos prédios, barras de vida, faíscas e textos
  desenharNomes();
  for (const virus of inimigos) {
    if (!virus.morrendo) desenharBarraDeVida(virus);
  }
  desenharEfeitos();

  // a vinheta é desenhada em coordenadas da tela, não do mundo
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = vinheta;
  ctx.fillRect(0, 0, tela.width, tela.height);

  desenharMinimapa();
}

// O objeto aparece (mesmo que um pedacinho) na parte do mundo que está na tela?
function visivel(o, esq, topo, dir, base) {
  return o.dx + o.dw > esq && o.dx < dir && o.dy + o.dh > topo && o.dy < base;
}

function desenharObjeto(o) {
  ctx.drawImage(imgs[o.img], o.sx, o.sy, o.sw, o.sh, o.dx, o.dy, o.dw, o.dh);
}

// Desenha só os tiles do chão que aparecem na tela.
function desenharChao(esq, topo, dir, base) {
  const c0 = Math.max(0, Math.floor(esq / T));
  const c1 = Math.min(CONFIG.colunas - 1, Math.floor(dir / T));
  const l0 = Math.max(0, Math.floor(topo / T));
  const l1 = Math.min(CONFIG.linhas - 1, Math.floor(base / T));

  const sobra = 1 / zoom;                         // 1 pixel de tela a mais em cada tile: tapa as frestas
  const brilho = Math.floor(tempo * 2);

  for (let l = l0; l <= l1; l++) {
    for (let c = c0; c <= c1; c++) {
      const nome = chao[l][c];
      const [tc, tl] = TILES[nome];
      ctx.drawImage(imgs.mapa, GRADE_X[tc] + 2, GRADE_Y[tl] + 2, LADO_TILE, LADO_TILE,
                    c * T, l * T, T + sobra, T + sobra);

      // uns brilhinhos que piscam na água, só para ela não ficar parada
      if (nome === 'agua' && hash2(c * 3 + brilho, l * 7) < 0.035) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(c * T + 10 + hash2(c, l) * 22, l * T + 14 + hash2(l, c) * 18, 7, 2);
      }
    }
  }
}

// Desenha um quadro [linha, coluna] de uma folha de sprites, com os pés do
// personagem no ponto (x, y). Se "espelhar" for true, vira o desenho ao contrário.
function desenharQuadro(img, quadro, larg, alt, ancoraX, ancoraY, x, y, escala, espelhar) {
  const sx = quadro[1] * larg;
  const sy = quadro[0] * alt;

  if (espelhar) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(-1, 1);                              // escala negativa em X = espelho
    ctx.drawImage(img, sx, sy, larg, alt, -ancoraX * escala, y - ancoraY * escala, larg * escala, alt * escala);
    ctx.restore();
  } else {
    ctx.drawImage(img, sx, sy, larg, alt, x - ancoraX * escala, y - ancoraY * escala, larg * escala, alt * escala);
  }
}

function desenharJogador() {
  const dir = jogador.dir;
  let quadro;
  let espelhar = false;
  let pulinho = 0;

  if (jogador.atacando) {
    quadro = PERS.ataque[jogador.ataqueDir][jogador.ataqueQuadro];
  } else if (jogador.andando) {
    const correndo = jogador.correndo;
    const sequencia = correndo ? PERS.correr[dir] : PERS.andar[dir];
    const tempoPorQuadro = correndo ? PERS.tempoQuadroCorrer : PERS.tempoQuadro[dir];
    quadro = sequencia[Math.floor(jogador.tempoAnim / tempoPorQuadro) % sequencia.length];

    // um pulinho para cima e para baixo, mais forte quando corre
    const velocidadePulo = correndo ? 20 : 12;
    const alturaPulo = correndo ? 2.5 : 1.5;
    pulinho = -Math.abs(Math.sin(jogador.tempoAnim * velocidadePulo)) * alturaPulo;
  } else {
    quadro = PERS.parado[dir];
  }

  if (quadro[2]) espelhar = true;      // alguns quadros pedem para serem espelhados

  desenharSombra(jogador.x, jogador.y, 13);
  desenharQuadro(imgs.personagem, quadro, PERS.celulaL, PERS.celulaA, PERS.ancoraX, PERS.ancoraY,
                 jogador.x, jogador.y + pulinho + 2, PERS.escala, espelhar);

  // O golpe para cima não tem quadro próprio, então o corte é desenhado por aqui.
  const noMeioDoGolpe = jogador.ataqueQuadro >= 1 && jogador.ataqueQuadro <= 2;
  if (jogador.atacando && jogador.ataqueDir === 'cima' && noMeioDoGolpe) {
    desenharCorteCima();
  }
}

// O arco brilhante do golpe de espada para cima.
function desenharCorteCima() {
  const progresso = jogador.ataqueQuadro === 1 ? 0.55 : 1;      // no 1º quadro o arco ainda está "abrindo"
  const cx = jogador.x;
  const cy = jogador.y - 26;

  ctx.save();
  ctx.lineCap = 'round';

  // um traço azul-claro mais grosso e, por cima, um branco mais fino: dá o brilho
  ctx.strokeStyle = 'rgba(160, 235, 255, 0.85)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, Math.PI * 1.12, Math.PI * (1.12 + 0.76 * progresso));
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, Math.PI * 1.15, Math.PI * (1.15 + 0.7 * progresso));
  ctx.stroke();

  ctx.restore();
}

// Uma cópia toda branca de um quadro de vírus, usada no "piscar" quando ele apanha.
// Guardamos as que já foram feitas para não recriar a cada quadro.
function quadroBranco(quadro) {
  const chave = quadro[0] + ',' + quadro[1];

  if (!brancos.has(chave)) {
    const C = CELULA_VIRUS;
    const c = document.createElement('canvas');
    c.width = C.l;
    c.height = C.a;
    const x = c.getContext('2d');
    x.drawImage(imgs.virus, quadro[1] * C.l, quadro[0] * C.a, C.l, C.a, 0, 0, C.l, C.a);
    // "source-atop" pinta só onde já existe desenho, então o fundo transparente fica como está
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, c.width, c.height);
    brancos.set(chave, c);
  }
  return brancos.get(chave);
}

function desenharInimigo(virus) {
  const def = INIMIGOS[virus.tipo];
  const C = CELULA_VIRUS;
  const px = virus.x + virus.knockX;
  const py = virus.y + virus.knockY;

  // os que voam ficam um pouco acima do chão e balançam mais
  const flutua = def.voa
    ? -12 + Math.sin(tempo * 3 + virus.fase) * 3
    : Math.sin(tempo * 3 + virus.fase) * 1.2;

  desenharSombra(virus.x, virus.y, def.voa ? 15 : 19);

  // Morrendo: mostra os 3 quadros da explosão, desaparecendo aos poucos.
  if (virus.morrendo) {
    const k = Math.min(2, Math.floor(virus.tMorte / (DURACAO_MORTE / 3)));
    const escala = def.escala * 1.3;
    ctx.globalAlpha = Math.max(0.2, 1 - virus.tMorte / DURACAO_MORTE * 0.7);
    ctx.drawImage(imgs.virus, EXPLOSAO[k][1] * C.l, EXPLOSAO[k][0] * C.a, C.l, C.a,
                  px - C.l * escala / 2, py - 32 - C.a * escala / 2, C.l * escala, C.a * escala);
    ctx.globalAlpha = 1;
    return;
  }

  // O vírus alterna entre dois quadros (uns 3 por segundo).
  let quadro = def.quadros[Math.floor(tempo * 3 + virus.fase) % 2];
  let origem = imgs.virus;
  let sx = quadro[1] * C.l;
  let sy = quadro[0] * C.a;

  if (virus.flash > 0.1) {
    // primeiro instante depois do golpe: pisca todo em branco
    origem = quadroBranco(quadro);
    sx = 0;
    sy = 0;
  } else if (virus.flash > 0) {
    // logo depois: mostra a "cara de dor"
    quadro = def.dano;
    sx = quadro[1] * C.l;
    sy = quadro[0] * C.a;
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

// A barra de vida do vírus: um quadradinho para cada golpe que ele ainda aguenta.
function desenharBarraDeVida(virus) {
  const def = INIMIGOS[virus.tipo];
  const largura = 46, altura = 8;
  const x = Math.round(virus.x + virus.knockX - largura / 2);
  const y = Math.round(virus.y + virus.knockY - 68 + (def.voa ? -12 : 0));

  ctx.fillStyle = '#000';                                   // contorno
  ctx.fillRect(x - 2, y - 2, largura + 4, altura + 4);
  ctx.fillStyle = '#3a1218';                                // fundo (vida que já perdeu)
  ctx.fillRect(x, y, largura, altura);

  // cada pedacinho tem 1 pixel de espaço entre eles
  const pedaco = (largura - (virus.hpMax - 1)) / virus.hpMax;
  ctx.fillStyle = virus.hp <= 2 ? '#ff9a2e' : '#e8433b';    // fica laranja quando está acabando
  for (let i = 0; i < virus.hp; i++) {
    ctx.fillRect(Math.round(x + i * (pedaco + 1)), y + 1, Math.floor(pedaco), altura - 2);
  }
}

// O nome da construção aparece em cima dela quando o jogador está perto.
function desenharNomes() {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '8px "Press Start 2P", "Courier New", monospace';

  for (const item of interativos) {
    if (item.tipo !== 'local') continue;

    const predio = item.predio;
    const centroX = predio.dx + predio.dw / 2;
    const distancia = Math.hypot(centroX - jogador.x, predio.dy + predio.dh / 2 - jogador.y);

    // some devagar conforme o jogador se afasta
    const opacidade = Math.max(0, Math.min(1, (420 - distancia) / 150));
    if (opacidade <= 0) continue;

    const feito = visitados.has(item.id);
    const largura = ctx.measureText(item.rotulo).width + 14;
    const y = predio.dy - 8;

    ctx.globalAlpha = opacidade;
    ctx.fillStyle = 'rgba(21,26,48,0.9)';
    ctx.fillRect(Math.round(centroX - largura / 2), Math.round(y - 9), Math.round(largura), 18);
    ctx.strokeStyle = feito ? '#5fd35f' : '#f4e9c8';        // borda verde = já visitado
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(centroX - largura / 2), Math.round(y - 9), Math.round(largura), 18);
    ctx.fillStyle = feito ? '#5fd35f' : '#f4e9c8';
    ctx.fillText(item.rotulo, centroX, y + 1);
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
    ctx.fillStyle = '#000';                                  // sombrinha preta para dar leitura
    ctx.fillText(t.texto, t.x + 1, t.y + 1);
    ctx.fillStyle = t.cor;
    ctx.fillText(t.texto, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
}


// ---------------------------------------------------------------------------
// 9. Minimapa
// ---------------------------------------------------------------------------
// O minimapa fica no canto direito da tela. Ele mostra o terreno e onde o
// jogador está. As construções NÃO aparecem de graça: só ganham um X depois de
// visitadas, e assim dá para ver quais ainda faltam procurar.
// (Para mostrar todas desde o começo, mude minimapaMostraLocais no dados.js.)

const COR_MINIMAPA = {
  grama: '#5aa83a', gramaDensa: '#4e9a32', areia: '#e2c07a', pedra: '#8b8f9a',
  agua: '#3f8fe0', aguaBordaSul: '#3f8fe0', ponte: '#9a6a3a'
};

// Desenha, uma única vez, o "fundo" do minimapa: o terreno e as árvores.
// Cada tile vira um quadradinho de 2x2 pixels.
function criarMinimapaBase() {
  const c = document.createElement('canvas');
  c.width = CONFIG.colunas * 2;
  c.height = CONFIG.linhas * 2;
  const x = c.getContext('2d');

  for (let l = 0; l < CONFIG.linhas; l++) {
    for (let col = 0; col < CONFIG.colunas; col++) {
      x.fillStyle = COR_MINIMAPA[chao[l][col]];
      x.fillRect(col * 2, l * 2, 2, 2);
    }
  }

  // as árvores viram pontinhos escuros (só as altas, para não encher de ponto)
  x.fillStyle = '#2f6e2a';
  for (const o of estaticos) {
    if (o.img === 'mapa' && o.dh > 120) {
      const px = Math.round((o.dx + o.dw / 2) / T * 2) - 1;
      const py = Math.round((o.dy + o.dh) / T * 2) - 2;
      x.fillRect(px, py, 2, 2);
    }
  }
  return c;
}

// Desenha um X vermelho com contorno escuro (para aparecer em cima de qualquer cor).
function desenharXnoMinimapa(m, cx, cy) {
  const metade = 5;
  m.lineCap = 'round';

  // primeiro o traço escuro e mais grosso, depois o vermelho por cima
  const tracos = [['#151a30', 5], ['#ff4d4d', 2.5]];
  for (const [cor, espessura] of tracos) {
    m.strokeStyle = cor;
    m.lineWidth = espessura;
    m.beginPath();
    m.moveTo(cx - metade, cy - metade);
    m.lineTo(cx + metade, cy + metade);
    m.moveTo(cx + metade, cy - metade);
    m.lineTo(cx - metade, cy + metade);
    m.stroke();
  }
}

function desenharMinimapa() {
  if (estado === 'menu' || estado === 'carregando') return;

  const m = el.minimapa.getContext('2d');
  m.drawImage(mapaMini, 0, 0);

  for (const loc of LOCAIS) {
    const feito = visitados.has(loc.id);
    if (!feito && !CONFIG.minimapaMostraLocais) continue;     // ainda escondida: não mostra

    const predio = loc._predio;
    const x = Math.round(predio.dx / T * 2);
    const y = Math.round((predio.dy + predio.dh * 0.35) / T * 2);
    const larg = Math.round(predio.dw / T * 2);
    const alt = Math.round(predio.dh * 0.65 / T * 2);

    // a silhueta do prédio na cor dele
    m.fillStyle = loc.cor;
    m.fillRect(x, y, larg, alt);

    if (feito) {
      desenharXnoMinimapa(m, x + larg / 2, y + alt / 2);     // visitada: marca com X
    } else {
      m.fillStyle = '#f2b632';                               // (só no modo "mostrar todas")
      m.fillRect(x + larg / 2 - 2, y + alt / 2 - 2, 4, 4);
    }
  }

  // o jogador é um ponto branco que pisca
  if (Math.floor(tempo * 3) % 2 === 0) {
    const jx = Math.round(jogador.x / T * 2);
    const jy = Math.round(jogador.y / T * 2);
    m.fillStyle = '#151a30';
    m.fillRect(jx - 3, jy - 3, 6, 6);
    m.fillStyle = '#ffffff';
    m.fillRect(jx - 2, jy - 2, 4, 4);
  }
}


// ---------------------------------------------------------------------------
// 10. Painel de informação
// ---------------------------------------------------------------------------
// Abre sozinho quando o vírus de uma construção morre, e também quando o
// jogador lê a placa, abre o baú etc. Mostra todas as informações de uma vez.

function abrirInfo(item, subtitulo) {
  estado = 'info';
  jogador.atacando = false;
  jogador.andando = false;
  toqueAtaque = false;
  soltarJoystick();

  el.infoTitulo.textContent = item.nome;
  el.infoSub.textContent = subtitulo || '';
  el.infoSub.hidden = !subtitulo;
  desenharRetrato(item.retrato);

  // Monta a lista de informações. Usamos textContent (e não innerHTML) para
  // o texto nunca ser interpretado como código.
  el.infoLista.innerHTML = '';
  for (const info of item.itens) {
    const texto = typeof info === 'string' ? info : info.t;
    const tags = (typeof info === 'string' ? null : info.tags) || [];

    const li = document.createElement('li');
    li.className = 'item';

    const marca = document.createElement('span');
    marca.className = 'marca';
    marca.textContent = '▸';

    const conteudo = document.createElement('div');
    conteudo.className = 'conteudo';
    conteudo.textContent = texto;

    // as etiquetinhas (usadas nas skills)
    if (tags.length > 0) {
      const caixa = document.createElement('div');
      caixa.className = 'tags';
      for (const nome of tags) {
        const etiqueta = document.createElement('span');
        etiqueta.className = 'tag';
        etiqueta.textContent = nome;
        caixa.appendChild(etiqueta);
      }
      conteudo.appendChild(caixa);
    }

    li.append(marca, conteudo);
    el.infoLista.appendChild(li);
  }

  // botões de link (projeto, vídeo, GitHub...)
  el.infoLinks.innerHTML = '';
  for (const link of item.links || []) {
    el.infoLinks.appendChild(criarBotaoLink(link));
  }

  el.info.hidden = false;
  el.infoLista.scrollTop = 0;
  el.aviso.hidden = true;
  el.botaoInteragir.hidden = true;
  alvo = null;
  atualizarControlesToque();
}

// Cria um botão <a> que abre o link numa nova aba.
// O "noopener" impede que a página aberta consiga mexer na nossa.
function criarBotaoLink(link) {
  const a = document.createElement('a');
  a.className = 'botao';
  a.href = link.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = link.rotulo + ' ↗';
  return a;
}

function fecharInfo() {
  if (estado !== 'info') return;

  estado = 'jogando';
  el.info.hidden = true;
  jogador.recarga = 0.4;      // uma pausinha, para não dar um golpe sem querer ao fechar com Espaço
  alvo = null;
  atualizarControlesToque();

  // Se já visitou todas as construções, o jogador venceu.
  if (!venceu && visitados.size === LOCAIS.length) mostrarVitoria();
}

// Desenha a miniatura (do prédio ou do objeto) no quadrinho do cabeçalho do painel.
function desenharRetrato(retrato) {
  const c = el.retrato.getContext('2d');
  c.clearRect(0, 0, 64, 64);
  c.imageSmoothingEnabled = true;

  const [sx, sy, sw, sh] = retrato.rect;
  const escala = Math.min(58 / sw, 58 / sh);        // cabe no quadrinho sem distorcer
  const w = sw * escala;
  const h = sh * escala;
  c.drawImage(imgs[retrato.img], sx, sy, sw, sh, (64 - w) / 2, (64 - h) / 2, w, h);
}


// ---------------------------------------------------------------------------
// 11. Pontos, vitória e reinício
// ---------------------------------------------------------------------------

function ganharPontos(quantidade, x, y) {
  pontos += quantidade;
  textoFlutuante(x, y, '+' + quantidade, '#ffe27a');
  atualizarPlacar();
}

// Atualiza os números do canto da tela (pontos e locais visitados).
function atualizarPlacar() {
  el.pontos.textContent = pontos;
  el.contador.textContent = visitados.size + '/' + LOCAIS.length;
}

// Chamada quando o vírus de uma construção termina de se desfazer.
function concluirLocal(loc) {
  const porta = interativos.find(i => i.tipo === 'local' && i.id === loc.id);
  const primeiraVez = !visitados.has(loc.id);

  if (primeiraVez) {
    visitados.add(loc.id);
    ganharPontos(CONFIG.pontosPorLocal, porta.x, porta.y - 70);
    guardarProgresso();
  }

  const subtitulo = primeiraVez
    ? 'Informação desbloqueada! +' + CONFIG.pontosPorLocal + ' pontos'
    : 'Local já visitado';
  abrirInfo(porta, subtitulo);
}

// ----- salvar e carregar o progresso (fica guardado no navegador) -----
function guardarProgresso() {
  const dados = { v: [...visitados], b: [...bonus], p: pontos };
  try {
    localStorage.setItem(CONFIG.chaveArmazenamento, JSON.stringify(dados));
  } catch (erro) {
    // se o navegador não deixar salvar, o jogo continua normalmente
  }
}

function carregarProgresso() {
  visitados = new Set();
  bonus = new Set();
  pontos = 0;

  try {
    const salvo = JSON.parse(localStorage.getItem(CONFIG.chaveArmazenamento) || 'null');
    if (!salvo) return;

    // Só aceitamos ids que ainda existem (caso você tenha apagado alguma construção).
    const idsValidos = new Set(LOCAIS.map(l => l.id));
    visitados = new Set((salvo.v || []).filter(id => idsValidos.has(id)));
    bonus = new Set(salvo.b || []);
    pontos = Number(salvo.p) || 0;
  } catch (erro) {
    // dado salvo estragado: começa do zero
  }
}

function apagarProgresso() {
  try {
    localStorage.removeItem(CONFIG.chaveArmazenamento);
  } catch (erro) { /* tudo bem */ }
}

// ----- vitória -----
function mostrarVitoria() {
  venceu = true;
  estado = 'vitoria';
  vitoriaDesde = performance.now();

  // Já apagamos o progresso salvo: se a pessoa recarregar a página, o jogo começa do zero.
  apagarProgresso();

  el.vitPontuacao.textContent = pontos;

  // o troféu da tela de vitória é o mesmo desenho do troféu do mapa
  const c = el.vitTrofeu.getContext('2d');
  c.clearRect(0, 0, 96, 96);
  c.imageSmoothingEnabled = true;
  const [sx, sy, sw, sh] = SPR.objetos.trofeu;
  const escala = Math.min(90 / sw, 90 / sh);
  c.drawImage(imgs.construcoes, sx, sy, sw, sh,
              (96 - sw * escala) / 2, (96 - sh * escala) / 2, sw * escala, sh * escala);

  // botões de contato (só os que têm endereço preenchido)
  el.vitLinks.innerHTML = '';
  for (const contato of CONFIG.contatos.filter(c2 => c2.url)) {
    el.vitLinks.appendChild(criarBotaoLink(contato));
  }

  el.aviso.hidden = true;
  el.vitoria.hidden = false;
  atualizarControlesToque();
}

// Zera tudo e volta para a tela inicial do jogo, pronto para jogar de novo.
function reiniciarJogo() {
  if (estado !== 'vitoria') return;

  apagarProgresso();
  visitados = new Set();
  bonus = new Set();
  pontos = 0;
  venceu = false;
  alvo = null;
  tremor = 0;

  // o jogador volta para a praça
  Object.assign(jogador, {
    x: INICIO.x, y: INICIO.y, dir: 'baixo',
    andando: false, atacando: false, recarga: 0, tempoAnim: 0
  });

  construirMundo();           // monta o mundo de novo, com todos os vírus de volta
  atualizarPlacar();
  centralizarCamera();

  el.vitoria.hidden = true;
  el.hud.hidden = true;
  el.aviso.hidden = true;
  el.telaInicial.hidden = false;
  estado = 'menu';
  atualizarControlesToque();
  el.botaoIniciar.focus({ preventScroll: true });   // sem rolar a caixa até o botão
}

// Coloca a câmera direto em cima do jogador, sem a animação suave.
function centralizarCamera() {
  camera.x = Math.max(0, Math.min(MUNDO_L - telaL, jogador.x - telaL / 2));
  camera.y = Math.max(0, Math.min(MUNDO_A - telaA, jogador.y - 30 - telaA / 2));
}


// ---------------------------------------------------------------------------
// 12. Botões e toque na interface
// ---------------------------------------------------------------------------

// Os controles de toque (joystick e botões) só aparecem em aparelhos de toque,
// e só enquanto estamos jogando.
function atualizarControlesToque() {
  const jogando = (estado === 'jogando' || estado === 'info');
  el.toque.hidden = !(ehToque && jogando);
  el.instrToque.hidden = !ehToque;
  el.telaCheia.hidden = !(ehToque && jogando && document.documentElement.requestFullscreen);
}

// Chamado no primeiro toque na tela: a partir daí mostramos os controles de toque.
// (Serve também para tablet e notebook com tela de toque, que o CSS não identifica.)
function detectarToque() {
  if (ehToque) return;
  ehToque = true;
  atualizarControlesToque();
  mostrarAviso();
}

// Calcula o vetor do joystick (de -1 a 1) a partir de onde o dedo está.
function moverJoystick(e) {
  const caixa = el.joystick.getBoundingClientRect();
  const centroX = caixa.left + caixa.width / 2;
  const centroY = caixa.top + caixa.height / 2;

  let dx = e.clientX - centroX;
  let dy = e.clientY - centroY;

  // a bolinha não pode sair do círculo
  const maximo = caixa.width * 0.34;
  const distancia = Math.hypot(dx, dy);
  if (distancia > maximo) {
    dx *= maximo / distancia;
    dy *= maximo / distancia;
  }
  el.joystickBotao.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';

  const nx = dx / maximo;
  const ny = dy / maximo;
  if (Math.hypot(nx, ny) < 0.22) {
    // "zona morta": um toque bem no meio não faz o personagem andar sem querer
    joy.x = 0;
    joy.y = 0;
  } else {
    joy.x = nx;
    joy.y = ny;
  }
}

function soltarJoystick() {
  joy.ativo = false;
  joy.id = null;
  joy.x = 0;
  joy.y = 0;
  el.joystickBotao.style.transform = 'translate(0px,0px)';
}

function configurarToque() {
  const base = el.joystick;

  base.addEventListener('pointerdown', e => {
    e.preventDefault();
    joy.ativo = true;
    joy.id = e.pointerId;
    // "capturar" o dedo faz o joystick continuar recebendo os movimentos mesmo
    // quando o dedo sai de cima dele
    try { base.setPointerCapture(e.pointerId); } catch (erro) { /* sem captura, segue assim mesmo */ }
    moverJoystick(e);
  });

  base.addEventListener('pointermove', e => {
    if (joy.ativo && e.pointerId === joy.id) moverJoystick(e);
  });

  for (const evento of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    base.addEventListener(evento, e => {
      if (e.pointerId === joy.id) soltarJoystick();
    });
  }

  // Botão da espada: ao segurar, os golpes se emendam.
  const botaoEspada = el.botaoAtaque;
  botaoEspada.addEventListener('pointerdown', e => {
    e.preventDefault();
    try { botaoEspada.setPointerCapture(e.pointerId); } catch (erro) { /* tudo bem */ }
    botaoEspada.classList.add('pressionado');
    toqueAtaque = true;
    if (estado === 'jogando') iniciarAtaque();
  });
  const soltarEspada = () => {
    toqueAtaque = false;
    botaoEspada.classList.remove('pressionado');
  };
  for (const evento of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    botaoEspada.addEventListener(evento, soltarEspada);
  }

  // Botão "i": ver a informação do que está perto.
  el.botaoInteragir.addEventListener('pointerdown', e => {
    e.preventDefault();
    interagir();
  });

  // Evita o menu de "segurar o dedo" e o zoom por gesto de pinça.
  el.toque.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => {
    // só deixamos rolar o que realmente precisa rolar (painéis com muito texto)
    if (!e.target.closest('#info-lista, #tela-inicial-caixa, #vitoria-caixa')) e.preventDefault();
  }, { passive: false });

  // Primeiro toque em qualquer lugar: liga o "modo toque".
  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') detectarToque();
  }, { passive: true });

  // Com o mouse, clicar no mapa também dá um golpe.
  tela.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button === 0 && estado === 'jogando') iniciarAtaque();
  });

  // Botão de tela cheia (o iPhone não permite, então lá ele nem aparece).
  el.telaCheia.addEventListener('click', e => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
    e.currentTarget.blur();
  });
}

// Os botões de som mostram um risquinho quando o som está desligado.
// Como são dois (tela inicial e placar), a gente atualiza todos de uma vez.
function atualizarBotaoSom() {
  for (const botao of el.botoesSom) {
    botao.classList.toggle('mudo', Som.mudo);
    botao.setAttribute('aria-pressed', Som.mudo ? 'true' : 'false');
    botao.setAttribute('aria-label', Som.mudo ? 'Ligar o som' : 'Desligar o som');
  }
}

function configurarInterface() {
  // painel de informação
  el.infoContinuar.addEventListener('click', e => { fecharInfo(); e.currentTarget.blur(); });
  el.infoFechar.addEventListener('click', e => { fecharInfo(); e.currentTarget.blur(); });

  // tela inicial e tela de vitória
  el.botaoReiniciar.addEventListener('click', e => { reiniciarJogo(); e.currentTarget.blur(); });
  el.botaoIniciar.addEventListener('click', e => { iniciarJogo(); e.currentTarget.blur(); });

  // som
  for (const botao of el.botoesSom) {
    botao.addEventListener('click', e => {
      Som.alternarMudo();
      e.currentTarget.blur();       // sem isso a barra de espaço "apertaria" o botão de novo
    });
  }
  Som.aoMudar = atualizarBotaoSom;
  atualizarBotaoSom();

  configurarToque();

  window.addEventListener('resize', ajustarTela);
  window.addEventListener('orientationchange', () => setTimeout(ajustarTela, 200));
}


// ---------------------------------------------------------------------------
// 13. Início do jogo e loop principal
// ---------------------------------------------------------------------------

// Chamado quando o jogador clica em "Começar a explorar".
// A música de fundo já tentou começar quando a página abriu (veja iniciar()).
// Se o navegador bloqueou, o clique neste botão libera. A chamada abaixo não
// atrapalha se ela já estiver tocando.
function iniciarJogo() {
  if (estado !== 'menu') return;

  estado = 'jogando';
  el.telaInicial.hidden = true;
  el.hud.hidden = false;
  atualizarControlesToque();
  Som.musica('fundo');
}

// Prepara tudo: carrega as imagens, monta o mundo e liga o loop.
function iniciar() {
  // "pointer: coarse" é como o CSS descreve telas de toque (dedo, não mouse)
  ehToque = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  // o minimapa tem 2 pixels por tile
  el.minimapa.width = CONFIG.colunas * 2;
  el.minimapa.height = CONFIG.linhas * 2;

  ajustarTela();
  configurarInterface();
  atualizarControlesToque();

  // A música de fundo tenta começar já na abertura da página, sem precisar clicar.
  // Se o navegador bloquear, o som.js espera o primeiro toque e começa nessa hora.
  Som.musica('fundo');

  carregarTudo()
    .then(() => {
      carregarProgresso();
      construirMundo();
      atualizarPlacar();
      centralizarCamera();

      estado = 'menu';
      el.botaoIniciar.disabled = false;
      el.botaoIniciar.textContent = 'Começar a explorar';
      el.botaoIniciar.focus({ preventScroll: true });   // sem rolar a caixa até o botão
    })
    .catch(erro => {
      // erro.message traz o caminho da imagem que não foi encontrada
      const esperados = Object.values(IMAGENS).map(caminhos => caminhos[0].replace('assets/', ''));
      el.erro.hidden = false;
      el.erro.textContent = 'Não consegui carregar a imagem "' + erro.message + '". ' +
        'Confira se a pasta "assets" está ao lado do game.html e se contém: ' + esperados.join(', ') + '.';
      el.botaoIniciar.textContent = 'Erro ao carregar';
    });

  requestAnimationFrame(quadro);
}

// O loop do jogo. O navegador chama esta função umas 60 vezes por segundo.
// Em cada chamada a gente atualiza a lógica e redesenha a tela.
let ultimoQuadro = performance.now();

function quadro(agora) {
  // "dt" é o tempo que passou desde o quadro anterior, em segundos.
  // O limite de 0,05 evita um pulo gigante quando o usuário volta de outra aba.
  const dt = Math.min(0.05, (agora - ultimoQuadro) / 1000);
  ultimoQuadro = agora;

  if (estado !== 'carregando') {
    atualizar(dt);
    desenhar();
  }
  requestAnimationFrame(quadro);
}

iniciar();
