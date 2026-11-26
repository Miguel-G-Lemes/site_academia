/* Rodapé: astronauta, frase, redes em ícones e colunas de links */
function rodapeHtml(home) {
  const rede = (id, nome, url) => `<a href="${url}" target="_blank" rel="noopener" aria-label="${nome}">${icone(id)}</a>`;
  return `
    <div class="container">
      <div class="rodape__grade">
        <div class="rodape__marca">
          ${astronautaHtml('acenando', { classe: 'rodape__astronauta', largura: 150 })}
          <p class="rodape__frase">O céu não é o limite. É o aquecimento.</p>
          <div class="rodape__redes">
            ${rede('i-instagram', 'Instagram', CONTATO.redes.instagram)}
            ${rede('i-facebook', 'Facebook', CONTATO.redes.facebook)}
            ${rede('i-whatsapp', 'WhatsApp', `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.mensagemWhatsapp)}`)}
          </div>
        </div>
        <nav aria-label="Navegue">
          <h3>Navegue</h3>
          <ul>
            <li><a href="${PAGINAS.modalidades}">Modalidades</a></li>
            <li><a href="${PAGINAS.sobre}#estrutura">A academia</a></li>
            <li><a href="${PAGINAS.planos}">Planos</a></li>
            <li><a href="nos-conheca.html">Nos conheça</a></li>
          </ul>
        </nav>
        <nav aria-label="Para você">
          <h3>Para você</h3>
          <ul>
            <li><a href="${PAGINAS.aula}">Aula experimental</a></li>
            <li><a href="assinar.html">Assinar um plano</a></li>
            <li><a href="aluno.html">Login do aluno</a></li>
            <li><a href="${PAGINAS.aula}#duvidas">Perguntas frequentes</a></li>
          </ul>
        </nav>
        <div>
          <h3>Contato</h3>
          <ul>
            <li><a href="tel:${esc(CONTATO.telefoneLink)}">${esc(CONTATO.telefone)}</a></li>
            <li><a href="mailto:${esc(CONTATO.email)}">${esc(CONTATO.email)}</a></li>
            <li>${esc(CONTATO.endereco)}</li>
            ${CONTATO.horarios.map((h) => `<li>${esc(h)}</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="rodape__base">
        <span>© ${new Date().getFullYear()} Academia Marte. Todos os direitos reservados.</span>
        <nav aria-label="Área restrita"><a href="admin.html">Área da equipe</a></nav>
      </div>
    </div>`;
}
