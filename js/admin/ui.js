/* Painel: utilidades de interface (conteúdo, avisos, erros) */
const conteudo = () => document.getElementById('conteudo');

function aviso(texto, erro = false) {
  const el = document.getElementById('aviso');
  el.textContent = texto;
  el.className = erro ? 'aviso-flutuante aviso-flutuante--erro' : 'aviso-flutuante';
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3500);
}

function mostrarErro(erro) {
  conteudo().innerHTML = `<p class="erro">Erro ao carregar: ${esc(erro.message)}</p>`;
}

// Contagem exata de uma consulta com { count: 'exact', head: true }
async function contar(consulta) {
  const { count, error } = await consulta;
  if (error) throw error;
  return count ?? 0;
}

/* Busca todas as linhas de uma consulta, página por página (o Supabase devolve no máximo 1000 por vez,
   ou menos se o servidor estiver configurado assim). Avança pelo que veio e para na primeira página vazia.
   montarConsulta: função que devolve a consulta nova, já ordenada, a cada página. */
async function buscarTodos(montarConsulta, tamanho = 1000) {
  let todos = [];
  for (;;) {
    const de = todos.length;
    const { data, error } = await montarConsulta().range(de, de + tamanho - 1);
    if (error) throw error;
    if (!data || !data.length) return todos;
    todos = todos.concat(data);
  }
}

// Indicador: número grande e legenda. "detalhe" é uma linha curta abaixo (opcional).
const cartao = (valor, titulo, tom = '', detalhe = '') =>
  `<div class="card ${tom ? `card--${tom}` : ''}"><strong>${valor}</strong><span>${titulo}</span>${detalhe ? `<small>${detalhe}</small>` : ''}</div>`;

function opcoes(lista, selecionado) {
  return lista.map((v) => `<option value="${v}" ${v === selecionado ? 'selected' : ''}>${rotulo(v)}</option>`).join('');
}

// Estado vazio: astronauta com uma frase curta. Dentro de tabelas, ocupa a linha inteira.
const linhaVazia = (colunas, frase) => `<tr><td class="vazio-celula" colspan="${colunas}">${vazioHtml(frase)}</td></tr>`;
