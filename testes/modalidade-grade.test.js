const test = require('node:test');
const assert = require('node:assert/strict');
const {
  horaDaGrade, filtrarPorFaixa, montarGrade, capacidadeMaxima, diaDeHojeBrasilia,
} = require('../js/modalidade-grade-calculo.js');

const slot = (weekday, start_time, duration_min, capacity = 6) => ({ weekday, start_time, duration_min, capacity });

test('horaDaGrade corta os segundos', () => {
  assert.equal(horaDaGrade('07:00:00'), '07:00');
  assert.equal(horaDaGrade('18:30'), '18:30');
});

test('filtrarPorFaixa: adulto fica com 60 min, criança e idoso com 45, null com tudo', () => {
  const lista = [slot(1, '08:00:00', 60), slot(1, '09:15:00', 45)];
  assert.deepEqual(filtrarPorFaixa(lista, 'adulto').map((s) => s.duration_min), [60]);
  assert.deepEqual(filtrarPorFaixa(lista, 'crianca-idoso').map((s) => s.duration_min), [45]);
  assert.equal(filtrarPorFaixa(lista, null).length, 2);
});

test('montarGrade põe domingo por último e só mostra dias com horário', () => {
  const lista = [1, 2, 3, 4, 5].map((d) => slot(d, '07:00:00', 60)).concat(slot(0, '09:00:00', 60));
  const grade = montarGrade(lista);
  assert.deepEqual(grade.dias, [1, 2, 3, 4, 5, 0]);
  assert.deepEqual(grade.linhas.map((l) => l.hora), ['07:00', '09:00']);
  assert.deepEqual(grade.linhas[0].dias, [1, 2, 3, 4, 5]);
  assert.deepEqual(grade.linhas[1].dias, [0]);
});

test('montarGrade separa o mesmo horário com durações diferentes', () => {
  const grade = montarGrade([slot(1, '08:00:00', 60), slot(2, '08:00:00', 45), slot(1, '08:00:00', 45)]);
  assert.deepEqual(grade.linhas.map((l) => [l.hora, l.duracao]), [['08:00', 45], ['08:00', 60]]);
  assert.deepEqual(grade.linhas[0].dias, [1, 2]);
});

test('montarGrade vazia', () => {
  assert.deepEqual(montarGrade([]), { dias: [], linhas: [] });
});

test('capacidadeMaxima', () => {
  assert.equal(capacidadeMaxima([]), null);
  assert.equal(capacidadeMaxima([slot(1, '07:00', 60, 6), slot(2, '07:00', 60, 12)]), 12);
  assert.equal(capacidadeMaxima([{ weekday: 1, start_time: '07:00', duration_min: 60 }]), null);
});

test('diaDeHojeBrasilia usa o fuso de Brasília', () => {
  // 06/12 01:00 UTC = 05/12 22:00 em Brasília (sábado)
  assert.equal(diaDeHojeBrasilia(new Date('2026-12-06T01:00:00Z')), 6);
  assert.equal(diaDeHojeBrasilia(new Date('2026-12-07T15:00:00Z')), 1);
});
