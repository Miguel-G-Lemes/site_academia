/* Avaliação da academia: nota de 0 a 5, de meia em meia, só com cliques (ou setas do teclado).
   Cada estrela tem duas metades clicáveis: a esquerda vale meia nota. Por baixo são botões de rádio.
   Nota até 2,5 pede o que não gostou; 3 ou mais, o que gostou. Depende de assinante.js (area, campo). */
const NOTA_RUIM_ATE = 2.5;
const NOTAS = Array.from({ length: 11 }, (_, i) => i / 2);            // 0, 0.5, 1 … 5
const avaliacao = { nota: null, salva: false };

const textoDaNota = (nota) => String(nota).replace('.', ',');
const idDaNota = (nota) => `nota-${String(nota).replace('.', '-')}`;
const ESTRELA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.95 6.07 6.68.86-4.9 4.62 1.27 6.63L12 17.43l-6 3.25 1.27-6.63-4.9-4.62 6.68-.86z"/></svg>';

function metadeHtml(nota, lado) {
  const rotulo = nota === 1 ? '1 estrela' : `${textoDaNota(nota)} estrelas`;
  return `<label class="estrela__metade estrela__metade--${lado}" for="${idDaNota(nota)}" data-nota="${nota}"><span class="sr-only">${rotulo}</span></label>`;
}

function montarEstrelas() {
  const radios = NOTAS.map((nota) => `<input class="sr-only" type="radio" name="nota" id="${idDaNota(nota)}" value="${nota}">`).join('');
  const estrelas = [1, 2, 3, 4, 5].map((n) => `
    <span class="estrela">
      ${ESTRELA}<span class="estrela__cheia">${ESTRELA}</span>
      ${metadeHtml(n - 0.5, 'esq')}${metadeHtml(n, 'dir')}
    </span>`).join('');
  campo('estrelas').innerHTML = `${radios}
    <label class="estrelas__zero" for="nota-0" data-nota="0">0<span class="sr-only"> estrelas</span></label>
    <span class="estrelas__linha">${estrelas}</span>`;
}

// Pinta as estrelas e o placar com a nota escolhida ou com a que o mouse está mostrando
function pintar(nota) {
  campo('estrelas').querySelectorAll('.estrela').forEach((estrela, i) => {
    const preenche = nota === null || nota < i + 0.5 ? 0 : nota >= i + 1 ? 100 : 50;
    estrela.style.setProperty('--preenche', `${preenche}%`);
  });
  campo('estrelas').querySelector('.estrelas__zero').classList.toggle('ativo', nota === 0);
  campo('avaliacao-valor').textContent = nota === null ? '–' : textoDaNota(nota);
}

function escolher(nota, animar) {
  avaliacao.nota = nota;
  pintar(nota);
  const ruim = nota <= NOTA_RUIM_ATE;
  const pergunta = campo('avaliacao-pergunta');
  pergunta.textContent = ruim ? 'Nos conte o que não gostou' : 'Conte para nós o que você gostou';
  pergunta.classList.toggle('avaliacao__pergunta--ruim', ruim);
  campo('avaliacao-comentario').hidden = false;
  campo('avaliacao-retorno').className = 'retorno';
  if (!animar) return;
  const alvo = nota === 0 ? campo('estrelas').querySelector('.estrelas__zero')
    : campo('estrelas').querySelectorAll('.estrela')[Math.ceil(nota) - 1];
  alvo.classList.remove('pulo');
  void alvo.offsetWidth;                                                   // reinicia a animação
  alvo.classList.add('pulo');
}

function avisarAvaliacao(texto, tipo) {
  const retorno = campo('avaliacao-retorno');
  retorno.textContent = texto;
  retorno.className = `retorno retorno--${tipo}`;
}

function contarCaracteres() {
  campo('avaliacao-contador').textContent = `${campo('avaliacao-texto').value.length}/1000`;
}

async function carregarAvaliacao() {
  const { data } = await sb.from('reviews').select('rating,comment').eq('student_id', area.alunoId).maybeSingle();
  if (!data) return;
  const nota = Number(data.rating);
  campo(idDaNota(nota)).checked = true;
  campo('avaliacao-texto').value = data.comment || '';
  contarCaracteres();
  avaliacao.salva = true;
  campo('avaliacao-enviar').textContent = 'Atualizar avaliação';
  escolher(nota, false);
}

async function enviarAvaliacao(evento) {
  evento.preventDefault();
  if (avaliacao.nota === null) return avisarAvaliacao('Escolha uma nota nas estrelas antes de enviar.', 'erro');
  const botao = campo('avaliacao-enviar');
  botao.disabled = true;
  const comentario = campo('avaliacao-texto').value.trim();
  const { error } = await sb.from('reviews').upsert(
    { student_id: area.alunoId, rating: avaliacao.nota, comment: comentario || null },
    { onConflict: 'student_id' },
  );
  botao.disabled = false;
  if (error) return avisarAvaliacao('Não foi possível enviar agora. Confira a internet e tente de novo.', 'erro');
  avisarAvaliacao(avaliacao.salva ? 'Avaliação atualizada. Obrigado!' : 'Avaliação enviada. Obrigado! Você pode mudar a nota quando quiser.', 'ok');
  avaliacao.salva = true;
  botao.textContent = 'Atualizar avaliação';
}

function iniciarAvaliacao() {
  montarEstrelas();
  const estrelas = campo('estrelas');
  estrelas.addEventListener('change', (evento) => escolher(Number(evento.target.value), true));
  // Com mouse, passar por cima mostra a nota antes do clique
  estrelas.addEventListener('pointerover', (evento) => {
    const alvo = evento.target.closest('[data-nota]');
    if (alvo && evento.pointerType === 'mouse') pintar(Number(alvo.dataset.nota));
  });
  estrelas.addEventListener('pointerleave', () => pintar(avaliacao.nota));
  campo('avaliacao-texto').addEventListener('input', contarCaracteres);
  campo('avaliacao-form').addEventListener('submit', enviarAvaliacao);
  carregarAvaliacao();
}
