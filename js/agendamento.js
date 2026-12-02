/* Aula experimental em passos: modalidade, dia, horário e dados.
   A reserva usa as mesmas funções do banco de antes (available_slots e book_trial). */
const estado = { modalidades: [], horario: null, pedida: null, dadosConta: null };
const campo = (id) => document.getElementById(id);
const POUCAS_VAGAS = 2;                        // a partir daqui aparece o selo "Poucas vagas"
const DIAS_PARA_AGENDAR = 60;                  // até quantos dias à frente dá para marcar (igual ao book_trial)
let pedidoHorarios = 0;                        // descarta respostas antigas quando a pessoa troca de opção rápido

// Telefone: máscara e validação em js/telefone.js (formatarTelefone, telefoneValido)

// Mensagem do banco em português; falha de rede vira texto claro
function mensagemDeErro(error) {
  const texto = (error && error.message) || '';
  if (/fetch|network|Failed/i.test(texto)) return 'Sem conexão com o servidor. Confira a internet e tente de novo.';
  return texto || 'Não foi possível concluir. Tente de novo em instantes.';
}

function mostrarRetorno(texto, tipo) {
  const el = campo('retorno');
  el.textContent = texto || '';
  el.className = tipo ? `retorno retorno--${tipo}` : 'retorno';
}

function modalidadeEscolhida() {
  const marcada = document.querySelector('[name=modalidade]:checked');
  return marcada ? estado.modalidades.find((m) => m.id === marcada.value) : null;
}

// Só natação e hidroginástica dependem da faixa etária
const faixaEtaria = (modalidade) => (modalidade && modalidade.age_rule ? campo('faixa').value : 'adulto');

// Libera cada passo quando o anterior está preenchido
function atualizarPassos() {
  const modalidade = modalidadeEscolhida();
  const liberados = [true, !!modalidade, !!modalidade && !!campo('data').value, !!estado.horario];
  liberados.forEach((liberado, i) => {
    const passo = campo(`passo-${i + 1}`);
    passo.disabled = !liberado;
    passo.classList.remove('passo--ativo');
  });
  campo(`passo-${liberados.lastIndexOf(true) + 1}`).classList.add('passo--ativo');
}

// ---------- Modalidades (vêm do banco) ----------
function aplicarModalidadePedida() {
  if (!estado.pedida) return;
  const opcao = document.querySelector(`[name=modalidade][value="${estado.pedida}"]`);
  if (!opcao) return;
  opcao.checked = true;
  opcao.dispatchEvent(new Event('change', { bubbles: true }));
  estado.pedida = null;
}

// Usada pelo botão "Agendar aula de..." da seção Modalidades
function escolherModalidade(id) {
  estado.pedida = id;
  aplicarModalidadePedida();
}

async function carregarModalidades() {
  if (!sb) return mostrarRetorno('Não foi possível carregar o agendamento. Confira a internet ou chame a gente no WhatsApp.', 'erro');
  const { data, error } = await sb.from('modalities').select('*').eq('trial', true).order('name');
  if (error) return mostrarRetorno('Não foi possível carregar as modalidades. Tente novamente em instantes.', 'erro');
  estado.modalidades = data;
  campo('modalidades-opcoes').innerHTML = data.map((m) => `
    <label class="opcao">
      <input type="radio" name="modalidade" value="${esc(m.id)}">
      <span class="opcao__corpo">${esc(m.name)}</span>
    </label>`).join('');
  // Veio de um link com ?modalidade=natacao (home, página de modalidades): já marca
  const pedidaNaUrl = modalidadeDaUrl(location.search, data.map((m) => m.id));
  if (pedidaNaUrl) estado.pedida = pedidaNaUrl;
  aplicarModalidadePedida();
}

