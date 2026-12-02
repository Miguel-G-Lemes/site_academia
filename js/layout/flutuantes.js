/* Itens fixos na tela: botão do WhatsApp e, no celular, barra com "Aula experimental".
   Nas páginas de modalidade (body data-modalidade), a barra já leva a modalidade marcada. */
function flutuantesHtml(home, comBarra, modalidade) {
  const aula = modalidade ? `${PAGINAS.aula}?modalidade=${modalidade}` : PAGINAS.aula;
  const textoAula = modalidade ? `Agendar aula de ${MODALIDADES[modalidade].toLowerCase()}` : 'Aula experimental';
  const link = `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.mensagemWhatsapp)}`;
  return `
    <a class="whatsapp-flutuante" href="${link}" target="_blank" rel="noopener" aria-label="Falar com a gente no WhatsApp">${icone('i-whatsapp')}</a>
    ${comBarra ? `<div class="barra-mobile"><a class="btn btn--bloco" href="${aula}">${textoAula}</a></div>` : ''}`;
}
