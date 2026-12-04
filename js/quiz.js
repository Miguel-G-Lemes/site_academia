/* Quiz de modalidade: as 3 perguntas ficam na mesma página e só a sugestão (painel ao lado/abaixo) muda.
   Regras (pontos, desempate, frase) em js/quiz-calculo.js. Sem gravar nada: a resposta fica só na memória da página. */
const FOTOS_QUIZ = {
  musculacao: 'assets/musculacao.png', aerobico: 'assets/aerobico.png', natacao: 'assets/natacao.jpg',
  danca: 'assets/danca.png', pilates: 'assets/pilates.jpg', hidro: 'assets/hidro.png',
};
const DIAS_PARA_ACHAR_AULA = 7;
const quiz = { respostas: {}, pedido: 0, horarios: {} };      // horarios: id → promessa (evita consultar de novo ao mudar de resposta)
const raiz = document.getElementById('quiz');

const anunciar = (texto) => { document.getElementById('quiz-aviso').textContent = texto; };
const painel = () => document.getElementById('quiz-resultado');

// Primeira aula com vaga nos próximos dias (faixa adulto); null se não houver ou se der erro
async function buscarHorario(id, dias) {
  if (typeof sb === 'undefined' || !sb) return null;
  const agora = new Date().toTimeString().slice(0, 5);
  for (let i = 0; i <= dias; i++) {
    const data = i === 0 ? hoje() : somarDias(i);
    const { data: horarios, error } = await sb.rpc('available_slots', { p_modality: id, p_date: data, p_age: 'adulto' });
    if (error) return null;
    const livres = (horarios || [])
      .filter((h) => h.spots_left > 0 && (i > 0 || h.start_time.slice(0, 5) > agora))
      .sort((a, b) => (a.start_time < b.start_time ? -1 : 1));
    if (livres.length) return { data, inicio: livres[0].start_time, duracao: livres[0].duration_min, vagas: livres[0].spots_left };
  }
  return null;
}
const proximoHorario = (id) => (quiz.horarios[id] = quiz.horarios[id] || buscarHorario(id, DIAS_PARA_ACHAR_AULA));

const OBRIGATORIAS = PERGUNTAS_QUIZ.filter((p) => !p.opcional);
const respondeuObrigatorias = () => OBRIGATORIAS.every((p) => quiz.respostas[p.id]);
const textoVazio = () => `Responda as ${OBRIGATORIAS.length} perguntas e a sugestão aparece aqui.`;

function desenharPerguntas() {
  raiz.innerHTML = `
    <div class="quiz-pagina">
      <form class="quiz-perguntas" novalidate>
        ${PERGUNTAS_QUIZ.map((p, i) => `
          <fieldset class="quiz-pergunta">
            <legend><span class="quiz-mono">0${i + 1} / 0${OBRIGATORIAS.length}</span><span class="quiz-pergunta__titulo">${esc(p.titulo)}</span></legend>
            <div class="quiz-opcoes">
              ${p.opcoes.map((o) => `
                <label class="quiz-opcao">
                  <input type="radio" name="${p.id}" value="${esc(o.id)}">
                  <span>${esc(o.rotulo)}</span>
                </label>`).join('')}
            </div>
          </fieldset>`).join('')}
      </form>
      <aside class="quiz-painel quiz-painel--vazio" id="quiz-resultado" aria-label="Sugestão de modalidade"></aside>
    </div>`;
  mostrarVazio(textoVazio());
}

function mostrarVazio(texto) {
  const p = painel();
  p.className = 'quiz-painel quiz-painel--vazio';
  p.innerHTML = `<span class="quiz-mono">Sua sugestão</span><p>${esc(texto)}</p>`;
}

