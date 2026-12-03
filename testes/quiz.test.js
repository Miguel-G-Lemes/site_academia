const test = require('node:test');
const assert = require('node:assert/strict');
const { PERGUNTAS_QUIZ, ORDEM_FIXA, ranking, empatadosNoTopo, resolverEmpate, motivo, rotuloHorario } = require('../js/quiz-calculo.js');

// Todas as combinações das 4 perguntas (todas obrigatórias): 4 × 4 × 3 × 3 = 144
const todas = [];
for (const q1 of PERGUNTAS_QUIZ[0].opcoes) for (const q2 of PERGUNTAS_QUIZ[1].opcoes) for (const q3 of PERGUNTAS_QUIZ[2].opcoes) for (const q4 of PERGUNTAS_QUIZ[3].opcoes) {
  todas.push({ q1: q1.id, q2: q2.id, q3: q3.id, q4: q4.id });
}

test('as 4 perguntas têm 4, 4, 3 e 3 opções e todas são obrigatórias (144 combinações)', () => {
  assert.deepEqual(PERGUNTAS_QUIZ.map((p) => p.opcoes.length), [4, 4, 3, 3]);
  assert.ok(PERGUNTAS_QUIZ.every((p) => !p.opcional));
  assert.equal(todas.length, 144);
});

test('todas as 144 combinações dão ranking com 6 modalidades e segundo lugar com pontos > 0', () => {
  for (const r of todas) {
    const rank = ranking(r);
    assert.deepEqual(rank.map((x) => x.modalidade).sort(), [...ORDEM_FIXA].sort());
    assert.ok(rank[1].pontos > 0, JSON.stringify(r));
    assert.ok(rank[0].pontos >= rank[1].pontos);
  }
});

test('contagem exata de vitórias sem empate por modalidade', () => {
  const vitorias = {};
  for (const r of todas) {
    const topo = empatadosNoTopo(ranking(r));
    if (topo.length === 1) vitorias[topo[0]] = (vitorias[topo[0]] || 0) + 1;
  }
  assert.deepEqual(vitorias, { danca: 14, musculacao: 18, hidro: 17, pilates: 37, natacao: 17, aerobico: 13 });
});

test('há 28 combinações com empate no topo', () => {
  assert.equal(todas.filter((r) => empatadosNoTopo(ranking(r)).length > 1).length, 28);
});

test('postura + coluna + turma pequena + começando dá pilates com 9 e natação em segundo com 2', () => {
  const a = ranking({ q1: 'postura', q2: 'coluna', q3: 'pequena', q4: 'comecando' });
  assert.equal(a[0].modalidade, 'pilates');
  assert.equal(a[0].pontos, 9);
  assert.equal(a[1].modalidade, 'natacao');
  assert.equal(a[1].pontos, 2);
});

test('água + sem dor + sozinho + começando empata natação e hidroginástica com 4', () => {
  const b = ranking({ q1: 'agua', q2: 'nenhuma', q3: 'sozinho', q4: 'comecando' });
  assert.deepEqual(empatadosNoTopo(b).sort(), ['hidro', 'natacao']);
  assert.equal(b[0].pontos, 4);
});

test('resolverEmpate: vence o horário mais cedo; sem horário vale a ordem fixa; segunda nunca igual à principal', () => {
  const rank = ranking({ q1: 'agua', q2: 'nenhuma', q3: 'sozinho', q4: 'comecando' });
  const r1 = resolverEmpate(rank, { natacao: '2026-12-04T09:00', hidro: '2026-12-03T18:30' });
  assert.equal(r1.principal, 'hidro');
  const r2 = resolverEmpate(rank, { natacao: null, hidro: null });
  assert.equal(r2.principal, 'natacao');                       // ordem fixa: natação vem antes de hidroginástica
  for (const r of todas) {
    const res = resolverEmpate(ranking(r), {});
    assert.notEqual(res.principal, res.segunda);
    assert.ok(ORDEM_FIXA.includes(res.principal) && ORDEM_FIXA.includes(res.segunda));
  }
});

test('motivo cita as 4 respostas e avisa o professor quando há dor', () => {
  const t = motivo('pilates', { q1: 'postura', q2: 'coluna', q3: 'pequena', q4: 'comecando' }, { pilates: 'Pilates' });
  assert.equal(t, 'Pilates. Você quer melhorar a postura e o controle do corpo, precisa cuidar da coluna, prefere turma pequena e atenção de perto e está começando agora. Conte da dor ao professor na chegada.');
  const s = motivo('musculacao', { q1: 'forca', q2: 'nenhuma', q3: 'sozinho', q4: 'frequente' }, { musculacao: 'Musculação' });
  assert.equal(s, 'Musculação. Você quer ganhar força e massa muscular, não tem dor nem limitação, prefere treinar sozinho, no seu ritmo e já treina com frequência.');
  const c = motivo('hidro', { q1: 'agua', q2: 'coracao', q3: 'pequena', q4: 'voltando' }, { hidro: 'Hidroginástica' });
  assert.ok(c.endsWith('Antes da primeira aula, peça liberação médica.'));
});

test('rotuloHorario: Hoje, Amanhã e dia da semana; vaga no singular', () => {
  const h = { data: '2026-12-03', inicio: '18:30:00', duracao: 60, vagas: 3 };
  assert.equal(rotuloHorario(h, '2026-12-03'), 'Hoje · 18:30 · 60 min · 3 vagas');
  assert.equal(rotuloHorario({ ...h, data: '2026-12-04', vagas: 1 }, '2026-12-03'), 'Amanhã · 18:30 · 60 min · 1 vaga');
  assert.match(rotuloHorario({ ...h, data: '2026-12-07' }, '2026-12-03'), /^segunda-feira, 07\/12 · 18:30/);
});
