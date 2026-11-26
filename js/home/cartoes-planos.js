/* Cartões de planos: benefícios, selo "Menor valor por mês", economia e plano que a pessoa já tem (fica apagado) */
function cartaoPlanoHtml(id, p) {
  const economia = PLANOS.mensal.preco * p.meses - p.preco;
  const equivale = p.meses > 1 ? `<p class="plano__equivale">Equivale a ${formatarPreco(p.preco / p.meses)}/mês${economia > 0 ? ` · economia de ${formatarPreco(economia)} no ano` : ''}</p>` : '';
  return `
    <article class="cartao-plano ${p.destaque ? 'cartao-plano--destaque' : ''}" data-plano="${id}">
      ${p.destaque ? '<span class="selo selo--destaque">Menor valor por mês</span>' : ''}
      <h3>${p.nome}</h3>
      <div class="plano__preco">${formatarPreco(p.preco)}<small>${p.periodo}</small></div>
      ${equivale}
      <p class="plano__descricao">${p.descricao}</p>
      <ul class="plano__beneficios">${p.beneficios.map((b) => `<li>${icone('i-check')}${b}</li>`).join('')}</ul>
      <a class="btn ${p.destaque ? '' : 'btn--ghost'} btn--grande" href="assinar.html?plano=${id}">Assinar plano ${p.nome.toLowerCase()}</a>
    </article>`;
}

function apagarPlanosAtivos(ativos) {
  ativos.forEach((id) => {
    const cartao = document.querySelector(`[data-plano="${id}"]`);
    if (!cartao) return;
    cartao.classList.add('cartao-plano--indisponivel');
    const botao = cartao.querySelector('.btn');
    botao.textContent = 'Você já tem este plano';
    botao.removeAttribute('href');
    botao.setAttribute('aria-disabled', 'true');
    botao.classList.add('btn--desativado');
  });
}

(function renderPlanos() {
  const lista = document.getElementById('lista-planos');
  if (!lista) return;
  lista.innerHTML = Object.entries(PLANOS).map(([id, p]) => cartaoPlanoHtml(id, p)).join('');
  tiposDePlanoAtivos().then(apagarPlanosAtivos);
})();
