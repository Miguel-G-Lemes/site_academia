const test = require('node:test');
const assert = require('node:assert/strict');
const { formatarTelefone, telefoneValido, TELEFONE_MAX } = require('../js/telefone.js');

test('formatarTelefone monta a máscara enquanto a pessoa digita', () => {
  assert.equal(formatarTelefone(''), '');
  assert.equal(formatarTelefone('1'), '(1');
  assert.equal(formatarTelefone('119'), '(11) 9');
  assert.equal(formatarTelefone('1191234'), '(11) 91234');
  assert.equal(formatarTelefone('1132345678'), '(11) 3234-5678');
  assert.equal(formatarTelefone('11912345678'), '(11) 91234-5678');
});

test('formatarTelefone corta no 11º número e ignora letras e símbolos', () => {
  assert.equal(formatarTelefone('11 91234-5678 999'), '(11) 91234-5678');
  assert.equal(formatarTelefone('+55abc11'), '(55) 11');
  assert.ok(formatarTelefone('1'.repeat(40)).length <= TELEFONE_MAX);
});

test('telefoneValido aceita 10 ou 11 números com DDD', () => {
  assert.equal(telefoneValido('(11) 91234-5678'), true);
  assert.equal(telefoneValido('(11) 3234-5678'), true);
  assert.equal(telefoneValido('11912345678'), true);
  assert.equal(telefoneValido('(11) 1234-567'), false);
  assert.equal(telefoneValido(''), false);
  assert.equal(telefoneValido('dddddddddd'), false);
});

test('TELEFONE_MAX cabe no limite do banco (20)', () => {
  assert.equal(TELEFONE_MAX, 15);
});
