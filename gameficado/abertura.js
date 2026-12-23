// abertura.js
//
// A tela de abertura só precisa de JavaScript para uma coisa: a música.
// (O resto é HTML e CSS puros.) Ele usa o som.js, que precisa ser carregado antes.

const botaoSom = document.getElementById('botao-som');
const dicaSom = document.getElementById('dica-som');

// O botão mostra um risquinho quando o som está desligado, e a dica
// "Clique em qualquer lugar..." aparece se o navegador ainda estiver
// esperando um clique para liberar a música.
function atualizarTela() {
  botaoSom.classList.toggle('mudo', Som.mudo);
  botaoSom.setAttribute('aria-pressed', Som.mudo ? 'true' : 'false');
  botaoSom.setAttribute('aria-label', Som.mudo ? 'Ligar o som' : 'Desligar o som');
  dicaSom.hidden = !(Som.esperandoClique && !Som.mudo);
}

botaoSom.addEventListener('click', () => {
  Som.alternarMudo();
  botaoSom.blur();
});

// o som.js avisa a gente sempre que algo muda (ligou, desligou, começou a tocar)
Som.aoMudar = atualizarTela;

// Tenta tocar a música assim que a página abre. Os navegadores costumam
// bloquear som automático; nesse caso o som.js espera o primeiro clique ou
// toque da pessoa e começa a tocar nessa hora.
Som.musica('abertura');
atualizarTela();
