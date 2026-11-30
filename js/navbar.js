/* NAVBAR — abre e fecha o menu no celular */
(function () {
  const botao = document.getElementById('abrir-menu');
  const menu = document.getElementById('menu-principal');
  if (!botao || !menu) return;

  function definir(aberto) {
    menu.dataset.open = String(aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    botao.textContent = aberto ? 'Fechar menu' : 'Menu';
  }
  botao.addEventListener('click', () => definir(menu.dataset.open !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) definir(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') definir(false); });
})();