function resultadoHtml(principal, segunda, horario) {
  const nome = MODALIDADES[principal];
  return `
    <div class="quiz-painel__corpo">
      <span class="quiz-mono">Sugestão para você</span>
      <h2 tabindex="-1">${esc(nome)}</h2>
      <p class="quiz-painel__motivo">${esc(motivo(principal, quiz.respostas))}</p>
      <p class="quiz-painel__nota">É só uma sugestão, não uma avaliação. Quem decide é você: faça a aula experimental e veja se combina.</p>
      <p class="quiz-painel__horario quiz-mono" id="quiz-horario">${horario === undefined ? 'Procurando a próxima aula livre…' : esc(textoHorario(horario))}</p>
      <div class="quiz-painel__acoes">
        <a class="quiz-painel__cta" href="${PAGINAS.aula}?modalidade=${principal}">Agendar essa aula →</a>
        <button type="button" class="quiz-painel__refazer" data-refazer>Refazer</button>
      </div>
      <p class="quiz-painel__links quiz-mono">Também pode combinar: <a href="${PAGINAS_MODALIDADE[segunda]}">${esc(MODALIDADES[segunda])}</a></p>
    </div>
    <span class="quiz-painel__legenda quiz-mono">FIG. 01 — ${esc(nome)}</span>`;
}

const textoHorario = (h) => (h ? `Próxima aula livre · ${rotuloHorario(h, hoje())}` : 'Sem horário livre esta semana. Veja outros dias na reserva.');

async function atualizarSugestao() {
  const pedido = ++quiz.pedido;
  if (!respondeuObrigatorias()) return mostrarVazio(textoVazio());
  const rank = ranking(quiz.respostas);
  const topo = empatadosNoTopo(rank);
  const horarios = {};
  if (topo.length > 1) {                                   // empate: vence a aula mais cedo
    mostrarVazio('Procurando a aula mais cedo…');
    await Promise.all(topo.map(async (id) => { horarios[id] = await proximoHorario(id); }));
    if (pedido !== quiz.pedido) return;                    // a pessoa já mudou uma resposta
  }
  const cedo = Object.fromEntries(Object.entries(horarios).map(([id, h]) => [id, h ? `${h.data}T${h.inicio.slice(0, 5)}` : null]));
  const { principal, segunda } = resolverEmpate(rank, cedo);
  const p = painel();
  const primeira = p.classList.contains('quiz-painel--vazio');     // primeira sugestão: efeito de revelar; depois, só troca o conteúdo
  p.className = primeira ? 'quiz-painel quiz-painel--entra' : 'quiz-painel quiz-painel--troca';
  p.innerHTML = resultadoHtml(principal, segunda, horarios[principal]);
  anunciar(`Sugestão: ${MODALIDADES[principal]}. É só uma sugestão.`);
  p.style.setProperty('--foto', `url("${new URL(FOTOS_QUIZ[principal], document.baseURI).href}")`);   // caminho absoluto: o CSS fica em outra pasta
  // Sobe até a sugestão: sempre na primeira vez; depois só se ela não estiver inteira na tela
  const r = p.getBoundingClientRect();
  const topoFixo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--altura-topo')) || 76;
  if (primeira || r.top < topoFixo || r.bottom > window.innerHeight) {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    p.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
  }
  if (horarios[principal] === undefined) {
    const h = await proximoHorario(principal);
    if (pedido !== quiz.pedido) return;
    const linha = document.getElementById('quiz-horario');
    if (linha) linha.textContent = textoHorario(h);
  }
}

function refazer() {
  quiz.respostas = {};
  raiz.querySelectorAll('input[type=radio]').forEach((r) => { r.checked = false; });
  atualizarSugestao();
  const primeira = raiz.querySelector('input[type=radio]');
  if (primeira) primeira.focus();
  window.scrollTo(0, 0);
}

raiz.addEventListener('change', (e) => {
  if (!e.target.matches('input[type=radio]')) return;
  quiz.respostas[e.target.name] = e.target.value;
  atualizarSugestao();
});
raiz.addEventListener('click', (e) => { if (e.target.closest('[data-refazer]')) refazer(); });

desenharPerguntas();
