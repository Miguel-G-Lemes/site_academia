/* Painel: avaliações que os assinantes deram para a academia (0 a 5 estrelas, de meia em meia, com comentário).
   Cálculos em relatorios-calculo.js (resumoDeAvaliacoes). */
const textoDaNotaPainel = (nota) => String(nota).replace('.', ',');
const ESTRELA_PAINEL = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.95 6.07 6.68.86-4.9 4.62 1.27 6.63L12 17.43l-6 3.25 1.27-6.63-4.9-4.62 6.68-.86z"/></svg>';

// Cinco estrelas pequenas preenchidas até a nota (meia estrela quando a nota termina em ,5)
function estrelasDaNota(nota) {
  const estrelas = [1, 2, 3, 4, 5].map((n) => {
    const preenche = nota >= n ? 100 : nota >= n - 0.5 ? 50 : 0;
    return `<span class="nota-estrela" style="--preenche:${preenche}%">${ESTRELA_PAINEL}<span class="nota-estrela__cheia">${ESTRELA_PAINEL}</span></span>`;
  }).join('');
  return `<span class="nota-estrelas" role="img" aria-label="Nota ${textoDaNotaPainel(nota)} de 5">${estrelas}</span>`;
}

function avaliacaoHtml(a) {
  const nota = Number(a.rating);
  const ruim = nota <= NOTA_RUIM_MAXIMA;
  const nome = (a.students && a.students.name) || 'Aluno removido';
  return `
    <li class="avaliacao-item ${ruim ? 'avaliacao-item--ruim' : ''}">
      <div class="avaliacao-item__topo">
        <strong>${esc(nome)}</strong>
        <span class="avaliacao-item__nota">${estrelasDaNota(nota)}<b>${textoDaNotaPainel(nota)}</b></span>
        <time datetime="${esc(a.updated_at)}">${new Date(a.updated_at).toLocaleDateString('pt-BR')}</time>
      </div>
      ${a.comment ? `<p>${esc(a.comment)}</p>` : '<p class="avaliacao-item__sem">Sem comentário.</p>'}
    </li>`;
}

async function renderAvaliacoes(filtro = 'todas') {
  const avaliacoes = await buscarTodos(() => sb.from('reviews')
    .select('id,rating,comment,updated_at,students(name)').order('updated_at', { ascending: false }));
  if (telaAtual !== 'avaliacoes') return;                 // trocou de tela enquanto carregava

  const resumo = resumoDeAvaliacoes(avaliacoes);
  const lista = avaliacoes.filter((a) => {
    if (filtro === 'boas') return Number(a.rating) > NOTA_RUIM_MAXIMA;
    if (filtro === 'ruins') return Number(a.rating) <= NOTA_RUIM_MAXIMA;
    return true;
  });
  const maior = Math.max(1, ...resumo.distribuicao.map((d) => d.quantidade));
  const opcaoFiltro = (valor, texto, quantidade) => `
    <label class="opcao"><input type="radio" name="f-avaliacao" value="${valor}" ${filtro === valor ? 'checked' : ''}><span class="opcao__corpo">${texto} (${quantidade})</span></label>`;

  conteudo().innerHTML = `
    <div class="cabeca-tela"><h2>Avaliações dos assinantes</h2></div>
    <div class="cards">
      ${cartao(resumo.media === null ? '–' : textoDaNotaPainel(resumo.media), 'Nota média', '', resumo.total ? 'de 5 estrelas' : 'Ainda sem avaliações')}
      ${cartao(resumo.total, 'Avaliações')}
      ${cartao(resumo.boas, 'Gostaram', 'ok', 'Nota 3 ou mais')}
      ${cartao(resumo.ruins, 'Não gostaram', resumo.ruins ? 'erro' : '', 'Nota até 2,5')}
    </div>
    <div class="avaliacoes-grade">
      <section class="bloco">
        <h3>Quantas em cada nota</h3>
        <ul class="barras barras--notas">
          ${resumo.distribuicao.map((d) => `
            <li><span>${textoDaNotaPainel(d.nota)} ${d.nota === 1 ? 'estrela' : 'estrelas'}</span>
              <span class="barras__trilho"><span class="barras__valor ${d.nota <= NOTA_RUIM_MAXIMA ? 'barras__valor--ruim' : ''}" style="width:${Math.round((d.quantidade / maior) * 100)}%"></span></span>
              <strong>${d.quantidade}</strong></li>`).join('')}
        </ul>
      </section>
      <section class="bloco">
        <div class="barra">
          <h3>Comentários</h3>
          <div class="opcoes" role="radiogroup" aria-label="Filtrar avaliações">
            ${opcaoFiltro('todas', 'Todas', resumo.total)}${opcaoFiltro('boas', 'Gostaram', resumo.boas)}${opcaoFiltro('ruins', 'Não gostaram', resumo.ruins)}
          </div>
        </div>
        <ul class="avaliacoes-lista">${lista.map(avaliacaoHtml).join('') || `<li>${vazioHtml(resumo.total ? 'Nenhuma avaliação neste filtro.' : 'Nenhum assinante avaliou ainda. As notas aparecem aqui assim que chegarem.')}</li>`}</ul>
      </section>
    </div>`;

  document.querySelectorAll('[name=f-avaliacao]').forEach((r) => { r.onchange = () => renderAvaliacoes(r.value).catch(mostrarErro); });
}
