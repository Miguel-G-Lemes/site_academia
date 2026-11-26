/* Perguntas frequentes em sanfona (elemento details, acessível por teclado) */
(function renderFaq() {
  const lista = document.getElementById('lista-faq');
  if (!lista) return;
  const pagina = document.body.dataset.pagina;                     // cada página mostra só as perguntas dela
  lista.innerHTML = (pagina ? perguntasDaPagina(PERGUNTAS, pagina) : PERGUNTAS).map((p) => `
    <details class="faq__item">
      <summary>${esc(p.pergunta)}</summary>
      <p>${esc(p.resposta)}</p>
    </details>`).join('');
})();
