/* Bilhete da aula experimental, usado pela página da reserva (um bilhete) e pela lista "Meus bilhetes".
   Regras puras (código, .ics, links) ficam em js/reserva-calculo.js. */

function estadoSemReserva() {
  return `
    <section class="vazio-reserva">
      <p class="bilhete__rotulo">AULA EXPERIMENTAL</p>
      <h1 id="titulo-reserva" tabindex="-1">Não achamos sua reserva neste aparelho.</h1>
      <p>Se você acabou de reservar, chame a recepção com o seu nome e o horário.</p>
      <div class="reserva__acoes">
        <a class="btn" href="https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.mensagemWhatsapp)}" target="_blank" rel="noopener">Chamar a recepção no WhatsApp</a>
        <a class="btn btn--ghost" href="${PAGINAS.aula}">Agendar uma aula</a>
      </div>
    </section>`;
}

// opcoes: titulo ('h1' na página da reserva, 'h2' na lista), astronauta (só no primeiro bilhete),
// agendaVermelha (só o botão da próxima aula é vermelho), passada (aula que já aconteceu: sem agenda)
function bilheteHtml(r, { titulo = 'h1', astronauta = true, agendaVermelha = true, passada = false } = {}) {
  const diaDaSemana = new Date(`${r.date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' });
  const figura = astronauta ? astronautaHtml('embarque', { classe: 'bilhete__astro', largura: 88 }) : '';
  const longa = r.modality.length > 11 ? ' bilhete__modalidade--longa' : '';              // Hidroginástica: letra menor para caber sem quebrar a palavra
  const idTitulo = titulo === 'h1' ? ' id="titulo-reserva"' : '';
  const aviso = passada
    ? '<strong>Esta aula já passou.</strong>'
    : '<strong>Chegue 10 minutos antes.</strong> Tire um print: o código é o que você diz na recepção.';
  const agenda = passada ? '' : `<button class="btn${agendaVermelha ? '' : ' btn--ghost'}" type="button" data-agenda="${esc(r.id)}">Adicionar à agenda</button>`;
  return `
    <article class="bilhete${passada ? ' bilhete--passada' : ''}" aria-label="Bilhete da aula: ${esc(r.modality)}, ${formatarData(r.date)} às ${esc(r.time)}">
      <div class="bilhete__corpo">
        ${figura}
        <p class="bilhete__rotulo">AULA EXPERIMENTAL · MISSÃO 01</p>
        <${titulo} class="bilhete__modalidade${longa}"${idTitulo} tabindex="-1">${esc(r.modality)}</${titulo}>
        ${r.nome ? `<p class="bilhete__passageiro">Passageiro: ${esc(r.nome)}</p>` : ''}
        <dl class="bilhete__dados">
          <div><dt>Dia</dt><dd>${formatarData(r.date)}<small>${esc(diaDaSemana)}</small></dd></div>
          <div><dt>Hora</dt><dd>${esc(r.time)}</dd></div>
          <div><dt>Duração</dt><dd>${r.duration} min</dd></div>
        </dl>
        ${passada ? '' : '<p class="bilhete__frase">Sua vaga está reservada.</p>'}
      </div>
      <div class="bilhete__canhoto">
        <span class="bilhete__rotulo">GUARDE ESTE CÓDIGO</span>
        <strong class="bilhete__codigo">${esc(codigoDoBilhete(r.id))}</strong>
      </div>
    </article>
    <p class="reserva__aviso">${aviso}</p>
    <div class="reserva__acoes">
      ${agenda}
      <a class="btn btn--ghost" href="${esc(linkWhatsapp(CONTATO.whatsapp, r))}" target="_blank" rel="noopener">Chamar a recepção no WhatsApp</a>
    </div>`;
}

function baixarAgenda(reserva) {
  const ics = gerarIcs(reserva, { local: CONTATO.endereco, agoraMs: Date.now() });
  const arquivo = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeDoArquivoIcs;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Um clique na raiz basta: o botão "Adicionar à agenda" de cada bilhete traz o id da reserva em data-agenda
function ligarAgenda(raiz, reservas) {
  raiz.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-agenda]');
    if (!botao) return;
    const reserva = reservas.find((r) => r.id === botao.dataset.agenda);
    if (reserva) baixarAgenda(reserva);
  });
}
