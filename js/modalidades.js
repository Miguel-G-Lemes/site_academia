/* Seção Modalidades: lista com os nomes grandes à esquerda e o detalhe (foto, texto, benefícios) ao lado.
   Passar o mouse, focar ou tocar em um nome troca o detalhe. No celular, o detalhe abre embaixo do nome.
   Depende de utils.js (MODALIDADES, esc). */
const CATALOGO = [
  {
    id: 'musculacao', arquivo: 'musculacao.png', posicao: '50% 30%', alt: 'Aluna fazendo agachamento na sala de musculação',
    resumo: 'Força e massa magra, com ficha revisada pelo instrutor.',
    texto: 'Salão com máquinas e pesos livres. O instrutor monta a sua ficha e acompanha a execução.',
    beneficios: ['Ganho de força e massa magra', 'Ficha individual, revisada periodicamente', 'Aparelhos para iniciantes e avançados'],
  },
  {
    id: 'aerobico', arquivo: 'aerobico.png', posicao: '55% 40%', alt: 'Alunos treinando nas esteiras',
    resumo: 'Esteira, bicicleta e transport no seu ritmo.',
    texto: 'Esteiras, bicicletas e transports para treinar coração e pulmão, do leve ao intenso.',
    beneficios: ['Mais fôlego e disposição', 'Apoio ao controle de peso', 'Treinos de baixa a alta intensidade'],
  },
  {
    id: 'natacao', arquivo: 'natacao.jpg', posicao: '35% 45%', alt: 'Crianças em aula de natação com a professora',
    resumo: 'Turmas por idade, de criança a idoso.',
    texto: 'Aulas em turmas por faixa etária. Crianças e idosos: até 45 minutos. Adultos: 1 hora.',
    beneficios: ['Exercício completo e de baixo impacto', 'Respiração e postura melhores', 'Turmas com limite de vagas'],
  },
  {
    id: 'pilates', arquivo: 'pilates.jpg', posicao: '40% 45%', alt: 'Aluna fazendo exercício de pilates na bola',
    resumo: 'Postura, mobilidade e controle do corpo.',
    texto: 'Aulas guiadas de controle, respiração e alongamento, adaptadas ao seu nível.',
    beneficios: ['Mais mobilidade e consciência corporal', 'Abdômen e lombar mais fortes', 'Alívio das tensões do dia a dia'],
  },
  {
    id: 'danca', arquivo: 'danca.png', posicao: '60% 35%', alt: 'Turma dançando em aula coletiva',
    resumo: 'Aula coletiva com coreografias fáceis de seguir.',
    texto: 'Coreografias leves em turma. Não precisa saber dançar para começar.',
    beneficios: ['Coordenação e ritmo', 'Gasto calórico sem perceber', 'Turma acolhedora, sem pré-requisito'],
  },
  {
    id: 'hidro', arquivo: 'hidro.png', posicao: '50% 55%', alt: 'Alunos em aula de hidroginástica',
    resumo: 'Exercício na água, leve para as articulações.',
    texto: 'Exercícios na piscina. 45 minutos para crianças e idosos e 1 hora para adultos.',
    beneficios: ['Proteção para as articulações', 'Resistência e tonificação', 'Boa para todas as idades'],
  },
];

const fotoHtml = (m) => `
  <figure class="foto" data-rotulo="${esc(MODALIDADES[m.id])}">
    <img src="assets/${m.arquivo}" style="object-position: ${m.posicao}" alt="${esc(m.alt)}" loading="lazy" onerror="semImagem(this)">
  </figure>`;

function detalheHtml(m) {
  return `
    ${fotoHtml(m)}
    <div class="mod-detalhe__texto">
      <p>${esc(m.texto)}</p>
      <ul>${m.beneficios.map((b) => `<li>${icone('i-check')}${esc(b)}</li>`).join('')}</ul>
      <a class="btn" href="${PAGINAS.aula}?modalidade=${m.id}">Agendar aula de ${esc(MODALIDADES[m.id].toLowerCase())}</a>
    </div>`;
}

(function renderModalidades() {
  const secao = document.getElementById('lista-modalidades');
  if (!secao) return;

  secao.innerHTML = `
    <ul class="mods__lista" aria-label="Modalidades">
      ${CATALOGO.map((m, i) => `
        <li class="mods__item" id="${m.id}">
          <button type="button" class="mods__nome" id="aba-${m.id}" data-modalidade="${m.id}"
            aria-pressed="${i === 0}" aria-controls="detalhe-${m.id} detalhe-celular-${m.id}">
            <span class="mods__titulo">${esc(MODALIDADES[m.id])}</span>
            <span class="mods__resumo">${esc(m.resumo)}</span>
          </button>
          <div class="mod-detalhe mod-detalhe--celular" id="detalhe-celular-${m.id}" aria-live="polite" ${i === 0 ? '' : 'hidden'}>${detalheHtml(m)}</div>
        </li>`).join('')}
    </ul>
    <div class="mods__palco">
      ${CATALOGO.map((m, i) => `
        <div class="mod-detalhe" id="detalhe-${m.id}" aria-labelledby="aba-${m.id}" role="region" ${i === 0 ? '' : 'hidden'}>${detalheHtml(m)}</div>`).join('')}
    </div>`;

  const botoes = [...secao.querySelectorAll('.mods__nome')];

  function mostrar(id) {
    botoes.forEach((b) => {
      const ativo = b.dataset.modalidade === id;
      b.setAttribute('aria-pressed', String(ativo));
      b.nextElementSibling.hidden = !ativo;                                 // detalhe no celular
      document.getElementById(`detalhe-${b.dataset.modalidade}`).hidden = !ativo;
    });
  }

  secao.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.mods__nome');
    if (botao) mostrar(botao.dataset.modalidade);
  });
  // Com mouse, passar por cima já mostra (no celular, o toque faz o clique)
  secao.addEventListener('pointerover', (evento) => {
    const botao = evento.target.closest('.mods__nome');
    if (botao && evento.pointerType === 'mouse') mostrar(botao.dataset.modalidade);
  });
  // Setas do teclado também andam pela lista (atalho; Tab continua funcionando)
  secao.querySelector('.mods__lista').addEventListener('keydown', (evento) => {
    const atual = botoes.indexOf(document.activeElement);
    if (atual < 0) return;
    const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[evento.key];
    let destino = passo ? (atual + passo + botoes.length) % botoes.length : null;
    if (evento.key === 'Home') destino = 0;
    if (evento.key === 'End') destino = botoes.length - 1;
    if (destino === null) return;
    evento.preventDefault();
    botoes[destino].focus();
    mostrar(botoes[destino].dataset.modalidade);
  });

  // Link com âncora (ex.: modalidades.html#natacao, vindo da home): abre aquela modalidade
  const pedida = location.hash.slice(1);
  if (botoes.some((b) => b.dataset.modalidade === pedida)) mostrar(pedida);
})();
