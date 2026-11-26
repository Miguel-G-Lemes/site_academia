/* Painel, Relatórios > "Alunos e planos": filtros, indicadores e lista de alunos ordenável e paginada.
   Os dados vêm do banco (students e student_plans); a filtragem é feita aqui, sobre os dados já carregados,
   e os indicadores são contados a partir da mesma lista que aparece na tabela.
   Cálculos em relatorios-alunos-calculo.js. */
const relAlunos = {
  linhas: null,                 // alunos carregados do banco (já com a situação de hoje)
  filtros: null,
  ordem: { coluna: 'nome', crescente: true },
  pagina: 1,
  pedido: 0,
  resultado: [],                // lista filtrada e ordenada (tabela, indicadores e planilha)
};

const filtrosPadraoAlunos = () => ({
  periodo: { inicio: `${hoje().slice(0, 8)}01`, fim: hoje() },
  modalidades: [], situacao: 'todos', financeiro: 'todos', soMovimento: false,
});

const COLUNAS_ALUNOS = [
  ['nome', 'Aluno'], ['situacao', 'Situação'], ['financeiro', 'Mensalidade'], ['plano', 'Plano'],
  ['vencimento', 'Vencimento'], ['modalidades', 'Modalidades'], ['cadastro', 'Cadastro'], [null, 'No período'],
];
const SELO_FINANCEIRO = { em_dia: 'ativo', pendente: 'prox', sem_plano: 'selo--lotado' };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function filtrosAlunosHtml(f) {
  const radio = (nome, valor, texto, atual) => `
    <label class="opcao"><input type="radio" name="${nome}" value="${valor}" ${atual === valor ? 'checked' : ''}><span class="opcao__corpo">${texto}</span></label>`;
  return `
    <form class="filtros-rel" id="filtros-alunos" novalidate>
      <fieldset class="filtros-rel__grupo">
        <legend>Período</legend>
        <div class="filtros-rel__datas">
          <label>De <input type="date" id="fa-inicio" value="${f.periodo.inicio}" max="${hoje()}" required></label>
          <label>Até <input type="date" id="fa-fim" value="${f.periodo.fim}" max="${hoje()}" required></label>
        </div>
      </fieldset>
      <fieldset class="filtros-rel__grupo">
        <legend>Situação do aluno</legend>
        <div class="opcoes">${radio('fa-situacao', 'todos', 'Todos', f.situacao)}${radio('fa-situacao', 'ativos', 'Ativos', f.situacao)}${radio('fa-situacao', 'inativos', 'Inativos', f.situacao)}</div>
      </fieldset>
      <fieldset class="filtros-rel__grupo">
        <legend>Mensalidade</legend>
        <div class="opcoes">${radio('fa-financeiro', 'todos', 'Todas', f.financeiro)}${radio('fa-financeiro', 'em_dia', 'Em dia', f.financeiro)}${radio('fa-financeiro', 'pendente', 'Pendente', f.financeiro)}</div>
      </fieldset>
      <fieldset class="filtros-rel__grupo filtros-rel__grupo--largo">
        <legend>Modalidades <small>(nenhuma marcada = todas)</small></legend>
        <div class="opcoes">
          ${Object.entries(MODALIDADES).map(([id, nome]) => `<label class="opcao"><input type="checkbox" name="fa-modalidade" value="${id}" ${f.modalidades.includes(id) ? 'checked' : ''}><span class="opcao__corpo">${esc(nome)}</span></label>`).join('')}
        </div>
      </fieldset>
      <label class="filtros-rel__marcar"><input type="checkbox" id="fa-movimento" ${f.soMovimento ? 'checked' : ''}> Só quem se matriculou ou cancelou no período</label>
      <p class="erro filtros-rel__erro" id="fa-erro" role="alert" hidden></p>
      <div class="filtros-rel__acoes">
        <button class="btn btn--pequeno" type="submit">Aplicar filtros</button>
        <button class="btn btn--ghost btn--pequeno" type="button" id="fa-limpar">Limpar filtros</button>
        <button class="btn btn--ghost btn--pequeno" type="button" id="fa-atualizar">Atualizar dados</button>
      </div>
    </form>
    <div id="fa-resultado"></div>`;
}

