/* TALÉM — prancha CAA, construtor de frases e editor de cartões */
(function () {
  const F = window.FALAE, $ = F.$;
  const BASE = {
    Necessidades: [['💧', 'Água'], ['🍽️', 'Comida'], ['🚻', 'Banheiro'], ['😴', 'Dormir'], ['🛁', 'Banho'], ['🤝', 'Ajuda']],
    Emoções: [['😊', 'Feliz'], ['😢', 'Triste'], ['😠', 'Bravo'], ['😨', 'Medo'], ['😌', 'Calmo'], ['❤️', 'Amo você']],
    Rotina: [['🏠', 'Casa'], ['🏫', 'Escola'], ['🚌', 'Passear'], ['🎮', 'Brincar'], ['📺', 'Assistir'], ['🎵', 'Música']],
    Social: [['👋', 'Oi'], ['🙏', 'Obrigado'], ['👍', 'Sim'], ['👎', 'Não'], ['⏳', 'Espere'], ['🔁', 'Repita']],
    Saúde: [['🤕', 'Dor'], ['🌡️', 'Febre'], ['💊', 'Remédio'], ['🥵', 'Calor'], ['🥶', 'Frio'], ['🩺', 'Médico']]
  };
  let cartoes = F.ler('falae-cartoes', BASE);
  let atual = Object.keys(cartoes)[0];
  let frase = [];

  function desenharFrase() {
    const el = $('#frase-chips');
    el.innerHTML = '';
    if (!frase.length) { const v = document.createElement('span'); v.className = 'frase__vazia'; v.textContent = 'Toque nos cartões para montar a frase'; el.appendChild(v); return; }
    frase.forEach((t) => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = t; el.appendChild(c); });
  }
  function desenharCats() {
    const box = $('#cats'); box.innerHTML = '';
    Object.keys(cartoes).forEach((nome) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn--secondary'; b.textContent = nome;
      b.setAttribute('aria-pressed', String(nome === atual));
      b.onclick = () => { atual = nome; desenharCats(); desenharCartoes(); };
      box.appendChild(b);
    });
  }
  function desenharCartoes() {
    const box = $('#cartoes'); box.innerHTML = '';
    box.classList.toggle('editando', $('#modo-edicao').checked);
    cartoes[atual].forEach(([icone, texto], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cartao';
      b.innerHTML = '<span class="cartao__icone" aria-hidden="true"></span><span></span>';
      b.children[0].textContent = icone; b.children[1].textContent = texto;
      b.onclick = () => {
        if ($('#modo-edicao').checked) {
          if (confirm('Excluir o cartão "' + texto + '"?')) { cartoes[atual].splice(i, 1); F.gravar('falae-cartoes', cartoes); desenharCartoes(); F.aviso('Cartão excluído'); }
          return;
        }
        frase.push(texto); desenharFrase(); F.aviso('Adicionado: ' + texto);
      };
      box.appendChild(b);
    });
  }

  $('#f-apagar').onclick = () => { frase.pop(); desenharFrase(); };
  $('#f-limpar').onclick = () => { frase = []; desenharFrase(); F.aviso('Frase limpa'); };
  $('#f-mostrar').onclick = () => {
    if (!frase.length) { F.aviso('Monte uma frase primeiro'); return; }
    $('#msg').value = frase.join(' ');
    $('#msg').dispatchEvent(new Event('input'));
    F.mostrarTela('conecta');
  };
  $('#modo-edicao').onchange = desenharCartoes;
  $('#form-cartao').onsubmit = (e) => {
    e.preventDefault();
    cartoes[atual].push([$('#c-icone').value || '⭐', $('#c-texto').value.trim()]);
    F.gravar('falae-cartoes', cartoes); e.target.reset(); $('#c-icone').value = '⭐';
    desenharCartoes(); F.aviso('Cartão adicionado em ' + atual);
  };
  desenharFrase(); desenharCats(); desenharCartoes();
})();
