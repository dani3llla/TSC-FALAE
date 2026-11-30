/* AUTONOMIA — agenda visual por período, salva no navegador */
(function () {
  const F = window.FALAE, $ = F.$;
  const PERIODOS = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };
  let tarefas = F.ler('falae-agenda', [
    { id: 1, periodo: 'manha', hora: '08:00', texto: 'Tomar café', feita: false },
    { id: 2, periodo: 'tarde', hora: '14:00', texto: 'Brincar', feita: false },
    { id: 3, periodo: 'noite', hora: '21:00', texto: 'Dormir', feita: false }
  ]);
  const salvar = () => F.gravar('falae-agenda', tarefas);

  function botao(txt, rotulo, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--secondary'; b.textContent = txt; b.setAttribute('aria-label', rotulo); b.onclick = fn; return b; }
  function desenhar() {
    const box = $('#agenda'); box.innerHTML = '';
    Object.keys(PERIODOS).forEach((p) => {
      const sec = document.createElement('section'); sec.className = 'agenda__periodo';
      sec.innerHTML = '<h2></h2><ul></ul>'; sec.firstChild.textContent = PERIODOS[p];
      const ul = sec.lastChild;
      const lista = tarefas.filter((t) => t.periodo === p).sort((a, b) => a.hora.localeCompare(b.hora));
      if (!lista.length) { const li = document.createElement('li'); li.className = 'demo-hint'; li.textContent = 'Nada por aqui.'; ul.appendChild(li); }
      lista.forEach((t) => {
        const li = document.createElement('li'); li.className = 'tarefa' + (t.feita ? ' tarefa--feita' : '');
        const txt = document.createElement('span'); txt.className = 'tarefa__txt'; txt.textContent = t.hora + ' ' + t.texto;
        const ac = document.createElement('span'); ac.className = 'tarefa__acoes';
        ac.append(
          botao(t.feita ? 'Desfazer' : 'Concluir', (t.feita ? 'Desfazer: ' : 'Concluir: ') + t.texto, () => { t.feita = !t.feita; salvar(); desenhar(); F.aviso(t.feita ? 'Atividade concluída' : 'Atividade reaberta'); }),
          botao('Excluir', 'Excluir: ' + t.texto, () => { if (confirm('Excluir "' + t.texto + '"?')) { tarefas = tarefas.filter((x) => x.id !== t.id); salvar(); desenhar(); F.aviso('Atividade excluída'); } })
        );
        li.append(txt, ac); ul.appendChild(li);
      });
      box.appendChild(sec);
    });
  }
  $('#form-tarefa').onsubmit = (e) => {
    e.preventDefault();
    tarefas.push({ id: Date.now(), periodo: $('#t-periodo').value, hora: $('#t-hora').value || '00:00', texto: $('#t-texto').value.trim(), feita: false });
    salvar(); e.target.reset(); $('#t-hora').value = '08:00'; desenhar(); F.aviso('Atividade adicionada');
  };
  desenhar();
})();