// Lê o formulário; devolve null (e mostra o erro) se o período não fizer sentido
function lerFiltrosAlunos() {
  const inicio = document.getElementById('fa-inicio').value;
  const fim = document.getElementById('fa-fim').value;
  const erro = document.getElementById('fa-erro');
  const problema = !inicio || !fim ? 'Preencha a data inicial e a data final.' : inicio > fim ? 'A data inicial precisa ser antes da data final.' : '';
  erro.textContent = problema;
  erro.hidden = !problema;
  if (problema) return null;
  const marcado = (nome) => document.querySelector(`[name=${nome}]:checked`).value;
  return {
    periodo: { inicio, fim },
    modalidades: [...document.querySelectorAll('[name=fa-modalidade]:checked')].map((c) => c.value),
    situacao: marcado('fa-situacao'),
    financeiro: marcado('fa-financeiro'),
    soMovimento: document.getElementById('fa-movimento').checked,
  };
}

function textoDosFiltros(f) {
  const partes = [`de ${formatarData(f.periodo.inicio)} a ${formatarData(f.periodo.fim)}`];
  if (f.modalidades.length) partes.push(f.modalidades.map((id) => MODALIDADES[id]).join(', '));
  if (f.situacao !== 'todos') partes.push(f.situacao === 'ativos' ? 'só ativos' : 'só inativos');
  if (f.financeiro !== 'todos') partes.push(`mensalidade ${SITUACAO_FINANCEIRA[f.financeiro].toLowerCase()}`);
  if (f.soMovimento) partes.push('com matrícula ou cancelamento no período');
  return partes.join('; ');
}

function mensalidadesHtml(ind) {
  const partes = [['em_dia', ind.emDia], ['pendente', ind.pendentes], ['sem_plano', ind.semPlano]];
  const total = Math.max(1, ind.total);
  return `
    <div class="mensalidades" role="img" aria-label="${partes.map(([k, n]) => `${SITUACAO_FINANCEIRA[k]}: ${n}`).join(', ')}">
      ${partes.map(([k, n]) => (n ? `<span class="mensalidades__parte mensalidades__parte--${k}" style="flex-grow:${n}"></span>` : '')).join('')}
    </div>
    <ul class="mensalidades__legenda">
      ${partes.map(([k, n]) => `<li><span class="mensalidades__cor mensalidades__cor--${k}"></span>${SITUACAO_FINANCEIRA[k]}<strong>${n}</strong><small>${Math.round((n / total) * 100)}%</small></li>`).join('')}
    </ul>
    <p class="bloco__nota">Em dia: plano ativo que ainda não venceu. Pendente: plano esperando pagamento ou vencido sem renovação.</p>`;
}

function indicadoresAlunosHtml(ind, filtros) {
  const maior = Math.max(1, ...ind.porModalidade.map((m) => m.alunos));
  const saldo = ind.matriculas - ind.cancelamentos;
  return `
    <div class="cards cards--destaque">
      ${cartao(ind.total, 'Alunos cadastrados', '', 'Com os filtros aplicados')}
      ${cartao(ind.ativos, 'Alunos ativos', 'ok')}
      ${cartao(ind.inativos, 'Alunos inativos')}
      ${cartao(ind.pendentes, 'Pagamento pendente', ind.pendentes ? 'alerta' : '', `${ind.emDia} em dia`)}
    </div>
    <div class="rel-alunos__grade">
      <section class="bloco">
        <h3>No período</h3>
        <p class="bloco__nota">${formatarData(filtros.periodo.inicio)} a ${formatarData(filtros.periodo.fim)}. Novas matrículas são planos iniciados no período; saldo é matrículas menos cancelamentos.</p>
        <div class="cards cards--compactos">
          ${cartao(ind.matriculas, 'Novas matrículas')}
          ${cartao(ind.cancelamentos, 'Cancelamentos', ind.cancelamentos ? 'erro' : '')}
          ${cartao(ind.novosCadastros, 'Novos cadastros')}
          ${cartao(saldo > 0 ? `+${saldo}` : saldo, 'Saldo', saldo < 0 ? 'erro' : saldo > 0 ? 'ok' : '')}
        </div>
      </section>
      <section class="bloco">
        <h3>Situação das mensalidades</h3>
        ${mensalidadesHtml(ind)}
      </section>
    </div>
    <section class="bloco">
      <h3>Alunos por modalidade</h3>
      <p class="bloco__nota">Quem faz mais de uma modalidade conta em cada uma delas.</p>
      <ul class="barras">
        ${ind.porModalidade.map((m) => `
          <li><span>${esc(MODALIDADES[m.id])}</span>
            <span class="barras__trilho"><span class="barras__valor" style="width:${Math.round((m.alunos / maior) * 100)}%"></span></span>
            <strong>${m.alunos}</strong></li>`).join('')}
      </ul>
    </section>
    <section class="bloco" id="fa-lista"></section>`;
}

