/* Página "Meus bilhetes": lista as aulas experimentais marcadas neste aparelho (localStorage, js/reserva-calculo.js).
   Próximas primeiro; as que já passaram ficam embaixo por 30 dias. Sem reserva: o estado vazio de js/bilhete.js. */

function montarMeusBilhetes(reservas, agoraMs) {
  const raiz = document.getElementById('reserva');
  const { proximas, passadas } = separarReservas(reservas, agoraMs);

  if (!proximas.length && !passadas.length) {
    raiz.innerHTML = estadoSemReserva();
  } else {
    // Só a próxima aula leva o astronauta e o botão vermelho (DESIGN.md: um botão vermelho por vez)
    const item = (r, opcoes) => `<div class="lista__item">${bilheteHtml(r, { titulo: 'h2', ...opcoes })}</div>`;
    raiz.innerHTML = `
      <div class="lista">
        <header class="lista__cabeca">
          <p class="bilhete__rotulo">AULAS EXPERIMENTAIS</p>
          <h1 id="titulo-reserva" tabindex="-1">Meus bilhetes</h1>
          <p>Aulas experimentais marcadas neste aparelho.</p>
        </header>
        ${proximas.map((r, i) => item(r, { astronauta: i === 0, agendaVermelha: i === 0 })).join('')}
        ${passadas.length ? `
          <section class="lista__passadas" aria-labelledby="titulo-passadas">
            <h2 id="titulo-passadas">Já passaram</h2>
            ${passadas.map((r) => item(r, { astronauta: false, passada: true })).join('')}
          </section>` : ''}
      </div>`;
    ligarAgenda(raiz, proximas);
  }
  const titulo = document.getElementById('titulo-reserva');
  if (titulo) titulo.focus({ preventScroll: true });
}

function lerReservasGuardadas() {
  try { return lerListaDeReservas(localStorage.getItem(CHAVE_LISTA)); } catch (e) { return []; }
}

montarMeusBilhetes(lerReservasGuardadas(), Date.now());
