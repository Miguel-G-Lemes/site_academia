/* Endereços das páginas públicas e regras puras de navegação (testadas em testes/rotas.test.js).
   A home virou vitrine: modalidades, planos e aula experimental têm páginas próprias. */
const PAGINAS = {
  home: 'index.html',
  modalidades: 'modalidades.html',
  planos: 'planos.html',
  aula: 'aula-experimental.html',
  sobre: 'nos-conheca.html',
  reserva: 'reserva-confirmada.html',
  bilhetes: 'meus-bilhetes.html',
  quiz: 'quiz.html',
};

// Página própria de cada modalidade: id do banco (o mesmo de ?modalidade=) → arquivo
const PAGINAS_MODALIDADE = {
  musculacao: 'musculacao.html',
  aerobico: 'aerobico.html',
  natacao: 'natacao.html',
  danca: 'danca.html',
  pilates: 'pilates.html',
  hidro: 'hidroginastica.html',
};

// Páginas que usam o layout público mas não são a home (os links das seções precisam do endereço completo)
const PAGINAS_INTERNAS = /(nos-conheca|reserva-confirmada|meus-bilhetes|quiz|assinar|assinante|404|modalidades|planos|aula-experimental|musculacao|aerobico|natacao|danca|pilates|hidroginastica)(\.html)?$/;
const ehHome = (caminho) => !PAGINAS_INTERNAS.test(caminho);

// Links antigos da home (ex.: index.html#agendar em mensagens já enviadas) e para onde vão agora
const HASHES_ANTIGOS = {
  '#agendar': PAGINAS.aula,
  '#planos': PAGINAS.planos,
  '#modalidades': PAGINAS.modalidades,
  '#duvidas': `${PAGINAS.aula}#duvidas`,
  '#estrutura': `${PAGINAS.sobre}#estrutura`,
};
const destinoDoHashAntigo = (hash) => HASHES_ANTIGOS[hash] || null;

// ?modalidade=natacao → 'natacao', só se existir na lista
function modalidadeDaUrl(busca, validas) {
  const pedida = (new URLSearchParams(busca).get('modalidade') || '').toLowerCase();
  return validas.includes(pedida) ? pedida : null;
}

// Menor valor por mês entre os planos (ex.: anual dividido por 12)
function menorValorMensal(planos) {
  const valores = Object.entries(planos).map(([plano, p]) => ({ plano, valor: Math.round((p.preco / p.meses) * 100) / 100 }));
  return valores.length ? valores.sort((a, b) => a.valor - b.valor)[0] : null;
}

const perguntasDaPagina = (perguntas, pagina) => perguntas.filter((p) => (p.paginas || []).includes(pagina));

if (typeof module !== 'undefined') {
  module.exports = { PAGINAS, PAGINAS_MODALIDADE, ehHome, destinoDoHashAntigo, modalidadeDaUrl, menorValorMensal, perguntasDaPagina };
}
