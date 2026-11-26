/* Depoimentos: só os reais de dados-site.js. O primeiro aparece em destaque. Sem nenhum, a seção some. */
(function renderDepoimentos() {
  const lista = document.getElementById('lista-depoimentos');
  if (!lista) return;
  const depoimentos = reais(DEPOIMENTOS);
  if (!depoimentos.length) {
    lista.closest('section').remove();
    return;
  }
  const iniciais = (nome) => nome.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  lista.innerHTML = depoimentos.map((d) => `
    <figure class="depoimento">
      <blockquote>${esc(d.frase)}</blockquote>
      <figcaption>
        <span class="avatar">${d.foto ? `<img src="${esc(d.foto)}" alt="" loading="lazy">` : esc(iniciais(d.nome))}</span>
        <span><strong>${esc(d.nome)}</strong>${d.modalidade ? `<small>${esc(d.modalidade)}</small>` : ''}</span>
      </figcaption>
    </figure>`).join('');
})();
