const test = require('node:test');
const assert = require('node:assert/strict');
const { modalidadesDoAluno, passaNoFiltroDeModalidades } = require('../js/admin/alunos-filtro.js');

const HOJE = '2026-11-26';

test('modalidadesDoAluno junta as modalidades dos planos em vigor', () => {
  const planos = [
    { status: 'ativo', end_date: '2026-12-20', modality_ids: ['musculacao', 'natacao'] },
    { status: 'pendente', end_date: '2027-11-20', modality_ids: ['aerobico', 'natacao'] },
    { status: 'cancelado', end_date: '2027-01-01', modality_ids: ['pilates'] },
    { status: 'ativo', end_date: '2026-10-01', modality_ids: ['danca'] },
  ];
  assert.deepEqual(modalidadesDoAluno(planos, HOJE).sort(), ['aerobico', 'musculacao', 'natacao']);
  assert.deepEqual(modalidadesDoAluno([], HOJE), []);
  assert.deepEqual(modalidadesDoAluno(undefined, HOJE), []);
});

test('o aluno precisa fazer todas as modalidades marcadas ao mesmo tempo', () => {
  const faz = ['musculacao', 'natacao', 'aerobico'];
  assert.equal(passaNoFiltroDeModalidades(faz, ['musculacao', 'natacao', 'aerobico']), true);
  assert.equal(passaNoFiltroDeModalidades(faz, ['musculacao', 'natacao']), true);
  assert.equal(passaNoFiltroDeModalidades(faz, ['musculacao', 'pilates']), false);
  assert.equal(passaNoFiltroDeModalidades(['musculacao'], ['musculacao', 'natacao']), false);
});

test('sem modalidade marcada, todo aluno passa (inclusive sem plano)', () => {
  assert.equal(passaNoFiltroDeModalidades([], []), true);
  assert.equal(passaNoFiltroDeModalidades([], ['natacao']), false);
});
