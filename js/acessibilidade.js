/* ACESSIBILIDADE — painel, ajustes visuais e persistência (localStorage) */
(function () {
  const CHAVE = 'tsc-acessibilidade';
  const PADRAO = { scale: 1, dark: false, contrast: false, readable: false, letter: 0, line: 0, motion: false, targets: false };
  const raiz = document.documentElement;
  const painel = document.getElementById('painel-acessibilidade');
  const abrir = document.getElementById('abrir-acessibilidade');
  const fechar = document.getElementById('fechar-acessibilidade');
  let ultimoFoco = null;

  function carregar() {
    try { return Object.assign({}, PADRAO, JSON.parse(localStorage.getItem(CHAVE))); }
    catch (e) { return Object.assign({}, PADRAO); }
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(config)); } catch (e) { /* sem armazenamento */ } }

  let config = carregar();

  function aplicar() {
    raiz.style.setProperty('--font-scale', config.scale);
    raiz.dataset.theme = config.contrast ? 'contrast' : (config.dark ? 'dark' : 'light');
    raiz.dataset.font = config.readable ? 'readable' : 'default';
    raiz.dataset.letter = config.letter;
    raiz.dataset.line = config.line;
    raiz.dataset.motion = config.motion ? 'reduce' : 'full';
    raiz.dataset.targets = config.targets ? 'large' : 'default';
    painel.querySelectorAll('[data-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(!!config[b.dataset.toggle])));
    painel.querySelectorAll('[data-level]').forEach((s) => { s.textContent = config[s.dataset.level]; });
  }

  function avisar(texto) { document.getElementById('a11y-status').textContent = texto; }

  function abrirPainel() {
    ultimoFoco = document.activeElement;
    painel.hidden = false;
    abrir.setAttribute('aria-expanded', 'true');
    fechar.focus();
  }
  function fecharPainel() {
    painel.hidden = true;
    abrir.setAttribute('aria-expanded', 'false');
    if (ultimoFoco) ultimoFoco.focus();
  }

  painel.addEventListener('click', (e) => {
    const botao = e.target.closest('button');
    if (!botao) return;
    const { action, toggle, cycle } = botao.dataset;
    if (action === 'font-up') config.scale = Math.min(1.6, +(config.scale + 0.1).toFixed(2));
    if (action === 'font-down') config.scale = Math.max(0.9, +(config.scale - 0.1).toFixed(2));
    if (action === 'reset') { config = Object.assign({}, PADRAO); avisar('Configurações restauradas.'); }
    if (toggle) {
      config[toggle] = !config[toggle];
      if (toggle === 'contrast' && config.contrast) config.dark = false;
      if (toggle === 'dark' && config.dark) config.contrast = false;
    }
    if (cycle) config[cycle] = (config[cycle] + 1) % 3;
    if (action || toggle || cycle) { aplicar(); salvar(); }
  });

  abrir.addEventListener('click', () => (painel.hidden ? abrirPainel() : fecharPainel()));
  fechar.addEventListener('click', fecharPainel);
  document.querySelectorAll('[data-open-a11y]').forEach((b) => b.addEventListener('click', abrirPainel));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !painel.hidden) fecharPainel(); });

  // Permite que outros módulos (ex.: FALABOT) abram o painel
  window.TSC = window.TSC || {};
  window.TSC.abrirAcessibilidade = abrirPainel;
  window.TSC.avisarAcessibilidade = avisar;

  aplicar();
})();
