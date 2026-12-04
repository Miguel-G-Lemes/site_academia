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

function montarReserva(reserva) {
  const raiz = document.getElementById('reserva');
  if (!reserva) {
    raiz.innerHTML = estadoSemReserva();
  } else {
    raiz.innerHTML = `
      <div class="reserva__principal">${bilheteHtml(reserva)}</div>
      <div class="reserva__lado">${levarHtml(reserva)}${chegarHtml()}</div>`;
    ligarAgenda(raiz, [reserva]);
  }
  const titulo = document.getElementById('titulo-reserva');
  if (titulo) titulo.focus({ preventScroll: true });
}

function lerReservaGuardada() {
  try { return lerReserva(sessionStorage.getItem(CHAVE_RESERVA)); } catch (e) { return null; }
}

montarReserva(lerReservaGuardada());
