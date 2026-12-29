// som.js
//
// Cuida de todos os sons do site: a música de fundo e os efeitos.
// A tela de abertura (index.html) e o jogo (game.html) usam este mesmo arquivo,
// então o botão de ligar/desligar o som funciona igual nas duas páginas.

// Onde está cada arquivo de áudio. Todos ficam na pasta "musicas".
//
// Cada som tem uma LISTA de caminhos. O primeiro é o nome certo; os seguintes
// são o mesmo arquivo escrito com letra maiúscula. Isso existe por causa do
// GitHub (e de qualquer servidor Linux): lá "Abertura.mp3" e "abertura.mp3" são
// arquivos DIFERENTES, enquanto no Windows são o mesmo. Assim o jogo funciona
// mesmo que o arquivo tenha sido enviado com a primeira letra maiúscula.
const SONS = {
  abertura: ['musicas/abertura.mp3', 'musicas/Abertura.mp3'], // música da tela de abertura
  fundo: ['musicas/fundo.mp3', 'musicas/Fundo.mp3'], // música de fundo durante o jogo
  espada: ['musicas/espada.mp3', 'musicas/Espada.mp3'], // golpe de espada
  virus: ['musicas/virus.mp3', 'musicas/Virus.mp3'] // vírus morrendo
};

// Volume de cada som, de 0 (mudo) até 1 (máximo).
// A música fica mais baixa para não cobrir os efeitos.
const VOLUMES = {
  abertura: 0.5,
  fundo:    0.3,
  espada:   0.6,
  virus:    0.7
};

// Nome usado para lembrar, no navegador, se a pessoa deixou o som desligado.
const CHAVE_MUDO = 'mundo-do-deivao-mudo';

/**
 * Cria o objeto Audio de um som. Se o arquivo do primeiro caminho não existir
 * (erro 404), o navegador dispara o evento "error" e a gente troca para o
 * próximo caminho da lista.
 */
function criarAudio(nome) {
  const caminhos = SONS[nome];
  const audio = new Audio(caminhos[0]);
  let tentativa = 0;

  audio.addEventListener('error', () => {
    tentativa++;
    if (tentativa >= caminhos.length) return; // acabaram os caminhos: segue sem esse som

    audio.src = caminhos[tentativa];
    audio.load();

    // Se a gente já tinha mandado tocar, toca de novo com o arquivo certo.
    if (audio.dataset.tocar === '1') {
      audio
        .play()
        .then(() => {
          Som.esperandoToque = false;
          if (Som.aoMudar) Som.aoMudar();
        })
        .catch(() => {});
    }
  });
  return audio;
}

