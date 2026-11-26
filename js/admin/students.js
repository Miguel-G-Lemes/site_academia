/* Painel: alunos, presença do dia, plano e entrada/saída */
// "3 alunos fazem musculação, natação e aeróbico ao mesmo tempo"
function textoTotalAlunos(total, mods) {
  const base = `${total} ${total === 1 ? 'aluno' : 'alunos'}`;
  if (!mods.length) return base;
  const nomes = mods.map((id) => MODALIDADES[id].toLowerCase());
  const lista = nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}` : nomes[0];
  return `${base} ${total === 1 ? 'faz' : 'fazem'} ${lista}${nomes.length > 1 ? ' ao mesmo tempo' : ''}`;
}

function fimDoPlano(inicio, tipo) {
  const data = new Date(`${inicio}T12:00`);
  if (tipo === 'anual') data.setFullYear(data.getFullYear() + 1);
  else data.setMonth(data.getMonth() + 1);
  return data.toLocaleDateString('sv-SE');
}

// situacao: 'ativos' (padrão), 'inativos' ou 'todos'. Aluno desativado não é apagado: o cadastro e o histórico ficam no banco.
// modalidades: ids marcados; mostra só quem faz todas ao mesmo tempo (regras em alunos-filtro.js)
async function renderAlunos(filtros = { busca: '', presenca: '', situacao: 'ativos', modalidades: [] }, focarBusca = false) {
  const situacaoFiltro = filtros.situacao || 'ativos';
  const modsFiltro = filtros.modalidades || [];
  const inicioHoje = new Date();
  inicioHoje.setHours(0, 0, 0, 0);

  // O filtro em attendance.check_in traz só as presenças de hoje de cada aluno
  const { data, error } = await sb.from('students')
    .select('*, student_plans(id,kind,modality_ids,start_date,end_date,status), attendance(id,check_in,check_out)')
    .gte('attendance.check_in', inicioHoje.toISOString())
    .order('name');
  if (error) throw error;

  const lista = data
    .filter((a) => situacaoFiltro === 'todos' || (situacaoFiltro === 'ativos') === a.active)
    .filter((a) => a.name.toLowerCase().includes(filtros.busca.toLowerCase()))
    .filter((a) => !filtros.presenca || (filtros.presenca === 'presente') === a.attendance.length > 0)
    .filter((a) => passaNoFiltroDeModalidades(modalidadesDoAluno(a.student_plans, hoje()), modsFiltro));

  // Cada aluno vira uma linha compacta (sem rolagem lateral): quem é, plano, hoje e botões de ação
  const linhas = lista.map((aluno) => {
    const plano = planoAtual(aluno.student_plans);
    const situacao = situacaoPlano(plano);
    // Todas as modalidades dos planos em vigor (as mesmas que o filtro usa); sem plano em vigor, as do último plano
    const emVigor = modalidadesDoAluno(aluno.student_plans, hoje());
    const idsMods = emVigor.length ? emVigor : (plano ? plano.modality_ids : []);
    const modalidades = idsMods.length ? idsMods.map((id) => MODALIDADES[id]).join(', ') : 'Sem plano';
    const presencas = aluno.attendance.slice().sort((a, b) => a.check_in.localeCompare(b.check_in));
    const entradaAberta = presencas.find((p) => !p.check_out);
    const nome = esc(aluno.name);

    const hojeHtml = presencas.length
      ? `<span class="selo selo--ok">Veio às ${formatarHora(presencas[0].check_in)}</span>`
      : '<span class="selo selo--lotado">Não veio hoje</span>';
    const botaoPresenca = !aluno.active ? ''
      : entradaAberta
      ? `<button type="button" class="acao" data-saida="${entradaAberta.id}" aria-label="Registrar saída de ${nome}">${icone('i-logout')}<span>Saída</span></button>`
      : `<button type="button" class="acao acao--principal" data-entrada="${aluno.id}" aria-label="Registrar entrada de ${nome}">${icone('i-entrada')}<span>Entrada</span></button>`;
    const botaoAtivar = aluno.active
      ? `<button type="button" class="acao acao--perigo" data-desativar="${aluno.id}" aria-label="Desativar ${nome}">${icone('i-pausar')}<span>Desativar</span></button>`
      : `<button type="button" class="acao acao--principal" data-ativar="${aluno.id}" aria-label="Ativar ${nome}">${icone('i-user-check')}<span>Ativar aluno</span></button>`;
    // Plano assinado pelo site fica pendente até a equipe confirmar o pagamento
    const botaoConfirmar = aluno.active && plano && plano.status === 'pendente'
      ? `<button type="button" class="acao acao--principal" data-confirmar="${plano.id}" aria-label="Confirmar pagamento de ${nome}">${icone('i-check')}<span>Confirmar pagamento</span></button>` : '';

    return `
      <li class="aluno ${aluno.active ? '' : 'aluno--inativo'}">
        <div class="aluno__quem"><strong>${nome}</strong><small>${esc(aluno.phone || 'Sem telefone')}</small></div>
        <div class="aluno__plano">
          <span>${plano ? `${esc(rotulo(plano.kind))}, vence ${formatarData(plano.end_date)}` : '-'}</span>
          <small>${esc(modalidades)}</small>
        </div>
        <div class="aluno__selos">${aluno.active ? '' : '<span class="selo selo--lotado">Inativo</span>'}<span class="selo ${situacao.classe}">${situacao.texto}</span>${aluno.active ? hojeHtml : ''}</div>
        <div class="aluno__acoes">${botaoPresenca}${botaoConfirmar}${botaoAtivar}</div>
      </li>`;
  }).join('');

  const filtroSituacao = (valor, texto) => `
    <label class="opcao"><input type="radio" name="f-situacao" value="${valor}" ${situacaoFiltro === valor ? 'checked' : ''}><span class="opcao__corpo">${texto}</span></label>`;
  const filtroPresenca = (valor, texto) => `
    <label class="opcao"><input type="radio" name="f-presenca" value="${valor}" ${filtros.presenca === valor ? 'checked' : ''}><span class="opcao__corpo">${texto}</span></label>`;

  conteudo().innerHTML = `
    <div class="cabeca-tela">
      <h2>Alunos</h2>
      <button type="button" class="btn btn--pequeno" id="abrir-cadastro" aria-expanded="false" aria-controls="novo-aluno">${icone('i-mais')}Novo aluno</button>
    </div>
    <form class="cadastro" id="novo-aluno" hidden>
      <div class="cadastro__campos">
        <input id="n-nome" placeholder="Nome completo" aria-label="Nome completo" required maxlength="120">
        <input id="n-telefone" type="tel" placeholder="Telefone com DDD" aria-label="Telefone" maxlength="20">
        <input id="n-email" type="email" placeholder="E-mail" aria-label="E-mail" maxlength="160">
        <select id="n-tipo" aria-label="Plano"><option value="mensal">Plano mensal</option><option value="anual">Plano anual</option></select>
        <input id="n-inicio" type="date" value="${hoje()}" aria-label="Início do plano" required>
      </div>
      <div class="opcoes" role="group" aria-label="Modalidades">
        ${Object.entries(MODALIDADES).map(([id, nome]) => `<label class="opcao"><input type="checkbox" name="modalidade" value="${id}"><span class="opcao__corpo">${nome}</span></label>`).join('')}
      </div>
      <button class="btn btn--pequeno">Cadastrar aluno</button>
    </form>
    <div class="barra">
      <input id="busca" type="search" placeholder="Buscar por nome" aria-label="Buscar por nome" value="${esc(filtros.busca)}">
      <div class="opcoes" role="radiogroup" aria-label="Situação do aluno">
        ${filtroSituacao('ativos', 'Ativos')}${filtroSituacao('inativos', 'Inativos')}${filtroSituacao('todos', 'Todos')}
      </div>
      <div class="opcoes" role="radiogroup" aria-label="Presença de hoje">
        ${filtroPresenca('', 'Todos')}${filtroPresenca('presente', 'Vieram hoje')}${filtroPresenca('ausente', 'Não vieram')}
      </div>
    </div>
    <div class="filtro-mods" role="group" aria-labelledby="filtro-mods-titulo">
      <span class="filtro-mods__titulo" id="filtro-mods-titulo">Modalidades</span>
      <div class="opcoes">
        ${Object.entries(MODALIDADES).map(([id, nome]) => `<label class="opcao"><input type="checkbox" name="f-mod" value="${id}" ${modsFiltro.includes(id) ? 'checked' : ''}><span class="opcao__corpo">${nome}</span></label>`).join('')}
      </div>
      ${modsFiltro.length ? '<button type="button" class="btn-link" id="limpar-mods">Limpar modalidades</button>' : ''}
    </div>
    <p class="barra__total" role="status">${textoTotalAlunos(lista.length, modsFiltro)}</p>
    <ul class="alunos">${linhas || `<li>${vazioHtml('Nenhum aluno encontrado. Ajuste a busca ou cadastre um novo.')}</li>`}</ul>`;

  const valorPresenca = () => (document.querySelector('[name=f-presenca]:checked') || {}).value || '';
  const valorSituacao = () => (document.querySelector('[name=f-situacao]:checked') || {}).value || 'ativos';
  const valorMods = () => [...document.querySelectorAll('[name=f-mod]:checked')].map((c) => c.value);
  const recarregar = (focar = false, mods = valorMods()) => renderAlunos({ busca: document.getElementById('busca').value, presenca: valorPresenca(), situacao: valorSituacao(), modalidades: mods }, focar).catch(mostrarErro);
  if (focarBusca) {                                // a tela foi refeita enquanto digitava: devolve o cursor ao campo
    const busca = document.getElementById('busca');
    busca.focus();
    busca.setSelectionRange(busca.value.length, busca.value.length);
  }
  // Busca ao digitar (com pequena espera) e filtro na hora do clique: não precisa de botão "Filtrar"
  let espera;
  document.getElementById('busca').oninput = () => { clearTimeout(espera); espera = setTimeout(() => recarregar(true), 350); };
  document.querySelectorAll('[name=f-presenca], [name=f-situacao], [name=f-mod]').forEach((r) => { r.onchange = () => recarregar(); });
  const limparMods = document.getElementById('limpar-mods');
  if (limparMods) limparMods.onclick = () => recarregar(false, []);
  const botaoCadastro = document.getElementById('abrir-cadastro');
  botaoCadastro.onclick = () => {
    const form = document.getElementById('novo-aluno');
    form.hidden = !form.hidden;
    botaoCadastro.setAttribute('aria-expanded', String(!form.hidden));
    if (!form.hidden) document.getElementById('n-nome').focus();
  };
  document.getElementById('novo-aluno').onsubmit = (e) => cadastrarAluno(e, () => recarregar());

  document.querySelectorAll('[data-entrada]').forEach((b) => {
    b.onclick = async () => {
      b.disabled = true;                             // evita entrada dupla com clique duplo
      const { error: e } = await sb.from('attendance').insert({ student_id: b.dataset.entrada });
      aviso(e ? e.message : 'Entrada registrada', !!e);
      recarregar();
    };
  });
  document.querySelectorAll('[data-saida]').forEach((b) => {
    b.onclick = async () => {
      b.disabled = true;
      const { error: e } = await sb.from('attendance').update({ check_out: new Date().toISOString() }).eq('id', b.dataset.saida);
      aviso(e ? e.message : 'Saída registrada', !!e);
      recarregar();
    };
  });
  // Desativar e ativar só mudam students.active: nada é apagado
  const mudarSituacao = async (id, ativo) => {
    const { error: e } = await sb.from('students').update({ active: ativo }).eq('id', id);
    aviso(e ? e.message : (ativo ? 'Aluno ativado' : 'Aluno desativado'), !!e);
    recarregar();
  };
  document.querySelectorAll('[data-desativar]').forEach((b) => {
    b.onclick = async () => {
      const confirmado = await confirmarAcao({ titulo: 'Desativar aluno?', texto: 'O aluno sai da lista de ativos e não registra mais presença. Cadastro, plano e histórico continuam guardados. Você pode ativar de novo quando quiser.', confirmar: 'Desativar', cancelar: 'Voltar' });
      if (confirmado) await mudarSituacao(b.dataset.desativar, false);
    };
  });
  document.querySelectorAll('[data-ativar]').forEach((b) => {
    b.onclick = () => { b.disabled = true; mudarSituacao(b.dataset.ativar, true); };
  });
  document.querySelectorAll('[data-confirmar]').forEach((b) => {
    b.onclick = async () => {
      b.disabled = true;
      const { error: e } = await sb.from('student_plans')
        .update({ status: 'ativo' }).eq('id', b.dataset.confirmar).eq('status', 'pendente');
      aviso(e ? e.message : 'Pagamento confirmado, plano ativo', !!e);
      recarregar();
    };
  });
}

async function cadastrarAluno(evento, recarregar) {
  evento.preventDefault();
  const modalidades = [...document.querySelectorAll('[name=modalidade]:checked')].map((c) => c.value);
  if (!modalidades.length) return aviso('Marque ao menos uma modalidade', true);

  const novo = await sb.from('students').insert({
    name: document.getElementById('n-nome').value,
    phone: document.getElementById('n-telefone').value || null,
    email: document.getElementById('n-email').value || null,
  }).select('id').single();
  if (novo.error) return aviso(novo.error.code === '23505' ? 'Já existe aluno com este e-mail' : novo.error.message, true);

  const inicio = document.getElementById('n-inicio').value;
  const tipo = document.getElementById('n-tipo').value;
  const plano = await sb.from('student_plans').insert({
    student_id: novo.data.id, kind: tipo, modality_ids: modalidades,
    start_date: inicio, end_date: fimDoPlano(inicio, tipo),
  });
  aviso(plano.error ? plano.error.message : 'Aluno cadastrado', !!plano.error);
  recarregar();
}
