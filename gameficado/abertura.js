// abertura.js
//
// A tela de abertura só precisa de JavaScript para uma coisa: a música.
// (O resto é HTML e CSS puros.) Ele usa o som.js, que precisa ser carregado antes.

const botaoSom = document.getElementById('botao-som');
const dicaSom = document.getElementById('dica-som');

// O botão mostra um risquinho quando o som está desligado, e a dica
// "Toque em qualquer lugar..." aparece se o navegador bloqueou a música e
// ainda está esperando o primeiro toque para liberar.
function atualizarTela() {
  botaoSom.classList.toggle('mudo', Som.mudo);
  botaoSom.setAttribute('aria-pressed', Som.mudo ? 'true' : 'false');
  botaoSom.setAttribute('aria-label', Som.mudo ? 'Ligar o som' : 'Desligar o som');
  dicaSom.hidden = !(Som.esperandoToque && !Som.mudo);
}

botaoSom.addEventListener('click', () => {
  Som.alternarMudo();
  botaoSom.blur();
});

// o som.js avisa a gente sempre que algo muda (ligou, desligou, começou a tocar)
Som.aoMudar = atualizarTela;

// Tenta tocar a música assim que a página abre, sem a pessoa precisar clicar.
// Os navegadores (principalmente no celular) costumam bloquear som automático;
// quando isso acontece o som.js espera o primeiro toque ou clique em qualquer
// lugar da página e começa a tocar nessa hora. Quem quiser pode desligar no botão.
Som.musica('abertura');
atualizarTela();
