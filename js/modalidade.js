/* Páginas de modalidade: grade de horários lida de class_slots, faixa etária, limite da turma,
   espaços "A PREENCHER" e dados para o Google. O texto de cada página fica no próprio HTML.
   Depende de supabase-client.js (sb), utils.js (MODALIDADES, esc), dados-site.js (CONTATO, PREENCHER_VISIVEL),
   rotas.js (PAGINAS, PAGINAS_MODALIDADE), astronautas.js e modalidade-grade-calculo.js. */
(function paginaDaModalidade() {
  const id = document.body.dataset.modalidade;
  const area = document.getElementById('grade');
  if (!id || !area) return;

  const nome = MODALIDADES[id];
  const comFaixa = document.body.dataset.faixaEtaria !== undefined;
  const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const SIGLAS_DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const whatsapp = `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(`Olá! Quero saber os horários de ${nome.toLowerCase()}.`)}`;
  const linkWhatsapp = `<a href="${whatsapp}" target="_blank" rel="noopener">fale com a gente no WhatsApp</a>`;

  // Espaços "A PREENCHER": somem quando a academia publicar o site sem eles
  if (typeof PREENCHER_VISIVEL !== 'undefined' && !PREENCHER_VISIVEL) {
    document.querySelectorAll('[data-preencher]').forEach((el) => { el.hidden = true; });
  }

  // Raias da piscina: só desenha com o número real (data-raias="6")
  document.querySelectorAll('[data-raias]').forEach((el) => {
    const raias = Number(el.dataset.raias);
    if (raias > 0) el.innerHTML = '<span></span>'.repeat(raias + 1);
  });

  let slots = [];
  let faixa = comFaixa ? 'adulto' : null;

  function aviso(html) {
    area.innerHTML = `<p class="mod-grade__aviso" role="status">${html}</p>`;
  }

  function vazio() {
    area.innerHTML = `
      <div class="mod-vazio">
        ${astronautaHtml('espiando')}
        <p class="mod-grade__aviso" role="status">Os horários de ${esc(nome.toLowerCase())} ainda não foram cadastrados. Para saber quando há aula, ${linkWhatsapp}.</p>
      </div>`;
  }

  function desenhar() {
    const lista = filtrarPorFaixa(slots, faixa);
    if (!slots.length) return vazio();
    if (!lista.length) return aviso(`Sem horário para esta faixa etária por enquanto. Para combinar, ${linkWhatsapp}.`);

    const { dias, linhas } = montarGrade(lista);
    const hoje = diaDeHojeBrasilia();
    const classeHoje = (d) => (d === hoje ? ' class="mod-grade__hoje"' : '');
    const duracao = (l) => `<span class="mod-grade__duracao">${l.duracao} min</span>`;

    const tabela = `
      <table class="mod-grade">
        <caption class="sr-only">Horários de ${esc(nome)}${faixa ? `, ${faixa === 'adulto' ? 'adulto' : 'criança e idoso'}` : ''}, por dia da semana</caption>
        <thead><tr>
          <th scope="col">Hora</th>
          ${dias.map((d) => `<th scope="col"${classeHoje(d)}><abbr title="${NOMES_DIAS[d]}">${SIGLAS_DIAS[d]}</abbr></th>`).join('')}
        </tr></thead>
        <tbody>
          ${linhas.map((l) => `
            <tr>
              <th scope="row"><span class="mod-grade__hora">${l.hora}</span>${duracao(l)}</th>
              ${dias.map((d) => `<td${classeHoje(d)}>${l.dias.includes(d)
                ? `<span class="mod-grade__tem" role="img" aria-label="tem aula"></span>`
                : '<span class="mod-grade__nao" aria-label="sem aula">·</span>'}</td>`).join('')}
            </tr>`).join('')}
        </tbody>
      </table>`;

    const porDia = `
      <ul class="mod-grade-lista" aria-label="Horários de ${esc(nome)} por dia">
        ${dias.map((d) => `
          <li${classeHoje(d)}>
            <span class="mod-grade-lista__dia">${SIGLAS_DIAS[d]}${d === hoje ? ' · hoje' : ''}</span>
            <span class="mod-grade-lista__horas">${linhas.filter((l) => l.dias.includes(d))
              .map((l) => `<span>${l.hora} <small>${l.duracao}'</small></span>`).join('')}</span>
          </li>`).join('')}
      </ul>`;

    area.innerHTML = tabela + porDia;
  }

  // Seletor de faixa etária (natação e hidroginástica): filtra a grade e troca a linha do tempo da aula
  function montarFaixas() {
    const lugar = document.querySelector('[data-faixas]');
    if (!comFaixa || !lugar) return;
    lugar.innerHTML = `
      <fieldset class="mod-faixas">
        <legend>Faixa etária</legend>
        <label><input type="radio" name="faixa" value="crianca-idoso"> Criança e idoso · 45 min</label>
        <label><input type="radio" name="faixa" value="adulto" checked> Adulto · 60 min</label>
      </fieldset>`;
    lugar.addEventListener('change', (evento) => {
      faixa = evento.target.value;
      mostrarAulaDaFaixa();
      desenhar();
    });
  }

  function mostrarAulaDaFaixa() {
    const minutos = faixa === 'crianca-idoso' ? '45' : '60';
    document.querySelectorAll('[data-aula-duracao]').forEach((el) => { el.hidden = el.dataset.aulaDuracao !== minutos; });
  }

  function dadosParaOGoogle() {
    const endereco = (arquivo) => new URL(arquivo, location.href).href;
    const tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.textContent = JSON.stringify([
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: `${nome} na Academia Marte`,
        serviceType: nome,
        url: endereco(PAGINAS_MODALIDADE[id]),
        areaServed: CONTATO.endereco,
        provider: { '@type': 'HealthClub', name: 'Academia Marte', address: CONTATO.endereco, telephone: CONTATO.telefoneLink, url: endereco(PAGINAS.home) },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: endereco(PAGINAS.home) },
          { '@type': 'ListItem', position: 2, name: 'Modalidades', item: endereco(PAGINAS.modalidades) },
          { '@type': 'ListItem', position: 3, name: nome, item: endereco(PAGINAS_MODALIDADE[id]) },
        ],
      },
    ]);
    document.head.appendChild(tag);
  }

  async function carregar() {
    aviso('Carregando os horários…');
    if (!sb) return aviso(`Não foi possível carregar os horários agora. Recarregue a página ou ${linkWhatsapp}.`);
    const { data, error } = await sb.from('class_slots')
      .select('weekday,start_time,duration_min,capacity')
      .eq('modality_id', id).eq('active', true);
    if (error) return aviso(`Não foi possível carregar os horários agora. Recarregue a página ou ${linkWhatsapp}.`);
    slots = data || [];
    const limite = capacidadeMaxima(slots);
    document.querySelectorAll('[data-capacidade]').forEach((el) => {
      el.textContent = limite ? `Turmas de até ${limite} pessoas.` : '';
    });
    desenhar();
  }

  montarFaixas();
  mostrarAulaDaFaixa();
  dadosParaOGoogle();
  carregar();
})();
