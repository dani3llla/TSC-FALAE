/* DEMO — núcleo: perfis, configurações, navegação, varredura, anti-tremor e FALABOT */
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const F = window.FALAE = {
    $, $$,
    ler(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
    aviso(t) { $('#aviso').textContent = t; clearTimeout(F._t); F._t = setTimeout(() => { $('#aviso').textContent = ''; }, 3000); },
    mostrarTela(n) {
      $$('.tela').forEach((s) => { s.hidden = s.id !== 'tela-' + n; });
      $$('[data-tela]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.tela === n)));
      indice = -1;
    }
  };

  /* ---------- Perfis e configurações ---------- */
  const PERFIS = {
    padrao:    { scale: 1,    card: 9,  motion: false, scan: false },
    tea:       { scale: 1,    card: 11, motion: true,  scan: false },
    senior:    { scale: 1.15, card: 10, motion: false, scan: false },
    varredura: { scale: 1.15, card: 11, motion: false, scan: true }
  };
  const PADRAO = Object.assign({ version: 2, profile: 'padrao', theme: 'light', spacing: 1.65, delay: 0, speed: 1.5 }, PERFIS.padrao);
  const salvo = F.ler('falae-cfg', {});
  let cfg = Object.assign({}, PADRAO, salvo);
  if (!salvo.version && salvo.profile === 'senior') Object.assign(cfg, { theme: 'light', scale: 1.15, card: 10 });
  cfg.version = 2;
  const raiz = document.documentElement;
  const CAMPOS = { 'demo-theme': 'theme', 'u-theme': 'theme', 'u-scale': 'scale', 'u-spacing': 'spacing', 'u-card': 'card', 'u-delay': 'delay', 'u-speed': 'speed' };

  function aplicar() {
    raiz.style.setProperty('--font-scale', cfg.scale);
    raiz.style.setProperty('--line-height', cfg.spacing);
    raiz.style.setProperty('--card', cfg.card + 'rem');
    raiz.dataset.theme = cfg.theme;
    raiz.dataset.profile = cfg.profile;
    raiz.dataset.motion = cfg.motion ? 'reduce' : 'full';
    raiz.dataset.scan = cfg.scan ? 'on' : 'off';
    $('#perfil').value = cfg.profile;
    for (const id in CAMPOS) $('#' + id).value = cfg[CAMPOS[id]];
    $('#u-motion').checked = cfg.motion;
    $('#u-scan').checked = cfg.scan;
    $('#o-delay').textContent = cfg.delay;
    F.gravar('falae-cfg', cfg);
    cfg.scan ? iniciarVarredura() : pararVarredura();
  }

  $('#perfil').addEventListener('change', (e) => { Object.assign(cfg, PERFIS[e.target.value], { profile: e.target.value }); aplicar(); F.aviso('Perfil alterado'); });
  for (const id in CAMPOS) {
    $('#' + id).addEventListener(id.includes('theme') ? 'change' : 'input', (e) => {
      cfg[CAMPOS[id]] = id.includes('theme') ? e.target.value : Number(e.target.value);
      aplicar();
    });
  }
  $('#u-motion').addEventListener('change', (e) => { cfg.motion = e.target.checked; aplicar(); });
  $('#u-scan').addEventListener('change', (e) => { cfg.scan = e.target.checked; aplicar(); F.aviso(cfg.scan ? 'Varredura ligada' : 'Varredura desligada'); });
  $('#u-reset').addEventListener('click', () => { cfg = Object.assign({}, PADRAO); aplicar(); F.aviso('Configurações restauradas'); });
  $$('[data-tela]').forEach((b) => b.addEventListener('click', () => F.mostrarTela(b.dataset.tela)));

  /* ---------- Anti-tremor e varredura (captura de cliques) ---------- */
  let ultimo = 0, sintetico = false, indice = -1, timer = null, pausada = false;
  document.addEventListener('click', (e) => {
    if (sintetico) return;
    const agora = Date.now();
    if (cfg.delay && agora - ultimo < cfg.delay) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    ultimo = agora;
    if (cfg.scan && !pausada && !e.target.closest('[data-noscan]')) { e.preventDefault(); e.stopImmediatePropagation(); escolher(); }
  }, true);

  function itens() {
    const q = '.tela:not([hidden]) button, .tela:not([hidden]) summary, .tela:not([hidden]) input:not([type=hidden]), .tela:not([hidden]) select, .demo-nav button, #perfil, #demo-theme, #bot-abrir, #bot-mascote, #bot:not([hidden]) button';
    return $$(q).filter((el) => el.offsetParent !== null && !el.closest('[data-noscan]'));
  }
  function marcar() {
    $$('.scan-cur').forEach((el) => el.classList.remove('scan-cur'));
    const l = itens(); if (!l.length) return;
    indice = (indice + 1) % l.length;
    l[indice].classList.add('scan-cur');
    l[indice].scrollIntoView({ block: 'nearest' });
  }
  function escolher() {
    const el = itens()[indice]; if (!el) return;
    sintetico = true;
    if (el.matches('input:not([type=checkbox]), select')) el.focus(); else el.click();
    sintetico = false;
  }
  function iniciarVarredura() { pararVarredura(); pausada = false; $('#scan-pausa').textContent = 'Pausar varredura'; timer = setInterval(() => { if (!pausada) marcar(); }, cfg.speed * 1000); }
  function pararVarredura() { clearInterval(timer); timer = null; $$('.scan-cur').forEach((el) => el.classList.remove('scan-cur')); }
  $('#scan-pausa').addEventListener('click', () => { pausada = !pausada; $('#scan-pausa').textContent = pausada ? 'Retomar varredura' : 'Pausar varredura'; });
  document.addEventListener('keydown', (e) => {
    if (cfg.scan && !pausada && e.code === 'Space' && !e.target.matches('input:not([type=checkbox]), textarea, select')) { e.preventDefault(); escolher(); }
  });

  /* ---------- FALABOT (respostas prontas) ---------- */
  const AJUDA = {
    'Como montar uma frase?': 'No TALÉM, toque nos cartões em ordem. A frase aparece no topo. Use "Apagar último" ou "Limpar" se errar.',
    'Como usar os cartões?': 'Escolha uma categoria e toque no cartão. Para criar ou excluir cartões, abra "Editar cartões".',
    'Como organizar minha rotina?': 'No AUTONOMIA, adicione atividades por período e toque em "Concluir" quando terminar.',
    'Como ativar a varredura?': 'Em UNIVERSAL, ligue "Varredura automática" ou escolha o perfil Varredura motora. Toque em qualquer lugar ou use a barra de espaço para selecionar.',
    'Como usar o Frente a Frente?': 'No CONECTA, escreva a mensagem e ligue "Frente a frente". Metade da tela fica invertida para a outra pessoa ler.',
    'Como acessar o SOS?': 'O botão SOS fica no topo. Segure por 2 segundos. Solte antes para cancelar.',
    'O que é o Energy Core?': 'É a proposta de captar energia solar, cinética e térmica. Neste protótipo os dados são demonstrativos.'
  };
  const SAUDACAO = 'Olá! Eu sou o FALABOT. Estou aqui para apoiar sua comunicação.';
  const lista = $('#bot-perguntas');
  Object.keys(AJUDA).forEach((p) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--secondary'; b.textContent = p; b.onclick = () => { $('#bot-resp').textContent = AJUDA[p]; }; lista.appendChild(b); });
  let acionadorBot = $('#bot-abrir');

  function atualizarEstadoBot(aberto) {
    $('#bot-abrir').setAttribute('aria-expanded', String(aberto));
    $('#bot-mascote').setAttribute('aria-expanded', String(aberto));
    $('#bot').hidden = !aberto;
  }

  function falarBot(texto) {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') { F.aviso('Seu navegador não tem leitura em voz alta.'); return; }
    window.speechSynthesis.cancel();
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = 'pt-BR';
    window.speechSynthesis.speak(fala);
  }

  function abrirBot(acionador, falarApresentacao) {
    const estavaFechado = $('#bot').hidden;
    acionadorBot = acionador;
    atualizarEstadoBot(true);
    if (estavaFechado) $('#bot-fechar').focus();
    if (falarApresentacao) {
      $('#bot-resp').textContent = SAUDACAO;
      falarBot(SAUDACAO);
    }
  }

  function fecharBot() {
    atualizarEstadoBot(false);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    acionadorBot.focus();
  }

  $('#bot-abrir').addEventListener('click', () => abrirBot($('#bot-abrir'), false));
  $('#bot-mascote').addEventListener('click', () => abrirBot($('#bot-mascote'), true));
  $('#bot-ouvir').addEventListener('click', () => falarBot($('#bot-resp').textContent));
  $('#bot-fechar').addEventListener('click', fecharBot);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#bot').hidden) fecharBot();
  });

  aplicar();
  F.mostrarTela('talem');
})();
