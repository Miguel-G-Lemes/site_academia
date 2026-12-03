/* Monta a estrutura comum das páginas públicas: ícones, cabeçalho, rodapé e itens flutuantes.
   Depende de dados-site.js e de js/layout/*.js */
(function montarLayout() {
  const naHome = ehHome(location.pathname);
  const home = naHome ? '' : 'index.html';                       // prefixo dos links para as seções da home
  const comBarra = document.body.dataset.semBarra === undefined;  // páginas podem desligar a barra do celular

  document.body.dataset.home = home;                             // conta.js usa para montar os links
  document.getElementById('topo').innerHTML = cabecalhoHtml(home, naHome);
  // Botões sol/lua (topo e menu do celular): tema.js (no <head>) já aplicou o tema salvo; aqui só liga o clique e acerta o texto
  if (typeof alternarTema === 'function') {
    document.querySelectorAll('.tema-botao').forEach((b) => b.addEventListener('click', alternarTema));
    aplicarTema(temaAtual());
  } else document.querySelectorAll('.tema-botao').forEach((b) => b.remove());
  document.getElementById('rodape').innerHTML = rodapeHtml(home);
  document.body.insertAdjacentHTML('beforeend', flutuantesHtml(home, comBarra, document.body.dataset.modalidade));
  if (comBarra) document.body.classList.add('com-barra-mobile');
  ligarBarraRolagem();

  // Menu em telas menores: tela cheia. Abre pelo botão; fecha pelo botão, por Esc ou ao escolher um link.
  // Aberto, o resto da página fica inerte e o foco circula só pelo topo.
  const cabecalho = document.getElementById('topo');
  const botao = cabecalho.querySelector('.topo__menu-botao');
  const fora = () => [...document.body.children].filter((el) => el !== cabecalho && el.tagName !== 'SCRIPT');
  function alternarMenu(aberto, devolverFoco) {
    cabecalho.classList.toggle('topo--aberto', aberto);
    document.body.classList.toggle('menu-aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    fora().forEach((el) => { if (aberto) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
    if (aberto) cabecalho.querySelector('.menu a').focus();
    else if (devolverFoco) botao.focus();
  }
  botao.addEventListener('click', () => alternarMenu(!cabecalho.classList.contains('topo--aberto'), true));
  cabecalho.querySelectorAll('.menu a').forEach((link) => link.addEventListener('click', () => alternarMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (!cabecalho.classList.contains('topo--aberto')) return;
    if (e.key === 'Escape') return alternarMenu(false, true);
    if (e.key !== 'Tab') return;
    const itens = [...cabecalho.querySelectorAll('a[href], button')].filter((el) => el.offsetParent !== null);
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  });
  // Ao voltar para a tela larga com o menu aberto, ele fecha
  matchMedia('(min-width: 1201px)').addEventListener('change', (e) => { if (e.matches) alternarMenu(false); });
})();
