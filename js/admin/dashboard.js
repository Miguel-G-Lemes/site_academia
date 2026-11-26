/* Painel: tela "Hoje". O que o gerente precisa ver ao abrir o dia:
   quem está na academia, chegadas por hora, aulas experimentais e planos que pedem atenção. */

function barrasDeHorasHtml(porHora, pico) {
  const [primeira, ultima] = faixaDeHoras(porHora);
  const maior = Math.max(1, ...porHora);
  const horaAtual = new Date().getHours();
  const colunas = [];
  for (let h = primeira; h <= ultima; h++) {
    const altura = Math.round((porHora[h] / maior) * 100);
    const classes = ['horas__coluna', pico && pico.hora === h ? 'horas__coluna--pico' : '', h === horaAtual ? 'horas__coluna--agora' : ''].join(' ');
    colunas.push(`
      <li class="${classes}" title="${h}h: ${porHora[h]} chegada(s)">
        <span class="horas__barra" style="height:${altura}%"></span>
        <span class="horas__total">${porHora[h] || ''}</span>
        <span class="horas__rotulo">${h}h</span>
      </li>`);
  }
  return `<ol class="horas" aria-label="Chegadas por hora hoje">${colunas.join('')}</ol>`;
}

function linhaDeVencimento(p) {
  const vencido = p.end_date < hoje();
  return `
    <tr>
      <td>${esc(p.students ? p.students.name : 'Aluno removido')}</td>
      <td>${esc(rotulo(p.kind))}</td>
      <td class="num">${formatarData(p.end_date)}</td>
      <td><span class="selo ${vencido ? 'venc' : 'prox'}">${vencido ? 'vencido' : 'vence em breve'}</span></td>
    </tr>`;
}

async function renderPainel() {
  const inicioMes = intervaloDoPeriodo('mes', hoje().slice(0, 7)).inicio.toISOString();   // meia-noite local, não UTC
  const inicioDoDia = intervaloDoPeriodo('dia', hoje()).inicio.toISOString();
  const contagem = { count: 'exact', head: true };

  const planosVigentes = (tipo) => sb.from('student_plans').select('*', contagem).eq('status', 'ativo').eq('kind', tipo).gte('end_date', hoje());

  const [ativos, novosNoMes, mensais, anuais, experimentaisHoje, presencas, planosR, experimentaisR, planosEmDia] = await Promise.all([
    contar(sb.from('students').select('*', contagem).eq('active', true)),
    contar(sb.from('students').select('*', contagem).gte('created_at', inicioMes)),
    contar(planosVigentes('mensal')),
    contar(planosVigentes('anual')),
    contar(sb.from('trial_bookings').select('*', contagem).eq('on_date', hoje()).neq('status', 'cancelada')),
    buscarTodos(() => sb.from('attendance').select('id,student_id,check_in,check_out').gte('check_in', inicioDoDia).order('id')),
    // planos vencidos nos últimos 30 dias ou que vencem nos próximos 7
    sb.from('student_plans').select('id,kind,end_date,students(name)').eq('status', 'ativo')
      .gte('end_date', somarDias(-30)).lte('end_date', somarDias(7)).order('end_date', { ascending: false }),
    sb.from('trial_bookings').select('id,name,on_date,modality_id,status,class_slots(start_time)')
      .gte('on_date', hoje()).neq('status', 'cancelada').order('on_date').limit(20),
    // planos em dia com o aluno: base do gráfico de alunos ativos por modalidade
    buscarTodos(() => sb.from('student_plans').select('id,kind,status,start_date,end_date,modality_ids,students(id,name,active,created_at)')
      .eq('status', 'ativo').gte('end_date', hoje()).order('id')),
  ]);
  if (planosR.error) throw planosR.error;
  if (experimentaisR.error) throw experimentaisR.error;

  if (telaAtual !== 'painel') return;            // o gerente já mudou de tela enquanto carregava
  const naAcademia = presencas.filter(estaNaAcademia).length;
  const resumo = resumoDePresencas(presencas);
  const porHora = chegadasPorHora(presencas);
  const pico = horaDePico(porHora);

  const atencao = planosR.data || [];
  // Próximas aulas na ordem de data e horário (o banco só ordena pela data)
  const horaDaAula = (b) => (b.class_slots ? b.class_slots.start_time : '');
  const experimentais = (experimentaisR.data || [])
    .sort((a, b) => a.on_date.localeCompare(b.on_date) || horaDaAula(a).localeCompare(horaDaAula(b))).slice(0, 8);

  conteudo().innerHTML = `
    <h2>Hoje</h2>
    <div class="cards cards--destaque">
      ${cartao(naAcademia, 'Na academia agora', 'ok')}
      ${cartao(resumo.alunos, 'Alunos que vieram hoje')}
      ${cartao(pico ? `${pico.hora}h` : '-', 'Horário mais cheio hoje', '', pico ? `${pico.total} chegada(s)` : 'Ainda sem chegadas')}
      ${cartao(experimentaisHoje, 'Aulas experimentais hoje')}
    </div>

    <section class="bloco">
      <div class="bloco__cabeca">
        <h3>Chegadas de hoje</h3>
        <button type="button" class="btn-link" data-ir="relatorios">Ver relatórios do mês</button>
      </div>
      ${resumo.visitas ? barrasDeHorasHtml(porHora, pico) : vazioHtml('Ninguém registrou entrada hoje ainda.')}
    </section>

    <div class="duas-colunas">
      <section class="bloco">
        <h3>Próximas aulas experimentais</h3>
        <div class="tabela"><table>
          <tr><th>Data</th><th>Hora</th><th>Nome</th><th>Modalidade</th><th>Status</th></tr>
          ${experimentais.map((b) => `
            <tr>
              <td class="num">${b.on_date === hoje() ? '<strong>Hoje</strong>' : formatarData(b.on_date)}</td>
              <td class="num">${b.class_slots ? b.class_slots.start_time.slice(0, 5) : '-'}</td>
              <td>${esc(b.name)}</td><td>${esc(MODALIDADES[b.modality_id])}</td><td>${esc(rotulo(b.status))}</td>
            </tr>`).join('') || linhaVazia(5, 'Nenhuma aula experimental marcada.')}
        </table></div>
      </section>

      <section class="bloco">
        <h3>Planos que pedem atenção</h3>
        <div class="tabela"><table>
          <tr><th>Aluno</th><th>Plano</th><th class="num">Vencimento</th><th>Situação</th></tr>
          ${atencao.slice(0, 10).map(linhaDeVencimento).join('') || linhaVazia(4, 'Nenhum plano vencendo nos próximos 7 dias.')}
        </table></div>
        ${atencao.length > 10 ? `<p class="bloco__nota">Mais ${atencao.length - 10} plano(s) na tela Alunos.</p>` : ''}
      </section>
    </div>

    <section class="bloco">
      <h3>Visão geral</h3>
      <div class="cards">
        ${cartao(ativos, 'Alunos ativos')}
        ${cartao(mensais, 'Planos mensais')}
        ${cartao(anuais, 'Planos anuais')}
        ${cartao(novosNoMes, 'Novos alunos no mês')}
      </div>
    </section>

    <section class="bloco mod-ativos" id="mod-ativos"></section>`;

  ligarModalidadesAtivas(alunosAtivosPorModalidade(planosEmDia, Object.keys(MODALIDADES), hoje()));
  conteudo().querySelectorAll('[data-ir]').forEach((botao) => { botao.onclick = () => irPara(botao.dataset.ir); });
}
