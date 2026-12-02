/* Página da reserva confirmada: monta o bilhete com o que js/agendamento.js guardou no sessionStorage.
   Regras puras (código, .ics, links) em js/reserva-calculo.js. Nada pessoal vai na URL. */

// Mapa esquemático: linhas finas, sem lugar real. Troque por um mapa de verdade quando o endereço for confirmado.
const MAPA_ESQUEMATICO = `
  <svg class="chegar__mapa" viewBox="0 0 320 150" role="img" aria-label="Desenho esquemático de ruas, sem localização real" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="currentColor" stroke-width="1" opacity=".55">
      <path d="M0 40H320M0 96H320M0 128H210M70 0V150M170 0V150M250 0V96"/>
      <path d="M0 140L110 96L170 40L320 14" stroke-dasharray="5 4"/>
    </g>
    <g fill="currentColor"><rect x="164" y="34" width="12" height="12"/><text x="184" y="44" font-family="monospace" font-size="9" letter-spacing="1">MARTE</text></g>
  </svg>`;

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

function bilheteHtml(r) {
  const diaDaSemana = new Date(`${r.date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' });
  const astronauta = astronautaHtml('embarque', { classe: 'bilhete__astro', largura: 88 });
  return `
    <article class="bilhete" aria-label="Bilhete da aula: ${esc(r.modality)}, ${formatarData(r.date)} às ${r.time}">
      <div class="bilhete__corpo">
        ${astronauta}
        <p class="bilhete__rotulo">AULA EXPERIMENTAL · MISSÃO 01</p>
        <h1 class="bilhete__modalidade" id="titulo-reserva" tabindex="-1">${esc(r.modality)}</h1>
        ${r.nome ? `<p class="bilhete__passageiro">Passageiro: ${esc(r.nome)}</p>` : ''}
        <dl class="bilhete__dados">
          <div><dt>Dia</dt><dd>${formatarData(r.date)}<small>${esc(diaDaSemana)}</small></dd></div>
          <div><dt>Hora</dt><dd>${esc(r.time)}</dd></div>
          <div><dt>Duração</dt><dd>${r.duration} min</dd></div>
        </dl>
        <p class="bilhete__frase">Sua vaga está reservada.</p>
      </div>
      <div class="bilhete__canhoto">
        <span class="bilhete__rotulo">GUARDE ESTE CÓDIGO</span>
        <strong class="bilhete__codigo">${esc(codigoDoBilhete(r.id))}</strong>
      </div>
    </article>
    <p class="reserva__aviso"><strong>Chegue 10 minutos antes.</strong> Tire um print: o código é o que você diz na recepção.</p>
    <div class="reserva__acoes">
      <button class="btn" type="button" id="baixar-agenda">Adicionar à agenda</button>
      <a class="btn btn--ghost" id="whatsapp" href="${esc(linkWhatsapp(CONTATO.whatsapp, r))}" target="_blank" rel="noopener">Chamar a recepção no WhatsApp</a>
    </div>`;
}

function levarHtml(r) {
  const item = OQUE_LEVAR[r.modalityId];
  if (!item) return '';
  return `
    <section class="levar" aria-labelledby="titulo-levar">
      <p class="selo-provisorio">PROVISÓRIO · A ACADEMIA CONFIRMA</p>
      <h2 id="titulo-levar">O que levar</h2>
      <p class="levar__nota">Sugestão por modalidade. A recepção confirma.</p>
      <ul class="levar__lista">${item.levar.map((texto) => `<li>${esc(texto)}</li>`).join('')}</ul>
    </section>`;
}

function chegarHtml() {
  return `
    <section class="chegar" aria-labelledby="titulo-chegar">
      <p class="selo-provisorio">PROVISÓRIO · ENDEREÇO DE EXEMPLO</p>
      <h2 id="titulo-chegar">Como chegar</h2>
      ${MAPA_ESQUEMATICO}
      <p class="chegar__endereco">${esc(CONTATO.endereco)}</p>
      <p class="chegar__referencia">${esc(CONTATO.referencia)}</p>
      <a class="chegar__link" href="${esc(linkMapa(CONTATO.endereco))}" target="_blank" rel="noopener">Abrir no mapa</a>
    </section>`;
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

function montarReserva(reserva) {
  const raiz = document.getElementById('reserva');
  if (!reserva) {
    raiz.innerHTML = estadoSemReserva();
  } else {
    raiz.innerHTML = `
      <div class="reserva__principal">${bilheteHtml(reserva)}</div>
      <div class="reserva__lado">${levarHtml(reserva)}${chegarHtml()}</div>`;
    document.getElementById('baixar-agenda').addEventListener('click', () => baixarAgenda(reserva));
  }
  const titulo = document.getElementById('titulo-reserva');
  if (titulo) titulo.focus({ preventScroll: true });
}

function lerReservaGuardada() {
  try { return lerReserva(sessionStorage.getItem(CHAVE_RESERVA)); } catch (e) { return null; }
}

montarReserva(lerReservaGuardada());
