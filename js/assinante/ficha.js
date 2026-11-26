/* Minha ficha: o próprio aluno monta o treino escolhendo exercícios da biblioteca.
   Cada exercício tem séries, repetições, descanso e observação. Depende de exercicios.js e timer.js. */
const ficha = { fichas: [], atualId: null, itens: [] };
const nomeDoExercicio = (id) => (exercicios.lista.find((ex) => ex.id === id) || { name: 'Exercício removido' }).name;
const fichaAtual = () => ficha.fichas.find((f) => f.id === ficha.atualId);

async function carregarFichas() {
  const { data } = await sb.from('workout_sheets').select('id,name').eq('student_id', area.alunoId).order('created_at');
  ficha.fichas = data || [];
  if (!fichaAtual()) ficha.atualId = ficha.fichas.length ? ficha.fichas[0].id : null;
  await carregarItens();
}

async function carregarItens() {
  if (!ficha.atualId) { ficha.itens = []; return desenharFicha(); }
  const { data } = await sb.from('workout_items').select('*').eq('sheet_id', ficha.atualId).order('position');
  ficha.itens = data || [];
  desenharFicha();
}

function itemFichaHtml(item, indice) {
  return `
    <li class="ficha__item" data-item="${item.id}">
      <h3>${esc(nomeDoExercicio(item.exercise_id))}</h3>
      <div class="ficha__campos">
        <label class="campo">Séries<input type="number" min="1" max="20" value="${item.sets}" data-campo="sets"></label>
        <label class="campo">Repetições<input value="${esc(item.reps)}" maxlength="20" data-campo="reps"></label>
        <label class="campo">Descanso (s)<input type="number" min="0" max="900" value="${item.rest_seconds}" data-campo="rest_seconds"></label>
        <label class="campo ficha__nota">Observação<input value="${esc(item.notes || '')}" maxlength="120" data-campo="notes"></label>
      </div>
      <div class="ficha__acoes">
        <button type="button" class="btn btn--ghost btn--pequeno" data-acao="descanso">Iniciar descanso</button>
        <button type="button" class="btn btn--ghost btn--pequeno" data-acao="subir" ${indice === 0 ? 'disabled' : ''} aria-label="Mover para cima">↑</button>
        <button type="button" class="btn btn--ghost btn--pequeno" data-acao="descer" ${indice === ficha.itens.length - 1 ? 'disabled' : ''} aria-label="Mover para baixo">↓</button>
        <button type="button" class="btn btn--ghost btn--pequeno" data-acao="remover">Remover</button>
      </div>
    </li>`;
}

// Todos os exercícios da biblioteca, agrupados por modalidade; o filtro ao lado limita a uma modalidade
function desenharOpcoesDeExercicio() {
  const filtro = campo('ficha-filtro').value;
  const disponiveis = exercicios.lista.filter((ex) => !filtro || ex.modality_id === filtro);
  const select = campo('ficha-exercicio');
  const anterior = select.value;
  const botao = campo('ficha-adicionar').querySelector('button[type=submit], button:not([type])');
  select.disabled = botao.disabled = !disponiveis.length;
  if (!disponiveis.length) {
    select.innerHTML = `<option value="">${exercicios.lista.length ? 'Nenhum exercício nesta modalidade' : 'A biblioteca ainda não tem exercícios'}</option>`;
    return;
  }
  const grupos = new Map();
  disponiveis.forEach((ex) => {
    const nome = MODALIDADES[ex.modality_id] || 'Todas as modalidades';
    if (!grupos.has(nome)) grupos.set(nome, []);
    grupos.get(nome).push(ex);
  });
  select.innerHTML = '<option value="">Escolha um exercício</option>' + [...grupos].map(([nome, lista]) =>
    `<optgroup label="${esc(nome)}">${lista.map((ex) => `<option value="${ex.id}">${esc(ex.name)}</option>`).join('')}</optgroup>`).join('');
  if (disponiveis.some((ex) => ex.id === anterior)) select.value = anterior;
}

function desenharFicha() {
  campo('ficha-escolha').innerHTML = ficha.fichas.map((f) => `<option value="${f.id}" ${f.id === ficha.atualId ? 'selected' : ''}>${esc(f.name)}</option>`).join('') || '<option value="">Nenhuma ficha</option>';
  campo('ficha-excluir').hidden = !ficha.atualId;
  campo('ficha-adicionar').hidden = !ficha.atualId;
  desenharOpcoesDeExercicio();
  campo('ficha-itens').innerHTML = !ficha.atualId
    ? vazioHtml('Crie a sua primeira ficha, por exemplo "Treino A".')
    : ficha.itens.length ? `<ol class="ficha__lista">${ficha.itens.map(itemFichaHtml).join('')}</ol>` : vazioHtml(exercicios.lista.length ? 'Ficha vazia. Escolha um exercício abaixo para começar.' : 'Ficha vazia. A equipe ainda está montando a biblioteca de exercícios.');
}

