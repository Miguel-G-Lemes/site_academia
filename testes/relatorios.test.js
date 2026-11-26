/* Testes dos cálculos dos relatórios do painel e da faixa "aberta agora".
   Rodar a partir da raiz do projeto: node --test testes/relatorios.test.js */
process.env.TZ = 'America/Sao_Paulo';
const test = require('node:test');
const assert = require('node:assert/strict');
const r = require('../js/admin/relatorios-calculo.js');

// Presença no horário local: dia do mês, hora e minuto
const p = (aluno, dia, hora, minuto = 0, saidaMin = null) => {
  const entrada = new Date(2026, 10, dia, hora, minuto);
  const saida = saidaMin === null ? null : new Date(entrada.getTime() + saidaMin * 60000).toISOString();
  return { student_id: aluno, check_in: entrada.toISOString(), check_out: saida };
};

test('intervaloDoPeriodo: dia e mês válidos', () => {
  const dia = r.intervaloDoPeriodo('dia', '2026-11-22');
  assert.equal(r.textoDaData(dia.inicio), '2026-11-22');
  assert.equal(r.textoDaData(dia.fim), '2026-11-23');
  const mes = r.intervaloDoPeriodo('mes', '2026-12');
  assert.equal(r.textoDaData(mes.inicio), '2026-12-01');
  assert.equal(r.textoDaData(mes.fim), '2027-01-01');
});

test('intervaloDoPeriodo: entradas inválidas viram null', () => {
  for (const [tipo, valor] of [['dia', ''], ['dia', '2026-02-31'], ['dia', 'abc'], ['mes', '2026-13'], ['mes', '2026-1'], ['ano', '2026'], ['dia', undefined]]) {
    assert.equal(r.intervaloDoPeriodo(tipo, valor), null, `${tipo} ${valor}`);
  }
});

test('resumoDePresencas: alunos diferentes, entradas e tempo médio', () => {
  const lista = [p('a', 3, 7, 0, 60), p('a', 3, 18, 0, 90), p('b', 3, 18, 30), p('c', 3, 19, 0, 20 * 60)];
  const resumo = r.resumoDePresencas(lista);
  assert.equal(resumo.alunos, 3);
  assert.equal(resumo.visitas, 4);
  assert.equal(resumo.permanenciaMedia, 75);   // 60 e 90; sem saída e 20h ficam de fora
});

test('resumoDePresencas: lista vazia', () => {
  assert.deepEqual(r.resumoDePresencas([]), { alunos: 0, visitas: 0, permanenciaMedia: null });
});

test('permanenciaEmMinutos: saída antes da entrada é ignorada', () => {
  const errada = { student_id: 'a', check_in: '2026-11-03T10:00:00Z', check_out: '2026-11-03T09:00:00Z' };
  assert.equal(r.permanenciaEmMinutos(errada), null);
});

test('chegadasPorHora e horaDePico (empate fica com a mais cedo)', () => {
  const porHora = r.chegadasPorHora([p('a', 3, 7), p('b', 3, 7, 40), p('c', 3, 18), p('d', 3, 18, 10)]);
  assert.equal(porHora.length, 24);
  assert.equal(porHora[7], 2);
  assert.equal(porHora[18], 2);
  assert.deepEqual(r.horaDePico(porHora), { hora: 7, total: 2 });
  assert.equal(r.horaDePico(new Array(24).fill(0)), null);
});

test('alunosPorDia: conta aluno uma vez por dia e ignora outro mês', () => {
  const inicio = new Date(2026, 10, 1);
  const lista = [p('a', 3, 7), p('a', 3, 19), p('b', 3, 8), p('a', 4, 7), { student_id: 'x', check_in: new Date(2026, 11, 1, 8).toISOString() }];
  const porDia = r.alunosPorDia(lista, inicio);
  assert.equal(porDia.length, 30);
  assert.equal(porDia[2].alunos, 2);
  assert.equal(porDia[3].alunos, 1);
  assert.deepEqual(r.diaMaisMovimentado(porDia), { dia: 3, alunos: 2 });
  assert.equal(r.diaMaisMovimentado(r.alunosPorDia([], inicio)), null);
});