// ---------- Horários ----------
function horarioHtml(h) {
  const lotado = h.spots_left <= 0;
  const poucas = !lotado && h.spots_left <= POUCAS_VAGAS;
  const selo = lotado ? '<em class="selo selo--lotado">Lotado</em>'
    : poucas ? '<em class="selo selo--aviso">Poucas vagas</em>' : '';
  return `
    <label class="opcao">
      <input type="radio" name="horario" value="${h.slot_id}" ${lotado ? 'disabled' : ''}>
      <span class="opcao__corpo"><strong>${h.start_time.slice(0, 5)}</strong><small>${h.duration_min} min</small>${selo}</span>
    </label>`;
}

async function carregarHorarios() {
  const numeroDoPedido = ++pedidoHorarios;
  estado.horario = null;
  const modalidade = modalidadeEscolhida();
  const data = campo('data').value;
  const caixa = campo('horarios');

  campo('caixa-faixa').hidden = !(modalidade && modalidade.age_rule);
  const faixa = faixaEtaria(modalidade);
  campo('aviso-duracao').textContent = faixa === 'adulto'
    ? 'Adultos têm aula de 60 minutos.'
    : 'Crianças e idosos têm aula de no máximo 45 minutos. Mostramos só horários compatíveis.';
  atualizarPassos();

  if (!modalidade || !data) {
    caixa.innerHTML = '<p class="aviso">Escolha a modalidade e o dia para ver os horários.</p>';
    return;
  }

  if (data < hoje() || data > somarDias(DIAS_PARA_AGENDAR)) {
    caixa.innerHTML = `<p class="aviso">Escolha uma data entre hoje e os próximos ${DIAS_PARA_AGENDAR} dias.</p>`;
    return;
  }

  caixa.innerHTML = '<p class="aviso">Buscando horários...</p>';
  const { data: horarios, error } = await sb.rpc('available_slots', { p_modality: modalidade.id, p_date: data, p_age: faixa });
  if (numeroDoPedido !== pedidoHorarios) return;          // a pessoa já trocou a modalidade, o dia ou a idade
  if (error) {
    caixa.innerHTML = '<p class="aviso">Erro ao consultar horários. Tente novamente.</p>';
    return;
  }
  caixa.innerHTML = horarios.length ? horarios.map(horarioHtml).join('') : '<p class="aviso">Sem horários nesta data. Tente outro dia.</p>';
}

// ---------- Reserva ----------
async function confirmarAgendamento(evento) {
  evento.preventDefault();
  mostrarRetorno();

  const modalidade = modalidadeEscolhida();
  if (!modalidade || !estado.horario) return mostrarRetorno('Escolha modalidade, dia e horário.', 'erro');
  if (campo('nome').value.trim().length < 3) return mostrarRetorno('Escreva o nome completo.', 'erro');
  if (!telefoneValido(campo('telefone').value)) return mostrarRetorno('Escreva o telefone com DDD, por exemplo (11) 91234-5678.', 'erro');
  if (!campo('email').value.trim() || !campo('email').validity.valid) return mostrarRetorno('Confira o e-mail: falta o @ ou o domínio.', 'erro');

  campo('confirmar').disabled = true;
  const { data, error } = await sb.rpc('book_trial', {
    p_name: campo('nome').value,
    p_phone: campo('telefone').value,
    p_email: campo('email').value,
    p_slot: estado.horario,
    p_date: campo('data').value,
    p_age: faixaEtaria(modalidade),
    p_notes: campo('observacoes').value || null,
  });

  campo('confirmar').disabled = false;
  if (error) {
    mostrarRetorno(mensagemDeErro(error), 'erro');
    // Só recarrega os horários quando o problema é a vaga; nos outros casos a escolha continua marcada
    if (/lotada|indispon|bloqueada|Data inválida/i.test(error.message || '')) carregarHorarios();
    return;
  }

  mostrarRetorno(
    `Aula confirmada: ${data.modality}, ${formatarData(data.date)} às ${data.time.slice(0, 5)} (${data.duration} min). Chegue 10 minutos antes.`,
    'ok'
  );
  mostrarBilhete(data);
  campo('formulario').reset();
  campo('horarios').innerHTML = '<p class="aviso">Escolha a modalidade e o dia para ver os horários.</p>';
  campo('caixa-faixa').hidden = true;
  estado.horario = null;
  atualizarPassos();
}

