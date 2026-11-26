/* Faixa de números: só os números reais de dados-site.js. Com menos de dois, a faixa some. */
(function renderNumeros() {
  const lista = document.getElementById('lista-numeros');
  if (!lista) return;
  const numeros = reais(NUMEROS);
  if (numeros.length < 2) {                     // um número sozinho não sustenta a faixa
    lista.closest('section').remove();
    return;
  }
  lista.innerHTML = numeros.map((n) => `
    <li>
      <span class="numero__valor">${esc(n.prefixo)}${Number(n.valor).toLocaleString('pt-BR')}</span>
      <span class="numero__rotulo">${esc(n.rotulo)}</span>
    </li>`).join('');
})();