test('mapaSemanaHora: segunda na primeira linha', () => {
  const mapa = r.mapaSemanaHora([p('a', 2, 7), p('b', 8, 9)]);   // 02/11/2026 = segunda, 08/11/2026 = domingo
  assert.equal(mapa[0][7], 1);
  assert.equal(mapa[6][9], 1);
});

test('faixaDeHoras: amplia o padrão quando há chegada fora dele', () => {
  const porHora = new Array(24).fill(0);
  assert.deepEqual(r.faixaDeHoras(porHora), [6, 22]);
  porHora[5] = 1; porHora[23] = 2;
  assert.deepEqual(r.faixaDeHoras(porHora), [5, 23]);
});

test('captacaoPorModalidade: experimentais, comparecimento, conversão e assinaturas', () => {
  const intervalo = r.intervaloDoPeriodo('mes', '2026-11');
  const experimentais = [
    { modality_id: 'natacao', status: 'realizada', lead_status: 'plano_contratado', student_id: 's1' },
    { modality_id: 'natacao', status: 'agendada', lead_status: 'aula_agendada', student_id: null },
    { modality_id: 'natacao', status: 'cancelada', lead_status: 'sem_interesse', student_id: null },
    { modality_id: 'pilates', status: 'realizada', lead_status: 'quer_contratar', student_id: null },
  ];
  const planos = [
    { modality_ids: ['natacao', 'musculacao'], start_date: '2026-11-05' },
    { modality_ids: ['natacao'], start_date: '2026-10-31' },
    { modality_ids: ['musculacao'], start_date: '2026-11-30' },
    { modality_ids: null, start_date: '2026-11-10' },
  ];
  const lista = r.captacaoPorModalidade(experimentais, planos, ['natacao', 'pilates', 'musculacao', 'danca'], intervalo);
  const por = Object.fromEntries(lista.map((c) => [c.id, c]));
  assert.deepEqual(por.natacao, { id: 'natacao', agendadas: 2, compareceram: 1, viraramAlunos: 1, assinaturas: 1, conversao: 50 });
  assert.equal(por.pilates.conversao, 0);
  assert.equal(por.musculacao.assinaturas, 2);
  assert.equal(por.danca.conversao, null);
  assert.equal(lista[0].id, 'natacao');   // mais movimento primeiro
});

test('presencaPorModalidade: aluno conta em cada modalidade do plano', () => {
  const planos = [{ student_id: 'a', status: 'ativo', modality_ids: ['natacao', 'musculacao'] }, { student_id: 'b', status: 'ativo', modality_ids: ['natacao'] }];
  const lista = r.presencaPorModalidade([p('a', 3, 7), p('a', 4, 7)], planos, ['natacao', 'musculacao']);
  assert.deepEqual(lista, [{ id: 'natacao', alunos: 1 }, { id: 'musculacao', alunos: 1 }]);
});

