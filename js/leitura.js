/* LEITURA EM VOZ ALTA
   Hoje usa a voz do navegador (Web Speech API).
   Para trocar pela voz personalizada no futuro, altere apenas a função
   "falarTrecho" (ex.: tocar um MP3 pré-gerado em vez de sintetizar). */
(function () {
  const painel = document.getElementById('painel-acessibilidade');
  if (!painel) return;
  const suportado = 'speechSynthesis' in window;
  let fila = [];

  function avisar(t) { if (window.TSC) window.TSC.avisarAcessibilidade(t); }

  function dividirTexto(texto) {
    const partes = texto.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || [];
    return partes.map((p) => p.trim()).filter(Boolean);
  }

  function falarTrecho(trecho, aoTerminar) {
    const fala = new SpeechSynthesisUtterance(trecho);
    fala.lang = 'pt-BR';
    fala.onend = aoTerminar;
    fala.onerror = aoTerminar;
    window.speechSynthesis.speak(fala);
  }

  function proximo() {
    if (!fila.length) { avisar('Leitura concluída.'); return; }
    falarTrecho(fila.shift(), proximo);
  }

  function iniciar() {
    window.speechSynthesis.cancel();
    fila = dividirTexto(document.getElementById('conteudo').innerText);
    avisar('Lendo a página.');
    proximo();
  }

  painel.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-read]');
    if (!botao) return;
    if (!suportado) { avisar('Seu navegador não tem leitura em voz alta.'); return; }
    const acao = botao.dataset.read;
    if (acao === 'play') iniciar();
    if (acao === 'pause') { window.speechSynthesis.pause(); avisar('Leitura pausada.'); }
    if (acao === 'resume') { window.speechSynthesis.resume(); avisar('Leitura retomada.'); }
    if (acao === 'stop') { fila = []; window.speechSynthesis.cancel(); avisar('Leitura interrompida.'); }
  });
})();
