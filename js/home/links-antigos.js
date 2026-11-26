/* Links antigos da home (ex.: index.html#agendar) levam à página nova, sem entrar no histórico.
   Carregado no <head> da home, logo depois de js/rotas.js, para não mostrar a home antes de trocar. */
(function redirecionarLinkAntigo() {
  const destino = destinoDoHashAntigo(location.hash);
  if (destino) location.replace(destino);
})();
