// som.js
//
// Cuida de todos os sons do site: a música de fundo e os efeitos.
// A tela de abertura (index.html) e o jogo (game.html) usam este mesmo arquivo,
// então o botão de ligar/desligar o som funciona igual nas duas páginas.

// Onde está cada arquivo de áudio. As músicas ficam na pasta "musicas".
// Cada som tem uma lista de caminhos: o primeiro é o certo, e o segundo só é
// usado se o primeiro não for encontrado. Se você trocar o nome de algum mp3,
// é só mudar aqui.
const SONS = {
  abertura: ['musicas/abertura.mp3', 'assets/abertura.mp3'],   // música da tela de abertura
  fundo:    ['musicas/fundo.mp3',    'assets/fundo.mp3'],      // música de fundo durante o jogo
  espada:   ['musicas/espada.mp3',   'assets/espada.mp3'],     // golpe de espada
  virus:    ['musicas/virus.mp3',    'assets/virus.mp3']       // vírus morrendo
};

// Volume de cada som, de 0 (mudo) até 1 (máximo).
// A música fica baixinha para não cobrir os efeitos.
const VOLUMES = {
  abertura: 0.5,
  fundo:    0.3,
  espada:   0.6,
  virus:    0.7
};

// Nome usado para lembrar, no navegador, se a pessoa deixou o som desligado.
const CHAVE_MUDO = 'mundo-do-deivao-mudo';

// Cria o objeto Audio de um som. Se o arquivo do primeiro caminho não existir,
// o navegador avisa (evento "error") e a gente troca para o próximo da lista.
function criarAudio(nome) {
  const caminhos = SONS[nome];
  const audio = new Audio(caminhos[0]);
  let proximo = 1;

  audio.addEventListener('error', () => {
    if (proximo < caminhos.length) {
      audio.src = caminhos[proximo++];
      audio.load();
      // se estava para tocar, tenta de novo com o arquivo novo
      if (audio.dataset.tocar === '1') audio.play().catch(() => {});
    }
  });
  return audio;
}

const Som = {
  musicaAtual: null,        // objeto Audio da música que está tocando
  nomeMusica: '',           // qual música é (abertura ou fundo)
  mudo: false,              // som desligado pelo botão?
  esperandoClique: false,   // o navegador bloqueou o autoplay e estamos esperando um clique
  aoMudar: null,            // função opcional chamada quando liga/desliga o som

  // Chamado uma vez, quando a página abre.
  iniciar() {
    try {
      this.mudo = localStorage.getItem(CHAVE_MUDO) === '1';
    } catch (erro) {
      this.mudo = false;    // sem localStorage, começa com som ligado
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
    audio.volume = VOLUMES[nome];
    this.musicaAtual = audio;
    this.nomeMusica = nome;
    this.tocarMusicaAtual();
  },

  // Tenta dar o play na música atual.
  // Os navegadores não deixam tocar som sozinho antes de a pessoa clicar em alguma coisa.
  // Quando isso acontece o play() falha e a gente tenta de novo no primeiro clique/tecla.
  tocarMusicaAtual() {
    const audio = this.musicaAtual;
    if (!audio || this.mudo || document.hidden) return;

    audio.dataset.tocar = '1';
    const promessa = audio.play();
    if (promessa === undefined) return;

    promessa.then(() => {
      this.esperandoClique = false;
      if (this.aoMudar) this.aoMudar();
    }).catch(() => {
      this.esperandoClique = true;
      if (this.aoMudar) this.aoMudar();
      this.esperarInteracao();
    });
  },

  // Fica de olho no primeiro clique, toque ou tecla para liberar a música.
  esperarInteracao() {
    if (this.ouvindo) return;
    this.ouvindo = true;

    const liberar = () => {
      this.ouvindo = false;
      document.removeEventListener('pointerdown', liberar);
      document.removeEventListener('keydown', liberar);
      this.tocarMusicaAtual();
    };
    document.addEventListener('pointerdown', liberar);
    document.addEventListener('keydown', liberar);
  },

  // Toca um efeito curto (espada, vírus...). Cria um Audio novo a cada vez
  // para dois golpes seguidos poderem tocar ao mesmo tempo, um em cima do outro.
  efeito(nome) {
    if (this.mudo || !SONS[nome]) return;      // som desligado, ou nome que não existe na lista lá de cima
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
