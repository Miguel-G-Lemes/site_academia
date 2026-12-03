/* Cabeçalho fixo: logo, menu, login do aluno e aula experimental.
   O conteúdo de .topo__acoes muda conforme quem está logado (veja conta.js). */
function cabecalhoHtml(home, naHome) {
  return `
    <div class="container topo__barra">
      <a class="marca" href="${naHome ? '#' : 'index.html'}">${icone('logo')}Academia Marte</a>
      <div class="topo__acoes">
        <a class="btn btn--ghost btn--aluno" href="aluno.html" aria-label="Login do aluno">${icone('i-user')}<span>Login do aluno</span></a>
        <a class="btn duplica-barra" href="${PAGINAS.aula}">Aula experimental</a>
      </div>
      <button class="tema-botao" type="button" id="tema-botao" aria-pressed="false" aria-label="Usar tema claro" title="Usar tema claro">${icone('i-lua')}${icone('i-sol')}</button>
      <button class="topo__menu-botao" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu">${icone('i-menu')}</button>
      <ul class="menu" id="menu">
        <li><a href="${PAGINAS.modalidades}">Modalidades</a></li>
        <li><a href="${PAGINAS.sobre}#estrutura">A academia</a></li>
        <li><a href="${PAGINAS.planos}">Planos</a></li>
        <li><a href="nos-conheca.html">Nos conheça</a></li>
        <li><a href="${PAGINAS.aula}#duvidas">Dúvidas</a></li>
        <li><a href="${home}#contato">Contato</a></li>
        <li class="menu__bilhetes"><a href="${PAGINAS.bilhetes}">Meus bilhetes</a></li>
      </ul>
    </div>`;
}
