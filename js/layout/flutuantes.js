/* Itens fixos na tela: botão do WhatsApp e, no celular, a barra de comando (Aula experimental + WhatsApp).
   Na barra, o WhatsApp é o botão escuro ao lado; o botão flutuante só existe na tela larga.
   Nas páginas de modalidade (body data-modalidade), a barra já leva a modalidade marcada. */
function flutuantesHtml(home, comBarra, modalidade) {
  const aula = modalidade ? `${PAGINAS.aula}?modalidade=${modalidade}` : PAGINAS.aula;
  const textoAula = modalidade ? `Agendar aula de ${MODALIDADES[modalidade].toLowerCase()}` : 'Aula experimental';
  const link = `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.mensagemWhatsapp)}`;
  const barra = `
    <div class="barra-mobile" role="region" aria-label="Ações rápidas">
      <a class="btn" href="${aula}">${textoAula}</a>
      <a class="barra-mobile__zap" href="${link}" target="_blank" rel="noopener" aria-label="Falar com a gente no WhatsApp">${icone('i-whatsapp')}</a>
    </div>`;
  return `
    <a class="whatsapp-flutuante" href="${link}" target="_blank" rel="noopener" aria-label="Falar com a gente no WhatsApp">${icone('i-whatsapp')}</a>
    ${comBarra ? barra : ''}`;
}

/* A barra some ao rolar para baixo e volta ao rolar para cima (ou perto do topo, ou com foco dentro dela).
   Só muda um transform: não mexe no layout, então a página não pula. */
function ligarBarraRolagem() {
  const barra = document.querySelector('.barra-mobile');
  if (!barra) return;
  let ultimo = window.scrollY;
  let esperando = false;
  const atualizar = () => {
    esperando = false;
    const y = Math.max(window.scrollY, 0);
    const delta = y - ultimo;
    if (y < 80 || delta < -6) barra.classList.remove('barra-mobile--oculta');
    else if (delta > 6 && !barra.contains(document.activeElement)) barra.classList.add('barra-mobile--oculta');
    if (Math.abs(delta) > 6 || y < 80) ultimo = y;
  };
  window.addEventListener('scroll', () => { if (!esperando) { esperando = true; requestAnimationFrame(atualizar); } }, { passive: true });
  barra.addEventListener('focusin', () => barra.classList.remove('barra-mobile--oculta'));
}