test('CSV: aspas escapadas e fórmula neutralizada', () => {
  assert.equal(r.celulaCsv('Ana "Ju"'), '"Ana ""Ju"""');
  assert.equal(r.celulaCsv('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(r.celulaCsv(null), '""');
  const csv = r.csvDePresencas([{ ...p('a', 3, 7, 5, 65), nome: '+Teste' }]);
  const [cabecalho, linha] = csv.split('\r\n');
  assert.equal(cabecalho, 'Aluno;Data;Entrada;Saída;Minutos');
  assert.ok(linha.startsWith('"\'+Teste";"03/11/2026";"07:05";"08:10";"65"'), linha);
});

test('formatarMinutos', () => {
  assert.equal(r.formatarMinutos(null), '-');
  assert.equal(r.formatarMinutos(45), '45 min');
  assert.equal(r.formatarMinutos(60), '1h');
  assert.equal(r.formatarMinutos(75), '1h 15min');
});

test('permanência com segundos vira minutos inteiros (tela e planilha)', () => {
  const comSegundos = { student_id: 'a', check_in: '2026-11-03T10:00:00Z', check_out: '2026-11-03T11:07:28Z' };
  assert.equal(r.permanenciaEmMinutos(comSegundos), 67);
  assert.equal(r.formatarMinutos(r.permanenciaEmMinutos(comSegundos)), '1h 07min');
  assert.equal(r.formatarMinutos(30.5), '31 min');
  assert.ok(r.csvDePresencas([{ ...comSegundos, nome: 'Ana' }]).endsWith('"67"'));
});

test('intervaloDoPeriodo recusa ano com menos de 4 dígitos reais', () => {
  assert.equal(r.intervaloDoPeriodo('dia', '0050-05-01'), null);
  assert.equal(r.intervaloDoPeriodo('mes', '0050-05'), null);
});

test('estaNaAcademia: sem saída e há menos de 12h', () => {
  const agora = new Date(2026, 10, 3, 20, 0);
  assert.equal(r.estaNaAcademia(p('a', 3, 18), agora), true);
  assert.equal(r.estaNaAcademia(p('a', 3, 7), agora), false);          // 13h atrás: saída esquecida
  assert.equal(r.estaNaAcademia(p('a', 3, 18, 0, 60), agora), false);  // já saiu
});

test('captação ignora plano pendente; presença ignora plano cancelado ou de outro período', () => {
  const intervalo = r.intervaloDoPeriodo('mes', '2026-11');
  const planos = [
    { student_id: 'a', status: 'ativo', modality_ids: ['natacao'], start_date: '2026-11-02', end_date: '2026-12-02' },
    { student_id: 'b', status: 'pendente', modality_ids: ['natacao'], start_date: '2026-11-03', end_date: '2026-12-03' },
    { student_id: 'a', status: 'cancelado', modality_ids: ['pilates'], start_date: '2026-11-01', end_date: '2026-12-01' },
    { student_id: 'a', status: 'ativo', modality_ids: ['danca'], start_date: '2025-01-01', end_date: '2025-02-01' },
  ];
  const captacao = Object.fromEntries(r.captacaoPorModalidade([], planos, ['natacao'], intervalo).map((c) => [c.id, c]));
  assert.equal(captacao.natacao.assinaturas, 1);
  const presenca = Object.fromEntries(r.presencaPorModalidade([p('a', 3, 7)], planos, ['natacao', 'pilates', 'danca'], intervalo).map((m) => [m.id, m.alunos]));
  assert.deepEqual(presenca, { natacao: 1, pilates: 0, danca: 0 });
});

test('faixa "aberta agora": abre, fecha e próximo dia', () => {
  global.CONTATO = { endereco: '', whatsapp: '', mensagemWhatsapp: '' };
  global.FUNCIONAMENTO = { 0: null, 1: ['06:00', '22:00'], 2: ['06:00', '22:00'], 3: ['06:00', '22:00'], 4: ['06:00', '22:00'], 5: ['06:00', '22:00'], 6: ['08:00', '14:00'] };
  const { situacaoDoFuncionamento, horaCurta } = require('../js/home/agora.js');
  const em = (dia, h, m = 0) => situacaoDoFuncionamento(new Date(2026, 10, dia, h, m));   // 16/11/2026 = segunda
  assert.equal(em(16, 5, 59).texto, 'Fechada agora. Abre hoje às 6h');
  assert.equal(em(16, 6).aberta, true);
  assert.equal(em(16, 21, 59).texto, 'Aberta agora, até as 22h');
  assert.equal(em(16, 22).texto, 'Fechada agora. Abre amanhã às 6h');
  assert.equal(em(21, 14).texto, 'Fechada agora. Abre segunda às 6h');   // sábado depois das 14h
  assert.equal(em(22, 10).texto, 'Fechada agora. Abre amanhã às 6h');    // domingo
  assert.equal(horaCurta('06:30'), '6h30');
});

test('resumoDeAvaliacoes: média, boas, ruins e contagem por nota', () => {
  const resumo = r.resumoDeAvaliacoes([{ rating: '5.0' }, { rating: 3 }, { rating: 2.5 }, { rating: 0 }, { rating: 4.5 }]);
  assert.equal(resumo.total, 5);
  assert.equal(resumo.media, 3);
  assert.equal(resumo.boas, 3);                 // 5, 3 e 4,5
  assert.equal(resumo.ruins, 2);                // 2,5 e 0
  assert.equal(resumo.distribuicao.length, 11);
  assert.deepEqual(resumo.distribuicao[0], { nota: 5, quantidade: 1 });
  assert.deepEqual(resumo.distribuicao[5], { nota: 2.5, quantidade: 1 });
  assert.deepEqual(resumo.distribuicao[10], { nota: 0, quantidade: 1 });
});

test('resumoDeAvaliacoes: sem avaliações a média fica vazia', () => {
  const resumo = r.resumoDeAvaliacoes([]);
  assert.equal(resumo.media, null);
  assert.equal(resumo.total, 0);
});

test('alunosAtivosPorModalidade: só aluno ativo com plano ativo e em dia; duas modalidades contam nas duas', () => {
  const aluno = (id, nome, active = true) => ({ id, name: nome, active, created_at: '2026-01-10T12:00:00Z' });
  const planos = [
    { status: 'ativo', kind: 'mensal', start_date: '2026-11-01', end_date: '2026-12-01', modality_ids: ['musculacao', 'natacao'], students: aluno('a', 'Bruno') },
    { status: 'ativo', kind: 'anual', start_date: '2026-01-01', end_date: '2027-01-01', modality_ids: ['musculacao'], students: aluno('a', 'Bruno') },
    { status: 'ativo', kind: 'mensal', start_date: '2026-11-01', end_date: '2026-12-01', modality_ids: ['musculacao'], students: aluno('b', 'Ana') },
    { status: 'ativo', kind: 'mensal', start_date: '2026-10-01', end_date: '2026-11-01', modality_ids: ['musculacao'], students: aluno('c', 'Vencido') },
    { status: 'pendente', kind: 'mensal', start_date: '2026-11-01', end_date: '2026-12-01', modality_ids: ['musculacao'], students: aluno('d', 'Pendente') },
    { status: 'ativo', kind: 'mensal', start_date: '2026-11-01', end_date: '2026-12-01', modality_ids: ['musculacao'], students: aluno('e', 'Desativado', false) },
    { status: 'ativo', kind: 'mensal', start_date: '2026-11-01', end_date: '2026-12-01', modality_ids: ['inexistente'], students: aluno('f', 'Outro') },
  ];
  const [musc, nat, pil] = r.alunosAtivosPorModalidade(planos, ['musculacao', 'natacao', 'pilates'], '2026-11-24');
  assert.deepEqual(musc.alunos.map((a) => a.nome), ['Ana', 'Bruno']);
  assert.equal(musc.alunos[1].plano, 'anual');          // vale o plano que vence por último
  assert.deepEqual(nat.alunos.map((a) => a.nome), ['Bruno']);
  assert.equal(pil.alunos.length, 0);
});

test('diasAte: conta dias entre datas sem erro de fuso', () => {
  assert.equal(r.diasAte('2026-11-24', '2026-11-24'), 0);
  assert.equal(r.diasAte('2026-11-24', '2026-12-01'), 7);
  assert.equal(r.diasAte('2026-11-24', '2026-11-20'), -4);
});

// Relatório "Alunos e planos"
const ra = require('../js/admin/relatorios-alunos-calculo.js');
const HOJE_RA = '2026-11-24';
const alunosRa = [
  { id: 'a', name: 'Ana', active: true, created_at: '2026-11-05T15:00:00Z' },
  { id: 'b', name: 'Bruno', active: true, created_at: '2026-01-10T15:00:00Z' },
  { id: 'c', name: 'Carla', active: false, created_at: '2025-06-01T15:00:00Z' },
  { id: 'd', name: 'Davi', active: true, created_at: '2026-11-20T15:00:00Z' },
  { id: 'e', name: 'Eva', active: true, created_at: '2026-02-01T15:00:00Z' },
];
const planosRa = [
  { student_id: 'a', kind: 'mensal', status: 'ativo', start_date: '2026-11-05', end_date: '2026-12-05', modality_ids: ['musculacao', 'natacao'] },
  { student_id: 'b', kind: 'anual', status: 'ativo', start_date: '2026-01-10', end_date: '2026-11-10', modality_ids: ['pilates'] },
  { student_id: 'c', kind: 'mensal', status: 'cancelado', start_date: '2026-10-01', end_date: '2026-11-01', canceled_at: '2026-11-03', modality_ids: ['danca'] },
  { student_id: 'd', kind: 'mensal', status: 'pendente', start_date: '2026-11-20', end_date: '2026-12-20', modality_ids: ['musculacao'] },
];
const periodoRa = { inicio: '2026-11-01', fim: '2026-11-30' };
const filtroRa = (extra = {}) => ({ periodo: periodoRa, modalidades: [], situacao: 'todos', financeiro: 'todos', soMovimento: false, ...extra });

test('linhasDeAlunos: situação da mensalidade sai dos planos', () => {
  const linhas = ra.linhasDeAlunos(alunosRa, planosRa, HOJE_RA);
  const por = Object.fromEntries(linhas.map((l) => [l.id, l.financeiro]));
  assert.deepEqual(por, { a: 'em_dia', b: 'pendente', c: 'sem_plano', d: 'pendente', e: 'sem_plano' });
  assert.deepEqual(linhas[0].modalidades, ['musculacao', 'natacao']);
});

test('filtrarAlunos + indicadores: números batem com a lista filtrada', () => {
  const linhas = ra.linhasDeAlunos(alunosRa, planosRa, HOJE_RA);
  const todos = ra.filtrarAlunos(linhas, filtroRa());
  const ind = ra.indicadoresDeAlunos(todos, periodoRa, ['musculacao', 'danca']);
  assert.equal(ind.total, 5);
  assert.equal(ind.ativos, 4);
  assert.equal(ind.inativos, 1);
  assert.equal(ind.emDia, 1);
  assert.equal(ind.pendentes, 2);
  assert.equal(ind.matriculas, 1);            // Ana; o plano pendente do Davi não conta
  assert.equal(ind.cancelamentos, 1);         // Carla
  assert.equal(ind.novosCadastros, 2);        // Ana e Davi
  assert.deepEqual(ind.porModalidade, [{ id: 'musculacao', alunos: 2 }, { id: 'danca', alunos: 1 }]);

  const musc = ra.filtrarAlunos(linhas, filtroRa({ modalidades: ['musculacao'], financeiro: 'pendente' }));
  assert.deepEqual(musc.map((l) => l.nome), ['Davi']);
  assert.equal(ra.filtrarAlunos(linhas, filtroRa({ situacao: 'inativos' })).length, 1);
  assert.deepEqual(ra.filtrarAlunos(linhas, filtroRa({ soMovimento: true })).map((l) => l.nome), ['Ana', 'Carla']);
});

test('ordenarAlunos e paginaDe', () => {
  const linhas = ra.filtrarAlunos(ra.linhasDeAlunos(alunosRa, planosRa, HOJE_RA), filtroRa());
  assert.deepEqual(ra.ordenarAlunos(linhas, 'nome', false).map((l) => l.nome), ['Eva', 'Davi', 'Carla', 'Bruno', 'Ana']);
  assert.equal(ra.ordenarAlunos(linhas, 'financeiro', true)[0].nome, 'Ana');
  const pagina = ra.paginaDe(Array.from({ length: 60 }, (_, i) => i), 3);
  assert.deepEqual([pagina.atual, pagina.paginas, pagina.de, pagina.ate, pagina.itens.length], [3, 3, 51, 60, 10]);
  assert.equal(ra.paginaDe([], 5).atual, 1);
});
