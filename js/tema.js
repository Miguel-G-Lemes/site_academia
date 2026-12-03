/* Tema claro ou escuro, escolhido no botão sol/lua do topo. O escuro é o padrão da marca.
   Carregado no <head> (antes do CSS aparecer) para a página já abrir no tema certo, sem piscar.
   A escolha fica guardada neste navegador. */
const TEMA_CHAVE = 'tema';

function temaAtual() {
  return document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro';
}

function aplicarTema(tema) {
  if (tema === 'claro') document.documentElement.dataset.tema = 'claro';
  else delete document.documentElement.dataset.tema;
  const claro = tema === 'claro';
  const texto = claro ? 'Usar tema escuro' : 'Usar tema claro';
  // Há um botão no topo e outro dentro do menu do celular: os dois andam juntos
  document.querySelectorAll('.tema-botao').forEach((botao) => {
    botao.setAttribute('aria-pressed', String(claro));   // pressionado = tema claro ligado
    botao.setAttribute('aria-label', texto);
    botao.title = texto;
  });
}

function alternarTema() {
  const novo = temaAtual() === 'claro' ? 'escuro' : 'claro';
  aplicarTema(novo);
  try { localStorage.setItem(TEMA_CHAVE, novo); } catch (e) { /* navegação privada: vale só nesta página */ }
}

(function temaSalvo() {
  let tema = null;
  try { tema = localStorage.getItem(TEMA_CHAVE); } catch (e) { /* navegação privada */ }
  aplicarTema(tema);
})();
