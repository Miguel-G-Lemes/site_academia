/* Relatório "Alunos e planos": cálculos puros (sem tela e sem banco), testados em testes/relatorios.test.js.
   Não há tabela de pagamentos: a mensalidade sai dos planos.
   - Em dia: tem plano ativo que ainda não venceu.
   - Pendente: não está em dia e tem plano aguardando pagamento ou plano ativo já vencido.
   - Sem plano: nunca teve plano ou só tem planos cancelados.
   Datas no formato AAAA-MM-DD; o período é fechado nas duas pontas. */
const SITUACAO_FINANCEIRA = { em_dia: 'Em dia', pendente: 'Pendente', sem_plano: 'Sem plano' };
const ALUNOS_POR_PAGINA = 25;

const dataLocal = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dentroDoPeriodo = (data, periodo) => !!data && data >= periodo.inicio && data <= periodo.fim;
const temModalidade = (modalidades, escolhidas) => !escolhidas.length || modalidades.some((m) => escolhidas.includes(m));

// Uma linha por aluno: situação de hoje e os planos dele (para contar matrículas e cancelamentos por período)
function linhasDeAlunos(alunos, planos, dataHoje) {
  const porAluno = new Map(alunos.map((a) => [a.id, []]));
  planos.forEach((p) => { if (porAluno.has(p.student_id)) porAluno.get(p.student_id).push(p); });

  return alunos.map((a) => {
    const seus = porAluno.get(a.id);
    const emDia = seus.filter((p) => p.status === 'ativo' && p.end_date >= dataHoje);
    const abertos = seus.filter((p) => p.status !== 'cancelado');
    const maisRecente = (lista) => lista.slice().sort((x, y) => y.end_date.localeCompare(x.end_date))[0] || null;
    let financeiro = 'sem_plano';
    if (emDia.length) financeiro = 'em_dia';
    else if (abertos.length) financeiro = 'pendente';
    const referencia = maisRecente(emDia) || maisRecente(abertos) || maisRecente(seus);
    const modalidades = emDia.length
      ? [...new Set(emDia.flatMap((p) => p.modality_ids || []))]
      : (referencia ? referencia.modality_ids || [] : []);
    return {
      id: a.id, nome: a.name || '', telefone: a.phone || '', email: a.email || '', ativo: !!a.active,
      cadastro: a.created_at ? dataLocal(a.created_at) : '', financeiro, modalidades,
      plano: referencia ? referencia.kind : '', vencimento: referencia ? referencia.end_date : '', planos: seus,
    };
  });
}

// Matrículas (planos que começaram no período, menos os que ainda esperam pagamento) e cancelamentos do período.
// Com modalidades escolhidas, só contam os planos dessas modalidades.
function movimentoDoAluno(linha, periodo, escolhidas) {
  const planos = linha.planos.filter((p) => temModalidade(p.modality_ids || [], escolhidas));
  return {
    matriculas: planos.filter((p) => p.status !== 'pendente' && dentroDoPeriodo(p.start_date, periodo)).length,
    cancelamentos: planos.filter((p) => dentroDoPeriodo(p.canceled_at, periodo)).length,
  };
}

// filtros: { periodo: {inicio, fim}, modalidades: [], situacao: 'todos'|'ativos'|'inativos', financeiro: 'todos'|'em_dia'|'pendente', soMovimento }
function filtrarAlunos(linhas, filtros) {
  return linhas
    .map((l) => ({ ...l, ...movimentoDoAluno(l, filtros.periodo, filtros.modalidades) }))
    .filter((l) => {
      if (filtros.situacao === 'ativos' && !l.ativo) return false;
      if (filtros.situacao === 'inativos' && l.ativo) return false;
      if (filtros.financeiro !== 'todos' && l.financeiro !== filtros.financeiro) return false;
      if (!temModalidade(l.modalidades, filtros.modalidades)) return false;
      if (filtros.soMovimento && !(l.matriculas || l.cancelamentos)) return false;
      return true;
    });
}

// Indicadores sempre calculados a partir da mesma lista que aparece na tabela
function indicadoresDeAlunos(linhas, periodo, idsModalidades) {
  const conta = (teste) => linhas.filter(teste).length;
  return {
    total: linhas.length,
    ativos: conta((l) => l.ativo),
    inativos: conta((l) => !l.ativo),
    emDia: conta((l) => l.financeiro === 'em_dia'),
    pendentes: conta((l) => l.financeiro === 'pendente'),
    semPlano: conta((l) => l.financeiro === 'sem_plano'),
    novosCadastros: conta((l) => dentroDoPeriodo(l.cadastro, periodo)),
    matriculas: linhas.reduce((s, l) => s + l.matriculas, 0),
    cancelamentos: linhas.reduce((s, l) => s + l.cancelamentos, 0),
    porModalidade: idsModalidades.map((id) => ({ id, alunos: conta((l) => l.modalidades.includes(id)) })),
  };
}

// Ordena por uma coluna; empate fica em ordem de nome
function ordenarAlunos(linhas, coluna, crescente) {
  const valor = (l) => {
    if (coluna === 'situacao') return l.ativo ? 0 : 1;
    if (coluna === 'financeiro') return ['em_dia', 'pendente', 'sem_plano'].indexOf(l.financeiro);
    if (coluna === 'modalidades') return l.modalidades.length;
    return l[coluna] ?? '';
  };
  const sinal = crescente ? 1 : -1;
  return linhas.slice().sort((a, b) => {
    const va = valor(a);
    const vb = valor(b);
    const diferenca = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'pt-BR');
    return diferenca * sinal || a.nome.localeCompare(b.nome, 'pt-BR');
  });
}

function paginaDe(lista, pagina, tamanho = ALUNOS_POR_PAGINA) {
  const paginas = Math.max(1, Math.ceil(lista.length / tamanho));
  const atual = Math.min(Math.max(1, pagina), paginas);
  return { itens: lista.slice((atual - 1) * tamanho, atual * tamanho), atual, paginas, de: lista.length ? (atual - 1) * tamanho + 1 : 0, ate: Math.min(atual * tamanho, lista.length) };
}

if (typeof module !== 'undefined') {
  module.exports = { SITUACAO_FINANCEIRA, ALUNOS_POR_PAGINA, linhasDeAlunos, filtrarAlunos, indicadoresDeAlunos, ordenarAlunos, paginaDe };
}
