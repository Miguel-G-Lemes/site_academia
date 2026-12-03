const test = require('node:test');
const assert = require('node:assert/strict');
const { PAGINAS, PAGINAS_MODALIDADE, ehHome, destinoDoHashAntigo, modalidadeDaUrl, menorValorMensal, perguntasDaPagina } = require('../js/rotas.js');

test('PAGINAS aponta para os arquivos das páginas', () => {
  assert.equal(PAGINAS.aula, 'aula-experimental.html');
  assert.equal(PAGINAS.planos, 'planos.html');
  assert.equal(PAGINAS.modalidades, 'modalidades.html');
});

test('página da reserva confirmada', () => {
  assert.equal(PAGINAS.reserva, 'reserva-confirmada.html');
  assert.equal(ehHome('/reserva-confirmada.html'), false);
  assert.equal(ehHome('/reserva-confirmada'), false);
});

test('página Meus bilhetes', () => {
  assert.equal(PAGINAS.bilhetes, 'meus-bilhetes.html');
  assert.equal(ehHome('/meus-bilhetes.html'), false);
  assert.equal(ehHome('/meus-bilhetes'), false);
});

test('ehHome reconhece a home e as páginas internas', () => {
  assert.equal(ehHome('/'), true);
  assert.equal(ehHome('/projeto_academia/'), true);
  assert.equal(ehHome('/projeto_academia/index.html'), true);
  assert.equal(ehHome('/planos.html'), false);
  assert.equal(ehHome('/aula-experimental'), false);
  assert.equal(ehHome('/modalidades.html'), false);
  assert.equal(ehHome('/nos-conheca'), false);
  assert.equal(ehHome('/projeto_academia/assinar.html'), false);
  assert.equal(ehHome('/404.html'), false);
});

test('destinoDoHashAntigo leva os links antigos da home às páginas novas', () => {
  assert.equal(destinoDoHashAntigo('#agendar'), 'aula-experimental.html');
  assert.equal(destinoDoHashAntigo('#planos'), 'planos.html');
  assert.equal(destinoDoHashAntigo('#modalidades'), 'modalidades.html');
  assert.equal(destinoDoHashAntigo('#duvidas'), 'aula-experimental.html#duvidas');
  assert.equal(destinoDoHashAntigo('#estrutura'), 'nos-conheca.html#estrutura');
  assert.equal(destinoDoHashAntigo('#contato'), null);
  assert.equal(destinoDoHashAntigo(''), null);
});

test('modalidadeDaUrl só aceita modalidades válidas', () => {
  const validas = ['natacao', 'pilates'];
  assert.equal(modalidadeDaUrl('?modalidade=natacao', validas), 'natacao');
  assert.equal(modalidadeDaUrl('?modalidade=NATACAO', validas), 'natacao');
  assert.equal(modalidadeDaUrl('?modalidade=xyz', validas), null);
  assert.equal(modalidadeDaUrl('?modalidade=', validas), null);
  assert.equal(modalidadeDaUrl('', validas), null);
});

test('menorValorMensal calcula o menor preço por mês', () => {
  assert.deepEqual(
    menorValorMensal({ mensal: { preco: 129.9, meses: 1 }, anual: { preco: 1299, meses: 12 } }),
    { plano: 'anual', valor: 108.25 },
  );
  assert.equal(menorValorMensal({}), null);
});

test('perguntasDaPagina filtra pela página', () => {
  const lista = [{ pergunta: 'a', paginas: ['aula'] }, { pergunta: 'b', paginas: ['aula', 'planos'] }, { pergunta: 'c' }];
  assert.deepEqual(perguntasDaPagina(lista, 'planos').map((p) => p.pergunta), ['b']);
  assert.deepEqual(perguntasDaPagina(lista, 'aula').map((p) => p.pergunta), ['a', 'b']);
});

test('PAGINAS_MODALIDADE liga cada modalidade ao seu arquivo', () => {
  assert.equal(PAGINAS_MODALIDADE.natacao, 'natacao.html');
  assert.equal(PAGINAS_MODALIDADE.hidro, 'hidroginastica.html');
  assert.deepEqual(Object.keys(PAGINAS_MODALIDADE).sort(), ['aerobico', 'danca', 'hidro', 'musculacao', 'natacao', 'pilates']);
});

test('ehHome trata as páginas de modalidade como internas', () => {
  assert.equal(ehHome('/natacao.html'), false);
  assert.equal(ehHome('/hidroginastica'), false);
  assert.equal(ehHome('/projeto_academia/pilates.html'), false);
  assert.equal(ehHome('/musculacao'), false);
  assert.equal(ehHome('/'), true);
});

test('página do quiz de modalidade', () => {
  assert.equal(PAGINAS.quiz, 'quiz.html');
  assert.equal(ehHome('/quiz.html'), false);
  assert.equal(ehHome('/projeto_academia/quiz'), false);
});
