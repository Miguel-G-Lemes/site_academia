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

const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..');
const lerArquivo = (nome) => fs.readFileSync(path.join(raiz, nome), 'utf8');

test('reserva-confirmada.html: noindex, tema, scripts na ordem e sem Supabase', () => {
  const html = lerArquivo('reserva-confirmada.html');
  assert.ok(html.includes('<meta name="robots" content="noindex">'));
  assert.ok(html.indexOf('<script src="js/tema.js">') > -1 && html.indexOf('<script src="js/tema.js">') < html.indexOf('</head>'));
  assert.ok(html.includes('data-pagina="reserva"'));
  const ordem = ['js/utils.js', 'js/dados-site.js', 'js/astronautas.js', 'js/reserva-calculo.js', 'js/bilhete.js', 'js/reserva.js']
    .map((s) => html.indexOf(`<script src="${s}">`));
  assert.ok(ordem.every((p, i) => p > -1 && (i === 0 || p > ordem[i - 1])), `ordem dos scripts: ${ordem}`);
  assert.ok(!/supabase/i.test(html));
});

test('a página da reserva fica fora do sitemap', () => {
  assert.ok(!lerArquivo('sitemap.xml').includes('reserva-confirmada'));
});
