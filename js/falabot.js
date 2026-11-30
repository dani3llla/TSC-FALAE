/* FALABOT — guia com respostas prontas (não é IA conectada) */
(function () {
  const abrir = document.getElementById('falabot-abrir');
  const janela = document.getElementById('falabot-janela');
  const resposta = document.getElementById('falabot-resposta');
  if (!abrir || !janela) return;

  const RESPOSTAS = {
    falae: 'O FALAÊ é um ecossistema de tecnologia assistiva para ampliar comunicação, autonomia e participação. Há mais na seção "O que é o FALAÊ", na página inicial.',
    pilares: 'São cinco: TALÉM, CONECTA, AUTONOMIA, INFINITO e UNIVERSAL. Eles estão na página inicial, na seção "Os cinco pilares".',
    voz: 'Abra "Acessibilidade" e use "Ouvir página". Você pode pausar, retomar ou parar quando quiser.'
  };

  abrir.addEventListener('click', () => {
    const aberto = janela.hidden;
    janela.hidden = !aberto;
    abrir.setAttribute('aria-expanded', String(aberto));
    if (aberto) janela.querySelector('button').focus();
  });

  janela.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-ajuda]');
    if (!botao) return;
    const chave = botao.dataset.ajuda;
    if (chave === 'acessibilidade') { janela.hidden = true; abrir.setAttribute('aria-expanded', 'false'); window.TSC.abrirAcessibilidade(); return; }
    resposta.textContent = RESPOSTAS[chave];
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !janela.hidden) { janela.hidden = true; abrir.setAttribute('aria-expanded', 'false'); abrir.focus(); }
  });
})();
