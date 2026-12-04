const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const contexto = { document: { addEventListener() {} } };
vm.createContext(contexto);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/astronautas.js'), 'utf8') + '\nthis.astronautaHtml = astronautaHtml;', contexto);
const pose = (nome) => contexto.astronautaHtml(nome).replace(/astro\d+/g, 'astro');   // ids mudam a cada chamada

test('pose embarque existe e é diferente das outras', () => {
  assert.ok(pose('embarque').includes('<svg'));
  assert.notEqual(pose('embarque'), pose('acenando'));
  assert.notEqual(pose('embarque'), pose('espiando'));
});

test('pose desconhecida continua caindo em acenando', () => {
  assert.equal(pose('pose-que-nao-existe'), pose('acenando'));
});
