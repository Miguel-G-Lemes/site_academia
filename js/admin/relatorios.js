/* Painel: relatórios de fluxo para o gerente.
   Dia ou mês: quantos alunos vieram, horários de chegada, horário de pico e captação por modalidade.
   Cálculos em relatorios-calculo.js; gráficos com Chart.js. */

const filtroRelatorio = { tipo: 'mes', dia: hoje(), mes: hoje().slice(0, 7) };
let graficosRelatorio = [];
let pedidoRelatorio = 0;            // evita que uma resposta antiga sobrescreva a mais nova
let presencasDoRelatorio = [];      // guardadas para a planilha

const nomeDaHora = (hora) => `${hora}h`;

function limparGraficosRelatorio() {
  graficosRelatorio.forEach((g) => g.destroy());
  graficosRelatorio = [];
}

function tituloDoPeriodo(tipo, intervalo) {
  if (tipo === 'dia') return intervalo.inicio.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return intervalo.inicio.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

async function buscarDadosDoRelatorio(intervalo) {
  const inicio = intervalo.inicio.toISOString();
  const fim = intervalo.fim.toISOString();
  const [presencas, experimentais, planos] = await Promise.all([
    buscarTodos(() => sb.from('attendance').select('id,student_id,check_in,check_out,students(name)')
      .gte('check_in', inicio).lt('check_in', fim).order('check_in').order('id')),
    buscarTodos(() => sb.from('trial_bookings').select('id,modality_id,status,lead_status,student_id')
      .gte('on_date', textoDaData(intervalo.inicio)).lt('on_date', textoDaData(intervalo.fim)).order('id')),
    buscarTodos(() => sb.from('student_plans').select('id,student_id,modality_ids,start_date,end_date,status').order('id')),
  ]);
  presencas.forEach((p) => { p.nome = p.students ? p.students.name : ''; });
  return { presencas, experimentais, planos };
}

function controlesDoRelatorio() {
  const { tipo, dia, mes } = filtroRelatorio;
  return `
    <form class="periodo" id="periodo">
      <div class="periodo__tipo" role="radiogroup" aria-label="Tipo de relatório">
        <label class="opcao"><input type="radio" name="tipo" value="dia" ${tipo === 'dia' ? 'checked' : ''}><span class="opcao__corpo">Dia</span></label>
        <label class="opcao"><input type="radio" name="tipo" value="mes" ${tipo === 'mes' ? 'checked' : ''}><span class="opcao__corpo">Mês</span></label>
      </div>
      <label class="periodo__campo" id="campo-dia" ${tipo === 'dia' ? '' : 'hidden'}>Dia <input type="date" id="periodo-dia" value="${dia}" max="${hoje()}" required></label>
      <label class="periodo__campo" id="campo-mes" ${tipo === 'mes' ? '' : 'hidden'}>Mês <input type="month" id="periodo-mes" value="${mes}" max="${hoje().slice(0, 7)}" required></label>
      <button type="button" class="btn btn--ghost btn--pequeno" id="baixar-planilha" disabled>Baixar planilha</button>
    </form>`;
}

function ligarControles() {
  const form = document.getElementById('periodo');
  form.addEventListener('change', (evento) => {
    const alvo = evento.target;
    if (alvo.name === 'tipo') filtroRelatorio.tipo = alvo.value;
    if (alvo.id === 'periodo-dia') {
      if (!alvo.value) return;                       // campo apagado: mantém o último dia válido
      filtroRelatorio.dia = alvo.value;
    }
    if (alvo.id === 'periodo-mes') {
      if (!alvo.value) return;
      filtroRelatorio.mes = alvo.value;
    }
    document.getElementById('campo-dia').hidden = filtroRelatorio.tipo !== 'dia';
    document.getElementById('campo-mes').hidden = filtroRelatorio.tipo !== 'mes';
    const numero = pedidoRelatorio + 1;          // o número que atualizarRelatorio vai usar
    atualizarRelatorio().catch((erro) => { if (numero === pedidoRelatorio) erroNoRelatorio(erro); });
  });
  form.addEventListener('submit', (evento) => evento.preventDefault());
  document.getElementById('baixar-planilha').addEventListener('click', baixarPlanilha);
}

function baixarPlanilha() {
  if (!presencasDoRelatorio.length) return aviso('Não há presenças neste período.', true);
  const nome = filtroRelatorio.tipo === 'dia' ? filtroRelatorio.dia : filtroRelatorio.mes;
  const arquivo = new Blob(['﻿' + csvDePresencas(presencasDoRelatorio)], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = `presencas-${nome}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Mapa de calor: dias da semana x horas. Quanto mais forte o vermelho, mais chegadas.
function mapaDeCalorHtml(mapa, [primeira, ultima]) {
  const maior = Math.max(1, ...mapa.flat());
  const horas = [];
  for (let h = primeira; h <= ultima; h++) horas.push(h);
  const linhas = mapa.map((porHora, i) => `
    <tr><th scope="row">${DIAS_SEMANA[i]}</th>
      ${horas.map((h) => {
        const total = porHora[h];
        const forca = total ? (0.12 + 0.88 * (total / maior)).toFixed(2) : 0;
        return `<td style="--forca:${forca}" ${total / maior > 0.6 ? 'class="forte"' : ''} title="${DIAS_SEMANA[i]}, ${h}h: ${total} chegada(s)">${total || ''}</td>`;
      }).join('')}
    </tr>`).join('');
  return `
    <div class="mapa-calor"><table>
      <caption class="sr-only">Chegadas por dia da semana e hora</caption>
      <tr><th></th>${horas.map((h) => `<th scope="col">${h}h</th>`).join('')}</tr>
      ${linhas}
    </table></div>`;
}

function tabelaDeCaptacaoHtml(captacao) {
  const linhas = captacao.map((c) => `
    <tr>
      <td>${esc(MODALIDADES[c.id])}</td>
      <td class="num">${c.agendadas}</td>
      <td class="num">${c.compareceram}</td>
      <td class="num">${c.viraramAlunos}</td>
      <td class="num">${c.conversao === null ? '-' : `${c.conversao}%`}</td>
      <td class="num">${c.assinaturas}</td>
    </tr>`).join('');
  return `
    <div class="tabela"><table>
      <tr><th>Modalidade</th><th class="num">Experimentais</th><th class="num">Compareceram</th><th class="num">Viraram alunos</th><th class="num">Conversão</th><th class="num">Novas assinaturas</th></tr>
      ${linhas}
    </table></div>`;
}

function tabelaDeChegadasHtml(presencas) {
  if (!presencas.length) return '';
  const linhas = presencas.map((p) => `
    <tr>
      <td>${esc(p.nome || 'Aluno removido')}</td>
      <td class="num">${formatarHora(p.check_in)}</td>
      <td class="num">${p.check_out ? formatarHora(p.check_out) : '<span class="selo selo--ok">Na academia</span>'}</td>
      <td class="num">${formatarMinutos(permanenciaEmMinutos(p))}</td>
    </tr>`).join('');
  return `
    <h3>Chegadas do dia</h3>
    <div class="tabela"><table>
      <tr><th>Aluno</th><th class="num">Entrada</th><th class="num">Saída</th><th class="num">Tempo</th></tr>
      ${linhas}
    </table></div>`;
}

function graficoBase() {
  Chart.defaults.color = '#b9b9c0';
  Chart.defaults.borderColor = '#2b2b30';
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  return {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { displayColors: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } },
  };
}

function desenharGraficoDeBarras(idCanvas, rotulos, valores, destaque, legendaTooltip) {
  const opcoesBase = graficoBase();
  opcoesBase.plugins.tooltip.callbacks = { label: (ctx) => `${ctx.parsed.y} ${legendaTooltip}` };
  graficosRelatorio.push(new Chart(document.getElementById(idCanvas), {
    type: 'bar',
    data: {
      labels: rotulos,
      datasets: [{ data: valores, borderRadius: 4, backgroundColor: valores.map((_, i) => (i === destaque ? '#e5202b' : '#4a4a52')) }],
    },
    options: opcoesBase,
  }));
}

function erroNoRelatorio(erro) {
  const area = document.getElementById('relatorio');
  if (area) area.innerHTML = `<p class="erro">Erro ao carregar o relatório: ${esc(erro.message)}</p>`;
}

// Duas abas: Frequência (quem veio, por dia ou mês) e Alunos e planos (relatorios-alunos.js)
let abaRelatorio = 'frequencia';

async function mostrarAbaRelatorio() {
  limparGraficosRelatorio();
  document.querySelectorAll('[data-aba-relatorio]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.abaRelatorio === abaRelatorio)));
  const area = document.getElementById('aba-relatorio');
  if (abaRelatorio === 'alunos') return renderRelatorioAlunos(area);
  // Monta os controles uma vez (eles mantêm o foco) e carrega o período escolhido
  area.innerHTML = `
    <div class="cabeca-aba">${controlesDoRelatorio()}</div>
    <div id="relatorio" aria-live="polite"></div>`;
  ligarControles();
  await atualizarRelatorio();
}

async function renderRelatorios() {
  relAlunos.linhas = null;                         // entrou de novo na tela: busca dados novos
  conteudo().innerHTML = `
    <div class="cabeca-tela">
      <h2>Relatórios</h2>
      <div class="abas-relatorio" role="group" aria-label="Tipo de relatório">
        <button type="button" data-aba-relatorio="frequencia" aria-pressed="false">Frequência</button>
        <button type="button" data-aba-relatorio="alunos" aria-pressed="false">Alunos e planos</button>
      </div>
    </div>
    <div id="aba-relatorio"></div>`;
  document.querySelectorAll('[data-aba-relatorio]').forEach((botao) => {
    botao.onclick = () => {
      if (botao.dataset.abaRelatorio === abaRelatorio) return;
      abaRelatorio = botao.dataset.abaRelatorio;
      mostrarAbaRelatorio().catch(abaRelatorio === 'alunos' ? erroNoRelatorioAlunos : erroNoRelatorio);
    };
  });
  await mostrarAbaRelatorio();
}

async function atualizarRelatorio() {
  limparGraficosRelatorio();
  const numeroDoPedido = ++pedidoRelatorio;
  const { tipo } = filtroRelatorio;
  const intervalo = intervaloDoPeriodo(tipo, tipo === 'dia' ? filtroRelatorio.dia : filtroRelatorio.mes);
  presencasDoRelatorio = [];
  document.getElementById('baixar-planilha').disabled = true;
  document.getElementById('relatorio').innerHTML = '<p class="carregando">Carregando relatório...</p>';
  if (!intervalo) {
    document.getElementById('relatorio').innerHTML = '<p class="erro">Escolha uma data válida.</p>';
    return;
  }

  const dados = await buscarDadosDoRelatorio(intervalo);
  // o gerente já pediu outro período ou saiu da tela
  if (numeroDoPedido !== pedidoRelatorio || !document.getElementById('relatorio')) return;
  presencasDoRelatorio = dados.presencas;
  document.getElementById('baixar-planilha').disabled = !dados.presencas.length;

  const ids = Object.keys(MODALIDADES);
  const resumo = resumoDePresencas(dados.presencas);
  const porHora = chegadasPorHora(dados.presencas);
  const pico = horaDePico(porHora);
  const faixa = faixaDeHoras(porHora);
  const captacao = captacaoPorModalidade(dados.experimentais, dados.planos, ids, intervalo);
  const porModalidade = presencaPorModalidade(dados.presencas, dados.planos, ids, intervalo).sort((a, b) => b.alunos - a.alunos);
  const totalExperimentais = captacao.reduce((s, c) => s + c.agendadas, 0);
  const totalAssinaturas = captacao.reduce((s, c) => s + c.assinaturas, 0);

  let cartoesDoPeriodo;
  let blocoDoPeriodo;
  if (tipo === 'dia') {
    cartoesDoPeriodo = `
      ${cartao(resumo.alunos, 'Alunos no dia')}
      ${cartao(resumo.visitas, 'Entradas registradas')}
      ${cartao(pico ? nomeDaHora(pico.hora) : '-', 'Horário de pico', '', pico ? `${pico.total} chegada(s)` : 'Sem chegadas')}
      ${cartao(formatarMinutos(resumo.permanenciaMedia), 'Tempo médio na academia')}`;
    blocoDoPeriodo = tabelaDeChegadasHtml(dados.presencas);
  } else {
    const porDia = alunosPorDia(dados.presencas, intervalo.inicio);
    const diasComMovimento = porDia.filter((d) => d.alunos > 0);
    const media = diasComMovimento.length ? Math.round(diasComMovimento.reduce((s, d) => s + d.alunos, 0) / diasComMovimento.length) : 0;
    const melhorDia = diaMaisMovimentado(porDia);
    cartoesDoPeriodo = `
      ${cartao(resumo.alunos, 'Alunos diferentes no mês')}
      ${cartao(resumo.visitas, 'Entradas no mês')}
      ${cartao(media, 'Média de alunos por dia aberto')}
      ${cartao(pico ? nomeDaHora(pico.hora) : '-', 'Horário de pico', '', pico ? `${pico.total} chegadas no mês` : 'Sem chegadas')}
      ${cartao(melhorDia ? `Dia ${melhorDia.dia}` : '-', 'Dia mais movimentado', '', melhorDia ? `${melhorDia.alunos} alunos` : '')}
      ${cartao(formatarMinutos(resumo.permanenciaMedia), 'Tempo médio na academia')}`;
    blocoDoPeriodo = `
      <section class="bloco">
        <h3>Alunos por dia</h3>
        <div class="grafico__area"><canvas id="g-dias" aria-label="Alunos diferentes em cada dia do mês" role="img"></canvas></div>
      </section>
      <section class="bloco">
        <h3>Quando a academia enche</h3>
        <p class="bloco__nota">Chegadas somadas no mês, por dia da semana e hora.</p>
        ${resumo.visitas ? mapaDeCalorHtml(mapaSemanaHora(dados.presencas), faixa) : vazioHtml('Nenhuma entrada registrada neste mês.')}
      </section>`;
    // desenhado depois que o HTML existir
    setTimeout(() => {
      if (numeroDoPedido !== pedidoRelatorio || typeof Chart === 'undefined' || !document.getElementById('g-dias')) return;
      const destaque = melhorDia ? melhorDia.dia - 1 : -1;
      desenharGraficoDeBarras('g-dias', porDia.map((d) => d.dia), porDia.map((d) => d.alunos), destaque, 'aluno(s)');
    });
  }

  const horasMostradas = [];
  for (let h = faixa[0]; h <= faixa[1]; h++) horasMostradas.push(h);

  document.getElementById('relatorio').innerHTML = `
    <p class="periodo__titulo">${tituloDoPeriodo(tipo, intervalo)}</p>
    <div class="cards">${cartoesDoPeriodo}</div>

    <section class="bloco">
      <h3>Horários de chegada</h3>
      ${resumo.visitas
        ? '<div class="grafico__area"><canvas id="g-horas" aria-label="Chegadas por hora" role="img"></canvas></div>'
        : vazioHtml(tipo === 'dia' ? 'Nenhuma entrada registrada neste dia.' : 'Nenhuma entrada registrada neste mês.')}
    </section>

    ${blocoDoPeriodo}

    <section class="bloco">
      <h3>Captação por modalidade</h3>
      <p class="bloco__nota">${totalExperimentais} aula(s) experimental(is) e ${totalAssinaturas} nova(s) assinatura(s) no período. Assinatura com várias modalidades conta em cada uma.</p>
      ${tabelaDeCaptacaoHtml(captacao)}
    </section>

    <section class="bloco">
      <h3>Quem veio, por modalidade do plano</h3>
      <p class="bloco__nota">A entrada não registra a modalidade: o aluno conta em cada modalidade do plano dele.</p>
      <ul class="barras">
        ${porModalidade.map((m) => `
          <li><span>${esc(MODALIDADES[m.id])}</span>
            <span class="barras__trilho"><span class="barras__valor" style="width:${resumo.alunos ? Math.round((m.alunos / resumo.alunos) * 100) : 0}%"></span></span>
            <strong>${m.alunos}</strong></li>`).join('')}
      </ul>
    </section>`;

  if (typeof Chart === 'undefined') {
    document.querySelectorAll('.grafico__area').forEach((area) => { area.outerHTML = '<p class="erro">Não foi possível carregar os gráficos. Verifique a conexão com a internet.</p>'; });
    return;
  }
  if (resumo.visitas) {
    desenharGraficoDeBarras('g-horas', horasMostradas.map(nomeDaHora), horasMostradas.map((h) => porHora[h]),
      pico ? pico.hora - faixa[0] : -1, 'chegada(s)');
  }
}
