const test = require('node:test');
const assert = require('node:assert/strict');
const { PAGINAS_MODALIDADE } = require('../js/rotas.js');
const { CONTATO, OQUE_LEVAR } = require('../js/dados-site.js');

test('OQUE_LEVAR cobre as seis modalidades, com 3 a 5 itens cada', () => {
  assert.deepEqual(Object.keys(OQUE_LEVAR).sort(), Object.keys(PAGINAS_MODALIDADE).sort());
  Object.values(OQUE_LEVAR).forEach(({ levar }) => {
    assert.ok(levar.length >= 3 && levar.length <= 5);
    levar.forEach((item) => assert.ok(item.trim().length > 0));
  });
});

test('CONTATO tem ponto de referência', () => {
  assert.ok(CONTATO.referencia.trim().length > 0);
});