function movimentoTexto(l) {
  const partes = [];
  if (l.matriculas) partes.push(plural(l.matriculas, 'matrícula', 'matrículas'));
  if (l.cancelamentos) partes.push(plural(l.cancelamentos, 'cancelamento', 'cancelamentos'));
  return partes.join(', ') || '–';
}

function tabelaAlunosHtml() {
  const { coluna, crescente } = relAlunos.ordem;
  const pagina = paginaDe(relAlunos.resultado, relAlunos.pagina);
  relAlunos.pagina = pagina.atual;
  const cabecalho = COLUNAS_ALUNOS.map(([chave, titulo]) => {
    if (!chave) return `<th scope="col">${titulo}</th>`;
    const ativa = chave === coluna;
    return `<th scope="col" ${ativa ? `aria-sort="${crescente ? 'ascending' : 'descending'}"` : ''}>
      <button type="button" class="ordenar ${ativa ? 'ordenar--ativa' : ''}" data-ordenar="${chave}">${titulo}${icone('i-chevron')}</button></th>`;
  }).join('');
  const linhas = pagina.itens.map((l) => `
    <tr>
      <td data-rotulo="Aluno"><strong>${esc(l.nome)}</strong>${l.telefone ? `<small>${esc(l.telefone)}</small>` : ''}</td>
      <td data-rotulo="Situação"><span class="selo ${l.ativo ? 'ativo' : 'selo--lotado'}">${l.ativo ? 'Ativo' : 'Inativo'}</span></td>
      <td data-rotulo="Mensalidade"><span class="selo ${SELO_FINANCEIRO[l.financeiro]}">${SITUACAO_FINANCEIRA[l.financeiro]}</span></td>
      <td data-rotulo="Plano">${l.plano ? (l.plano === 'anual' ? 'Anual' : 'Mensal') : '–'}</td>
      <td data-rotulo="Vencimento" class="num">${l.vencimento ? formatarData(l.vencimento) : '–'}</td>
      <td data-rotulo="Modalidades">${l.modalidades.map((id) => esc(MODALIDADES[id] || id)).join(', ') || '–'}</td>
      <td data-rotulo="Cadastro" class="num">${l.cadastro ? formatarData(l.cadastro) : '–'}</td>
      <td data-rotulo="No período">${movimentoTexto(l)}</td>
    </tr>`).join('');
  return `
    <div class="bloco__cabeca">
      <h3>Lista de alunos</h3>
      <button type="button" class="btn btn--ghost btn--pequeno" id="fa-planilha" ${relAlunos.resultado.length ? '' : 'disabled'}>Baixar planilha</button>
    </div>
    ${relAlunos.resultado.length ? `
      <div class="tabela tabela--rel"><table>
        <caption class="sr-only">Alunos do relatório, ordenados por ${COLUNAS_ALUNOS.find(([c]) => c === coluna)[1].toLowerCase()}</caption>
        <thead><tr>${cabecalho}</tr></thead>
        <tbody>${linhas}</tbody>
      </table></div>
      <nav class="paginacao" aria-label="Páginas da lista">
        <span>Mostrando ${pagina.de}–${pagina.ate} de ${relAlunos.resultado.length}</span>
        <div class="paginacao__botoes">
          <button type="button" class="btn btn--ghost btn--pequeno" data-pagina="${pagina.atual - 1}" ${pagina.atual === 1 ? 'disabled' : ''}>Anterior</button>
          <span aria-current="page" tabindex="-1">Página ${pagina.atual} de ${pagina.paginas}</span>
          <button type="button" class="btn btn--ghost btn--pequeno" data-pagina="${pagina.atual + 1}" ${pagina.atual === pagina.paginas ? 'disabled' : ''}>Próxima</button>
        </div>
      </nav>`
    : vazioHtml('Nenhum aluno com esses filtros. Tente outro período ou clique em Limpar filtros.')}`;
}

function desenharListaAlunos(focar) {
  const lista = document.getElementById('fa-lista');
  if (!lista) return;
  lista.innerHTML = tabelaAlunosHtml();
  if (focar) {
    const alvo = lista.querySelector(focar);
    if (alvo) alvo.focus();
  }
}

// Aplica os filtros sobre os dados carregados e redesenha indicadores e lista
function aplicarFiltrosAlunos() {
  const { linhas, filtros, ordem } = relAlunos;
  const filtradas = filtrarAlunos(linhas, filtros);
  relAlunos.resultado = ordenarAlunos(filtradas, ordem.coluna, ordem.crescente);
  relAlunos.pagina = 1;
  const ind = indicadoresDeAlunos(filtradas, filtros.periodo, Object.keys(MODALIDADES));
  document.getElementById('fa-resultado').innerHTML = `
    <p class="filtros-rel__resumo" role="status">${plural(ind.total, 'aluno', 'alunos')} ${esc(textoDosFiltros(filtros))}</p>
    ${indicadoresAlunosHtml(ind, filtros)}`;
  desenharListaAlunos();
}

