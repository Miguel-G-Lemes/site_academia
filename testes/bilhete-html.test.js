const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const lerArquivo = (nome) => fs.readFileSync(path.join(raiz, nome), 'utf8');

// Carrega os scripts do navegador num contexto isolado, na mesma ordem das páginas
const contexto = { document: { addEventListener() {} }, Blob: class {}, URL: {}, encodeURIComponent };
vm.createContext(contexto);
['js/utils.js', 'js/dados-site.js', 'js/rotas.js', 'js/astronautas.js', 'js/reserva-calculo.js', 'js/bilhete.js']
  .forEach((arquivo) => vm.runInContext(lerArquivo(arquivo), contexto, { filename: arquivo }));
const bilheteHtml = vm.runInContext('bilheteHtml', contexto);

const ID = 'a3f92b10-0000-4000-8000-000000000000';
const reserva = { id: ID, modality: 'Natação', modalityId: 'natacao', date: '2026-12-15', time: '18:30', duration: 45, nome: 'Ana Souza' };

test('bilheteHtml: padrão tem código, agenda vermelha, h1 e astronauta', () => {
  const html = bilheteHtml(reserva);
  assert.ok(html.includes('MRT-A3F92B'));
  assert.ok(html.includes(`data-agenda="${ID}"`));
  assert.ok(html.includes('<h1'));
  assert.ok(html.includes('bilhete__astro'));
  assert.ok(!/data-agenda[^>]*btn--ghost|btn--ghost[^>]*data-agenda/.test(html));
});

test('bilheteHtml: h2 sem astronauta', () => {
  const html = bilheteHtml(reserva, { titulo: 'h2', astronauta: false });
  assert.ok(html.includes('<h2'));
  assert.ok(!html.includes('<h1'));
  assert.ok(!html.includes('bilhete__astro'));
});

test('bilheteHtml: aula passada não tem agenda', () => {
  const html = bilheteHtml(reserva, { passada: true });
  assert.ok(!html.includes('data-agenda'));
  assert.ok(html.includes('Esta aula já passou.'));
});

test('bilheteHtml: agenda contornada quando não é a próxima', () => {
  const html = bilheteHtml(reserva, { agendaVermelha: false });
  const botao = html.match(/<button[^>]*data-agenda[^>]*>/)[0];
  assert.ok(botao.includes('btn--ghost'));
});

test('bilheteHtml: nome com HTML aparece como texto', () => {
  const html = bilheteHtml({ ...reserva, nome: '<b>x</b>' });
  assert.ok(!html.includes('<b>x</b>'));
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
});

test('meus-bilhetes.html: noindex, tema, scripts na ordem e sem Supabase', () => {
  const html = lerArquivo('meus-bilhetes.html');
  assert.ok(html.includes('<meta name="robots" content="noindex">'));
  assert.ok(html.indexOf('<script src="js/tema.js">') > -1 && html.indexOf('<script src="js/tema.js">') < html.indexOf('</head>'));
  assert.ok(html.includes('data-pagina="reserva"'));
  assert.ok(html.includes('data-sem-barra'));
  const ordem = ['js/utils.js', 'js/dados-site.js', 'js/astronautas.js', 'js/reserva-calculo.js', 'js/bilhete.js', 'js/meus-bilhetes.js']
    .map((s) => html.indexOf(`<script src="${s}">`));
  assert.ok(ordem.every((p, i) => p > -1 && (i === 0 || p > ordem[i - 1])), `ordem dos scripts: ${ordem}`);
  assert.ok(!/supabase/i.test(html));
});

test('meus-bilhetes fica fora do sitemap', () => {
  assert.ok(!lerArquivo('sitemap.xml').includes('meus-bilhetes'));
});

test('bilheteHtml: nome comprido ganha a classe de letra menor', () => {
  assert.ok(bilheteHtml({ ...reserva, modality: 'Hidroginástica' }).includes('bilhete__modalidade--longa'));
  assert.ok(!bilheteHtml({ ...reserva, modality: 'Musculação' }).includes('bilhete__modalidade--longa'));
});