const Som = {
  musicaAtual: null,        // objeto Audio da música que está tocando
  nomeMusica: '',           // qual música é (abertura ou fundo)
  mudo: false,              // a pessoa desligou o som pelo botão?
  esperandoToque: false,    // o navegador bloqueou o som e estamos esperando um toque/clique
  ouvindo: false,           // já estamos "de olho" no primeiro toque? (evita registrar duas vezes)
  aoMudar: null,            // função opcional, chamada sempre que algo muda (ligou, desligou, começou a tocar)

  // Roda uma vez, quando a página abre.
  iniciar() {
    try {
      this.mudo = localStorage.getItem(CHAVE_MUDO) === '1';
    } catch (erro) {
      this.mudo = false;    // sem localStorage, começa com o som ligado
    }

    // Se a aba ficar escondida a gente pausa a música, para ela não tocar "no vazio".
    document.addEventListener('visibilitychange', () => {
      if (!this.musicaAtual) return;
      if (document.hidden) this.musicaAtual.pause();
      else this.tocarMusicaAtual();
    });
  },

  // Começa a tocar uma música em loop (a que estava tocando antes é parada).
  musica(nome) {
    if (!SONS[nome]) return;                                    // nome que não existe na lista lá de cima
    if (this.nomeMusica === nome && this.musicaAtual) return;   // já está tocando essa

    if (this.musicaAtual) this.musicaAtual.pause();

    const audio = criarAudio(nome);
    audio.loop = true;
    audio.preload = 'auto';          // já vai baixando o arquivo (a música de abertura é grande)
    audio.volume = VOLUMES[nome];
    this.musicaAtual = audio;
    this.nomeMusica = nome;
    this.tocarMusicaAtual();
  },

  // Tenta dar o play na música atual.
  //
  // IMPORTANTE: os navegadores (principalmente no celular) NÃO deixam uma página
  // tocar som sozinha antes de a pessoa tocar ou clicar em alguma coisa. Isso é
  // uma regra deles, e nenhum site consegue passar por cima.
  // Então a gente faz o seguinte: tenta tocar assim que a página abre (funciona
  // em alguns navegadores) e, se for bloqueado, fica esperando o PRIMEIRO toque,
  // clique ou tecla em qualquer lugar da página e começa a tocar nessa hora.
  tocarMusicaAtual() {
    const audio = this.musicaAtual;
    if (!audio || this.mudo || document.hidden) return;

    audio.dataset.tocar = '1';
    const promessa = audio.play();
    if (promessa === undefined) return; // navegadores muito antigos não devolvem promessa

    promessa
      .then(() => {
        this.esperandoToque = false;
        if (this.aoMudar) this.aoMudar();
      })
      .catch((erro) => {
        // "NotAllowedError" = o navegador bloqueou o som automático. Só nesse caso
        // esperamos o primeiro toque. Outros erros (arquivo não encontrado, por
        // exemplo) são tratados pelo evento "error" do criarAudio.
        if (erro && erro.name !== 'NotAllowedError') return;

        this.esperandoToque = true;
        if (this.aoMudar) this.aoMudar();
        this.esperarPrimeiroToque();
      });
  },

  // Fica de olho no primeiro toque, clique ou tecla para liberar a música.
  //
  // Ouvimos vários eventos de propósito. No computador o navegador libera o som
  // já no "mousedown"; no celular ele só considera que a pessoa "interagiu de
  // verdade" quando o dedo é LEVANTADO (touchend / pointerup / click). Se um
  // evento chegar cedo demais e o navegador ainda recusar, a gente simplesmente
  // volta a esperar o próximo.
  esperarPrimeiroToque() {
    if (this.ouvindo) return;
    this.ouvindo = true;

    const eventos = ['mousedown', 'pointerdown', 'click', 'touchend', 'pointerup', 'keydown'];

    const liberar = () => {
      for (const nome of eventos) document.removeEventListener(nome, liberar, true);
      this.ouvindo = false;
      this.tocarMusicaAtual();      // se ainda for bloqueado, ele volta a esperar sozinho
    };

    // o "true" no final faz o nosso código rodar ANTES dos outros da página,
    // mesmo que algum botão pare a propagação do evento
    for (const nome of eventos) document.addEventListener(nome, liberar, true);
  },

  // Toca um efeito curto (espada, vírus...). Cria um Audio novo a cada vez,
  // para dois golpes seguidos poderem tocar ao mesmo tempo, um em cima do outro.
  efeito(nome) {
    if (this.mudo || !SONS[nome]) return;
    const audio = criarAudio(nome);
    audio.dataset.tocar = '1';
    audio.volume = VOLUMES[nome];
    audio.play().catch(() => { /* se o navegador não deixar, o jogo segue sem o som */ });
  },

  // Liga ou desliga todo o som. Devolve true se ficou mudo.
  alternarMudo() {
    this.mudo = !this.mudo;
    try {
      localStorage.setItem(CHAVE_MUDO, this.mudo ? '1' : '0');
    } catch (erro) { /* tudo bem, só não vai lembrar da escolha */ }

    if (this.mudo) {
      if (this.musicaAtual) this.musicaAtual.pause();
    } else {
      this.tocarMusicaAtual();
    }
    if (this.aoMudar) this.aoMudar();
    return this.mudo;
  }
};

Som.iniciar();