async function criarFicha(evento) {
  evento.preventDefault();
  const nome = campo('ficha-nome').value.trim();
  if (!nome) return;
  const { data, error } = await sb.from('workout_sheets').insert({ student_id: area.alunoId, name: nome }).select('id').single();
  if (error) return mostrarAvisoFicha(error.message);
  campo('ficha-nome').value = '';
  ficha.atualId = data.id;
  await carregarFichas();
}

async function excluirFicha() {
  const confirmado = await confirmarAcao({ titulo: 'Excluir ficha?', texto: `A ficha "${esc(fichaAtual().name)}" e os exercícios dela serão apagados.`, confirmar: 'Excluir', cancelar: 'Voltar' });
  if (!confirmado) return;
  await sb.from('workout_sheets').delete().eq('id', ficha.atualId);
  ficha.atualId = null;
  await carregarFichas();
}

async function adicionarItem(evento) {
  evento.preventDefault();
  const exercicioId = campo('ficha-exercicio').value;
  if (!exercicioId) return;
  const posicao = ficha.itens.length ? Math.max(...ficha.itens.map((i) => i.position)) + 1 : 0;
  const { error } = await sb.from('workout_items').insert({ sheet_id: ficha.atualId, exercise_id: exercicioId, position: posicao });
  if (error) return mostrarAvisoFicha(error.message);
  await carregarItens();
}

async function trocarPosicao(indice, destino) {
  const a = ficha.itens[indice];
  const b = ficha.itens[destino];
  await Promise.all([
    sb.from('workout_items').update({ position: b.position }).eq('id', a.id),
    sb.from('workout_items').update({ position: a.position }).eq('id', b.id),
  ]);
  await carregarItens();
}

function mostrarAvisoFicha(texto) {
  campo('ficha-retorno').textContent = texto;
  campo('ficha-retorno').className = 'retorno retorno--erro';
}

function aoMexerNoItem(evento) {
  const entrada = evento.target.closest('[data-campo]');
  if (!entrada) return;
  const id = entrada.closest('[data-item]').dataset.item;
  const valor = entrada.type === 'number' ? Number(entrada.value) : entrada.value.trim();
  sb.from('workout_items').update({ [entrada.dataset.campo]: valor }).eq('id', id).then(({ error }) => { if (error) mostrarAvisoFicha('Valor inválido. Confira os números.'); });
  const item = ficha.itens.find((i) => i.id === id);
  if (item) item[entrada.dataset.campo] = valor;
}

async function aoClicarNoItem(evento) {
  const botao = evento.target.closest('[data-acao]');
  if (!botao) return;
  const id = botao.closest('[data-item]').dataset.item;
  const indice = ficha.itens.findIndex((i) => i.id === id);
  const item = ficha.itens[indice];
  if (botao.dataset.acao === 'remover') { await sb.from('workout_items').delete().eq('id', id); return carregarItens(); }
  if (botao.dataset.acao === 'subir') return trocarPosicao(indice, indice - 1);
  if (botao.dataset.acao === 'descer') return trocarPosicao(indice, indice + 1);
  if (botao.dataset.acao === 'descanso') {                      // leva o tempo de descanso da ficha para o timer
    campo('aba-descanso').click();
    definirDescanso(Math.max(1, item.rest_seconds));
    alternarDescanso();
    campo('timer').scrollIntoView({ behavior: 'smooth' });
  }
}

async function iniciarFicha() {
  campo('ficha-filtro').innerHTML = opcoesDeModalidade(exercicios.permitidas);
  campo('ficha-filtro').addEventListener('change', desenharOpcoesDeExercicio);
  campo('ficha-nova').addEventListener('submit', criarFicha);
  campo('ficha-excluir').addEventListener('click', excluirFicha);
  campo('ficha-adicionar').addEventListener('submit', adicionarItem);
  campo('ficha-escolha').addEventListener('change', (e) => { ficha.atualId = e.target.value || null; carregarItens(); });
  campo('ficha-itens').addEventListener('change', aoMexerNoItem);
  campo('ficha-itens').addEventListener('click', aoClicarNoItem);
  await carregarFichas();
}
