/* Painel, tela Hoje: gráfico "Alunos ativos por modalidade".
   Clicar numa barra troca o gráfico pela lista dos alunos daquela modalidade; "Todas as modalidades" volta.
   Barra e lista vêm do mesmo cálculo (alunosAtivosPorModalidade), então o número bate com a lista. */
const AVISO_VENCIMENTO_DIAS = 7;

const textoAlunos = (n) => `${n} ${n === 1 ? 'aluno' : 'alunos'}`;
const mesEAno = (iso) => new Date(iso).toLocaleDateString('pt-BR', { month: '2-digit', year: 'numeric' });

function situacaoDaMensalidade(fim) {
  const dias = diasAte(hoje(), fim);
  if (dias === 0) return '<span class="selo prox">Vence hoje</span>';
  if (dias <= AVISO_VENCIMENTO_DIAS) return `<span class="selo prox">Vence em ${dias} ${dias === 1 ? 'dia' : 'dias'}</span>`;
  return '<span class="selo ativo">Em dia</span>';
}

function graficoModalidadesHtml(grupos, totalAlunos) {
  const ordenados = grupos.slice().sort((a, b) => b.alunos.length - a.alunos.length || MODALIDADES[a.id].localeCompare(MODALIDADES[b.id]));
  const maior = Math.max(1, ...grupos.map((g) => g.alunos.length));
  return `
    <div class="bloco__cabeca">
      <h3>Alunos ativos por modalidade</h3>
      <span class="mod-ativos__total">${textoAlunos(totalAlunos)} com plano em dia</span>
    </div>
    <p class="bloco__nota">Toque numa modalidade para ver os alunos. Quem faz duas modalidades conta nas duas.</p>
    <ul class="mod-grafico">
      ${ordenados.map((g) => `
        <li>
          <button type="button" class="mod-grafico__barra" data-modalidade="${g.id}" aria-label="${esc(MODALIDADES[g.id])}: ${textoAlunos(g.alunos.length)}. Ver lista">
            <span class="mod-grafico__nome">${esc(MODALIDADES[g.id])}</span>
            <span class="mod-grafico__trilho"><span class="mod-grafico__valor" style="width:${Math.round((g.alunos.length / maior) * 100)}%"></span></span>
            <strong>${g.alunos.length}</strong>
            ${icone('i-chevron')}
          </button>
        </li>`).join('')}
    </ul>`;
}

function listaModalidadeHtml(grupos, idModalidade) {
  const grupo = grupos.find((g) => g.id === idModalidade);
  const nome = esc(MODALIDADES[idModalidade]);
  const linhas = grupo.alunos.map((a) => `
    <li class="mod-aluno">
      <div class="mod-aluno__nome"><strong>${esc(a.nome)}</strong><small>Aluno desde ${mesEAno(a.desde)}</small></div>
      <div class="mod-aluno__dado"><small>Plano</small>${a.plano === 'anual' ? 'Anual' : 'Mensal'}</div>
      <div class="mod-aluno__dado"><small>Vencimento</small>${formatarData(a.fim)}</div>
      <div class="mod-aluno__selos">${situacaoDaMensalidade(a.fim)}<span class="selo ativo">Matrícula ativa</span></div>
    </li>`).join('');
  return `
    <div class="mod-lista__topo">
      <button type="button" class="mod-lista__voltar" data-voltar>${icone('i-voltar')}Todas as modalidades</button>
      <div class="mod-lista__trocar" role="group" aria-label="Trocar de modalidade">
        ${grupos.map((g) => `<button type="button" class="mod-lista__chip" data-modalidade="${g.id}" aria-pressed="${g.id === idModalidade}">${esc(MODALIDADES[g.id])} <span>${g.alunos.length}</span></button>`).join('')}
      </div>
    </div>
    <h3 class="mod-lista__titulo" tabindex="-1">${nome}<span>${textoAlunos(grupo.alunos.length)}</span></h3>
    ${linhas ? `<ul class="mod-alunos">${linhas}</ul>` : vazioHtml(`Nenhum aluno com plano em dia em ${nome.toLowerCase()}.`)}`;
}

// Liga o bloco: guarda a modalidade aberta e troca as vistas com uma transição curta
function ligarModalidadesAtivas(grupos) {
  const bloco = document.getElementById('mod-ativos');
  if (!bloco) return;
  const totalAlunos = new Set(grupos.flatMap((g) => g.alunos.map((a) => a.id))).size;
  let aberta = null;

  function mostrar(idModalidade, direcao) {
    const voltando = idModalidade === null;
    const anterior = aberta;
    aberta = idModalidade;
    bloco.innerHTML = `<div class="mod-ativos__vista mod-ativos__vista--${direcao}">${voltando ? graficoModalidadesHtml(grupos, totalAlunos) : listaModalidadeHtml(grupos, idModalidade)}</div>`;
    if (voltando) {
      const barra = anterior && bloco.querySelector(`.mod-grafico__barra[data-modalidade="${anterior}"]`);
      if (barra) barra.focus({ preventScroll: true });
    } else {
      bloco.querySelector('.mod-lista__titulo').focus({ preventScroll: true });
      if (bloco.getBoundingClientRect().top < 0) bloco.scrollIntoView({ block: 'start' });
    }
  }

  bloco.addEventListener('click', (evento) => {
    if (evento.target.closest('[data-voltar]')) return mostrar(null, 'volta');
    const alvo = evento.target.closest('[data-modalidade]');
    if (alvo && alvo.dataset.modalidade !== aberta) mostrar(alvo.dataset.modalidade, aberta ? 'troca' : 'avanca');
  });
  bloco.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && aberta) mostrar(null, 'volta');
  });

  mostrar(null, 'inicio');
}