async function carregarAlunosDoRelatorio() {
  const numero = ++relAlunos.pedido;
  const area = document.getElementById('fa-resultado');
  area.innerHTML = '<p class="carregando">Carregando alunos e planos...</p>';
  const [alunos, planos] = await Promise.all([
    buscarTodos(() => sb.from('students').select('id,name,phone,email,active,created_at').order('id')),
    buscarTodos(() => sb.from('student_plans').select('id,student_id,kind,status,start_date,end_date,canceled_at,modality_ids').order('id')),
  ]);
  if (numero !== relAlunos.pedido || !document.getElementById('fa-resultado')) return;   // saiu da aba ou pediu de novo
  relAlunos.linhas = linhasDeAlunos(alunos, planos, hoje());
  aplicarFiltrosAlunos();
}

function baixarPlanilhaAlunos() {
  const cabecalho = ['Aluno', 'Telefone', 'E-mail', 'Situação', 'Mensalidade', 'Plano', 'Vencimento', 'Modalidades', 'Cadastro', 'Matrículas no período', 'Cancelamentos no período'];
  const linhas = relAlunos.resultado.map((l) => [
    l.nome, l.telefone, l.email, l.ativo ? 'Ativo' : 'Inativo', SITUACAO_FINANCEIRA[l.financeiro],
    l.plano ? (l.plano === 'anual' ? 'Anual' : 'Mensal') : '', l.vencimento ? formatarData(l.vencimento) : '',
    l.modalidades.map((id) => MODALIDADES[id] || id).join(', '), l.cadastro ? formatarData(l.cadastro) : '', l.matriculas, l.cancelamentos,
  ]);
  const csv = [cabecalho, ...linhas].map((linha) => linha.map(celulaCsv).join(';')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  link.download = `alunos-${relAlunos.filtros.periodo.inicio}-a-${relAlunos.filtros.periodo.fim}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function erroNoRelatorioAlunos(erro) {
  const area = document.getElementById('fa-resultado');
  if (area) area.innerHTML = `<p class="erro">Erro ao carregar o relatório: ${esc(erro.message)}. Clique em Atualizar dados para tentar de novo.</p>`;
}

async function renderRelatorioAlunos(area) {
  if (!relAlunos.filtros) relAlunos.filtros = filtrosPadraoAlunos();
  area.innerHTML = filtrosAlunosHtml(relAlunos.filtros);
  const form = document.getElementById('filtros-alunos');

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const filtros = lerFiltrosAlunos();
    if (!filtros || !relAlunos.linhas) return;
    relAlunos.filtros = filtros;
    aplicarFiltrosAlunos();
  });
  document.getElementById('fa-limpar').addEventListener('click', () => {
    relAlunos.filtros = filtrosPadraoAlunos();
    relAlunos.ordem = { coluna: 'nome', crescente: true };
    renderRelatorioAlunos(area).catch(erroNoRelatorioAlunos);
  });
  document.getElementById('fa-atualizar').addEventListener('click', () => {
    const filtros = lerFiltrosAlunos();
    if (filtros) relAlunos.filtros = filtros;
    carregarAlunosDoRelatorio().catch(erroNoRelatorioAlunos);
  });

  // Ordenar, paginar e baixar: um ouvinte só, na área de resultados
  document.getElementById('fa-resultado').addEventListener('click', (evento) => {
    const ordenar = evento.target.closest('[data-ordenar]');
    if (ordenar) {
      const coluna = ordenar.dataset.ordenar;
      relAlunos.ordem = { coluna, crescente: relAlunos.ordem.coluna === coluna ? !relAlunos.ordem.crescente : true };
      relAlunos.resultado = ordenarAlunos(relAlunos.resultado, coluna, relAlunos.ordem.crescente);
      relAlunos.pagina = 1;
      return desenharListaAlunos(`[data-ordenar="${coluna}"]`);
    }
    const pagina = evento.target.closest('[data-pagina]');
    if (pagina && !pagina.disabled) {
      relAlunos.pagina = Number(pagina.dataset.pagina);
      desenharListaAlunos('.paginacao [aria-current]');
      return document.getElementById('fa-lista').scrollIntoView({ block: 'start' });
    }
    if (evento.target.closest('#fa-planilha')) baixarPlanilhaAlunos();
  });

  if (relAlunos.linhas) aplicarFiltrosAlunos();      // voltou para a aba: usa o que já carregou
  else await carregarAlunosDoRelatorio();
}