// Bilhete da aula confirmada: janela em destaque com modalidade, dia, hora e duração
function mostrarBilhete(reserva) {
  const hora = reserva.time.slice(0, 5);
  const diaDaSemana = new Date(`${reserva.date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' });
  const { caixa, fechar } = abrirModal(`
    <div class="bilhete">
      <div class="bilhete__topo">
        <span class="bilhete__rotulo">Aula experimental · reserva feita</span>
        <h2 class="bilhete__titulo">Aula confirmada</h2>
      </div>
      <dl class="bilhete__dados">
        <div class="bilhete__item bilhete__item--largo"><dt>Modalidade</dt><dd>${esc(reserva.modality)}</dd></div>
        <div class="bilhete__item"><dt>Dia</dt><dd>${formatarData(reserva.date)}<small>${esc(diaDaSemana)}</small></dd></div>
        <div class="bilhete__item"><dt>Hora</dt><dd>${hora}</dd></div>
        <div class="bilhete__item"><dt>Duração</dt><dd>${reserva.duration} min</dd></div>
      </dl>
      <p class="bilhete__aviso">Chegue 10 minutos antes.</p>
      <div class="bilhete__acoes"><button class="btn btn--bloco" type="button" data-fechar autofocus>Entendi</button></div>
    </div>`, { classe: 'modal--bilhete', rotulo: `Aula confirmada: ${reserva.modality}, ${formatarData(reserva.date)} às ${hora}` });
  caixa.querySelector('[data-fechar]').addEventListener('click', () => fechar());
}

// ---------- Preenchimento automático (quem já está logado) ----------
async function prepararPreenchimento() {
  if (!sb) return;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return;
  const user = session.user;
  const [aluno, perfil] = await Promise.all([
    sb.from('students').select('name,phone').eq('user_id', user.id).maybeSingle(),
    sb.from('profiles').select('name').eq('id', user.id).maybeSingle(),
  ]);
  estado.dadosConta = {
    nome: (aluno.data && aluno.data.name) || (perfil.data && perfil.data.name) || (user.user_metadata && user.user_metadata.name) || '',
    email: user.email,
    telefone: (aluno.data && aluno.data.phone) || '',
  };
  campo('preencher-dados').hidden = false;
}

function preencherComDadosDaConta() {
  const dados = estado.dadosConta;
  if (!dados) return;
  campo('nome').value = dados.nome;
  campo('email').value = dados.email;
  if (dados.telefone) campo('telefone').value = formatarTelefone(dados.telefone);
  (dados.telefone ? campo('observacoes') : campo('telefone')).focus();
}

function iniciarAgendamento() {
  campo('data').min = hoje();
  campo('data').max = somarDias(DIAS_PARA_AGENDAR);
  campo('modalidades-opcoes').addEventListener('change', carregarHorarios);
  campo('faixa').addEventListener('change', carregarHorarios);
  campo('data').addEventListener('change', carregarHorarios);
  campo('horarios').addEventListener('change', (e) => {
    estado.horario = e.target.value;
    atualizarPassos();
  });
  campo('formulario').addEventListener('submit', confirmarAgendamento);
  campo('preencher-dados').addEventListener('click', preencherComDadosDaConta);
  // Telefone: só números, com a máscara (11) 91234-5678 e no máximo 11 dígitos
  campo('telefone').addEventListener('input', (e) => { e.target.value = formatarTelefone(e.target.value); });
  prepararPreenchimento();
  atualizarPassos();
  carregarModalidades();
}

iniciarAgendamento();
