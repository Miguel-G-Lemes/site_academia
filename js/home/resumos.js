/* Home vitrine: agenda rápida, modalidades em cartões, diferenciais, área do aluno e planos.
   Cada bloco leva a uma página própria. Inspirado no layout de redes de academia reais (cartões com foto e dois botões,
   faixa de diferenciais com ícones, seção do app). Sem dado inventado: textos vêm do catálogo, dos planos e do que o site já faz.
   Depende de rotas.js (PAGINAS, menorValorMensal), planos.js (PLANOS, formatarPreco), modalidades.js (CATALOGO), icones.js e utils.js. */
(function renderResumos() {
  const area = document.getElementById('resumos');
  if (!area) return;

  const menor = menorValorMensal(PLANOS);
  const DIFERENCIAIS = [
    ['i-users', 'Professor por perto', 'O instrutor monta o seu treino e acompanha a execução.'],
    ['i-calendar', 'Turmas com limite de vagas', 'Cada aula tem um número máximo de alunos, para dar tempo de corrigir todo mundo.'],
    ['i-pin', 'Tudo no mesmo endereço', 'Musculação, piscina, pilates e dança. Dá para juntar várias modalidades em um plano.'],
    ['i-snow', 'Ambiente climatizado', 'Salas com ar-condicionado para treinar bem no verão.'],
  ];
  const AREA_DO_ALUNO = [
    'Registre a chegada e a saída e veja quanto tempo treinou',
    'Monte a sua ficha com os exercícios da biblioteca',
    'Use o timer de descanso entre as séries',
    'Acompanhe o seu plano e o vencimento',
  ];

  const cartaoModalidade = (m) => `
    <li class="cartao-mod">
      <a class="cartao-mod__foto" href="${PAGINAS_MODALIDADE[m.id]}" tabindex="-1" aria-hidden="true">
        <img src="assets/${m.arquivo}" style="object-position: ${m.posicao}" alt="" loading="lazy" onerror="this.remove()">
      </a>
      <div class="cartao-mod__corpo">
        <h3>${esc(MODALIDADES[m.id])}</h3>
        <p>${esc(m.resumo)}</p>
        <div class="cartao-mod__acoes">
          <a class="btn btn--ghost btn--pequeno" href="${PAGINAS_MODALIDADE[m.id]}">Ver detalhes</a>
          <a class="btn btn--pequeno" href="${PAGINAS.aula}?modalidade=${m.id}">Agendar aula</a>
        </div>
      </div>
    </li>`;

  area.innerHTML = `
    <div class="container">
      <form class="agenda-rapida" action="${PAGINAS.aula}" method="get" aria-labelledby="titulo-agenda-rapida">
        <h2 id="titulo-agenda-rapida">Agende sua aula experimental</h2>
        <label class="agenda-rapida__campo">
          <span class="sr-only">Modalidade</span>
          <select name="modalidade">
            <option value="">Escolha a modalidade</option>
            ${CATALOGO.map((m) => `<option value="${m.id}">${esc(MODALIDADES[m.id])}</option>`).join('')}
          </select>
        </label>
        <button class="btn" type="submit">Ver horários</button>
        <p class="agenda-rapida__nota">Escolha o dia e o horário na próxima tela. A reserva é confirmada na hora.</p>
      </form>
    </div>

    <section class="secao home-mods" aria-labelledby="titulo-home-mods">
      <div class="container">
        <div class="resumo__cabeca">
          <div>
            <h2 id="titulo-home-mods">Seis modalidades no mesmo endereço</h2>
            <p class="secao__intro">Natação e hidroginástica têm aula de 45 minutos para criança e idoso e de 60 minutos para adulto.</p>
            <a class="link-quiz" href="${PAGINAS.quiz}">Em dúvida? Responda 4 perguntas</a>
          </div>
          <a class="btn btn--ghost" href="${PAGINAS.modalidades}">Ver todas as modalidades</a>
        </div>
        <ul class="home-mods__lista">${CATALOGO.map(cartaoModalidade).join('')}</ul>
      </div>
    </section>

    <section class="faixa-diferenciais" aria-labelledby="titulo-diferenciais">
      <div class="container">
        <h2 id="titulo-diferenciais">Como é treinar na Marte</h2>
        <ul class="faixa-diferenciais__lista">
          ${DIFERENCIAIS.map(([ic, titulo, texto]) => `
            <li>${icone(ic)}<h3>${titulo}</h3><p>${texto}</p></li>`).join('')}
        </ul>
        <a class="btn btn--ghost" href="${PAGINAS.sobre}#estrutura">Conhecer a academia</a>
      </div>
    </section>

    <section class="secao home-aluno" aria-labelledby="titulo-home-aluno">
      <div class="container home-aluno__grade">
        <div>
          <h2 id="titulo-home-aluno">Seu treino também no celular</h2>
          <p class="secao__intro">Quem assina um plano usa a área do assinante pelo navegador, sem instalar nada.</p>
          <ul class="home-aluno__lista">
            ${AREA_DO_ALUNO.map((t) => `<li>${icone('i-check')}${t}</li>`).join('')}
          </ul>
          <a class="btn" href="aluno.html">Entrar na área do aluno</a>
        </div>
        ${astronautaHtml('celular', { classe: 'home-aluno__astronauta', largura: 260 })}
      </div>
    </section>

    ${menor ? `
    <section class="chamada-planos" aria-labelledby="titulo-chamada-planos">
      <div class="container chamada-planos__conteudo">
        <div>
          <h2 id="titulo-chamada-planos">Planos a partir de ${formatarPreco(menor.valor)} por mês</h2>
          <p>${menor.plano === 'mensal' ? 'Pagamento mês a mês.' : `No plano ${esc(PLANOS[menor.plano].nome.toLowerCase())}. O mensal não tem fidelidade.`}</p>
        </div>
        <div class="chamada-planos__acoes">
          <a class="btn btn--grande" href="${PAGINAS.aula}">Agendar aula experimental</a>
          <a class="btn btn--grande btn--ghost" href="${PAGINAS.planos}">Comparar os planos</a>
        </div>
      </div>
    </section>` : ''}`;
})();
