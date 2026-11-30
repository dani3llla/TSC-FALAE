/* CONECTA — modo frente a frente e legenda ao vivo (SpeechRecognition) */
(function () {
  const F = window.FALAE, $ = F.$;
  const msg = $('#msg');
  function espelhar() { $('#f2f-eu').textContent = msg.value; $('#f2f-outro').textContent = msg.value; }
  msg.addEventListener('input', espelhar);
  $('#f2f-btn').onclick = (e) => {
    const on = !$('#f2f').classList.contains('ativo');
    $('#f2f').classList.toggle('ativo', on);
    e.currentTarget.setAttribute('aria-pressed', String(on));
    e.currentTarget.textContent = on ? 'Frente a frente: desligar' : 'Frente a frente: ligar';
    espelhar();
  };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, ouvindo = false;
  const btn = $('#escuta-btn'), status = $('#escuta-status'), legenda = $('#legenda');
  function parar() { if (rec) rec.stop(); }
  btn.onclick = () => {
    if (!SR) { status.textContent = 'Este navegador não tem reconhecimento de fala. Tente o Chrome ou o Edge.'; return; }
    if (ouvindo) { parar(); return; }
    rec = new SR(); rec.lang = 'pt-BR'; rec.continuous = true; rec.interimResults = true;
    rec.onstart = () => { ouvindo = true; legenda.classList.add('escutando'); btn.textContent = 'Parar escuta'; btn.setAttribute('aria-pressed', 'true'); status.textContent = 'Escutando…'; };
    rec.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '; legenda.textContent = t.trim(); };
    rec.onerror = (e) => { status.textContent = e.error === 'not-allowed' ? 'Permissão do microfone negada. Libere o microfone no navegador.' : 'Erro na escuta: ' + e.error; };
    rec.onend = () => { ouvindo = false; legenda.classList.remove('escutando'); btn.textContent = 'Iniciar escuta'; btn.setAttribute('aria-pressed', 'false'); };
    rec.start();
  };
})();
