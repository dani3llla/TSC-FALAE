/* INFINITO — SOS com pressão contínua de 2 s e ficha médica editável */
(function () {
  const F = window.FALAE, $ = F.$;
  const CAMPOS = ['nome', 'sangue', 'alergias', 'med', 'contato', 'info'];
  const dlg = $('#dlg-sos'), sos = $('#sos');
  const ficha = F.ler('falae-ficha', {});

  function abrirFicha(alerta) {
    CAMPOS.forEach((c) => { $('#m-' + c).value = ficha[c] || ''; });
    $('#sos-titulo').hidden = !alerta;
    dlg.showModal();
  }
  $('#form-ficha').addEventListener('submit', () => { CAMPOS.forEach((c) => { ficha[c] = $('#m-' + c).value; }); F.gravar('falae-ficha', ficha); F.aviso('Ficha médica salva'); });
  $('#abrir-ficha').onclick = () => abrirFicha(false);

  function bipe() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach((t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2); });
    } catch (e) { /* sem áudio */ }
  }

  let inicio = 0, raf = 0;
  function passo() {
    const p = Math.min(1, (performance.now() - inicio) / 2000);
    sos.style.setProperty('--p', p);
    if (p >= 1) { soltar(); bipe(); abrirFicha(true); return; }
    raf = requestAnimationFrame(passo);
  }
  function segurar() { if (raf) return; inicio = performance.now(); raf = requestAnimationFrame(passo); F.aviso('Segure para ativar o SOS'); }
  function soltar() { cancelAnimationFrame(raf); raf = 0; sos.style.setProperty('--p', 0); }
  sos.addEventListener('pointerdown', segurar);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => sos.addEventListener(ev, soltar));
  sos.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); segurar(); } });
  sos.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') soltar(); });
})();
