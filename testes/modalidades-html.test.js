// Confere o HTML das páginas de modalidade: SEO local, botão da aula experimental e nenhum horário escrito à mão.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PAGINAS_MODALIDADE } = require('../js/rotas.js');

const BAIRRO_LONGO = 'X'.repeat(20);   // o bairro real ainda é {bairro}; os limites valem para um nome de 20 letras
const raiz = path.join(__dirname, '..');
const ler = (arquivo) => fs.readFileSync(path.join(raiz, arquivo), 'utf8');
const existentes = Object.entries(PAGINAS_MODALIDADE).filter(([, arquivo]) => fs.existsSync(path.join(raiz, arquivo)));

test('as páginas de natação e musculação existem', () => {
  assert.ok(fs.existsSync(path.join(raiz, 'natacao.html')));
  assert.ok(fs.existsSync(path.join(raiz, 'musculacao.html')));
});

for (const [id, arquivo] of existentes) {
  test(`${arquivo}: título e descrição para busca local`, () => {
    const html = ler(arquivo).replaceAll('{bairro}', BAIRRO_LONGO);
    const titulo = html.match(/<title>([^<]*)<\/title>/)[1];
    const descricao = html.match(/<meta name="description" content="([^"]*)"/)[1];
    assert.ok(titulo.length <= 60, `título com ${titulo.length} caracteres`);
    assert.ok(descricao.length <= 160, `descrição com ${descricao.length} caracteres`);
    assert.match(titulo, /— Academia Marte$/);
  });

  test(`${arquivo}: botão leva à aula experimental com a modalidade marcada`, () => {
    assert.ok(ler(arquivo).includes(`href="aula-experimental.html?modalidade=${id}"`));
  });

  test(`${arquivo}: estrutura comum`, () => {
    const html = ler(arquivo);
    assert.ok(html.includes(`data-modalidade="${id}"`));
    assert.ok(html.includes('js/tema.js'));
    assert.ok(html.includes('js/modalidade.js'));
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.ok(html.includes('id="grade"'));
  });

  test(`${arquivo}: nenhum horário escrito à mão`, () => {
    assert.doesNotMatch(ler(arquivo), /\b\d{1,2}:\d{2}\b/);
  });
}

test('as seis páginas existem e têm títulos diferentes', () => {
  const arquivos = Object.values(PAGINAS_MODALIDADE);
  arquivos.forEach((arquivo) => assert.ok(fs.existsSync(path.join(raiz, arquivo)), `falta ${arquivo}`));
  const titulos = arquivos.map((arquivo) => ler(arquivo).match(/<title>([^<]*)<\/title>/)[1]);
  assert.equal(new Set(titulos).size, 6);
});
