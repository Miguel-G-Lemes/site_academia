/* Dados para o Google (schema.org HealthClub) montados a partir de js/dados-site.js. Só na home.
   Enquanto endereço e telefone forem de exemplo, o Google vai ler dados de exemplo: troque em dados-site.js antes de publicar. */
(function dadosEstruturados() {
  const dias = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dados = {
    '@context': 'https://schema.org',
    '@type': 'HealthClub',
    name: 'Academia Marte',
    image: new URL('assets/hero.jpg', location.href).href,
    url: new URL('index.html', location.href).href,
    telephone: CONTATO.telefoneLink,
    email: CONTATO.email,
    address: CONTATO.endereco,
    sameAs: Object.values(CONTATO.redes),
    openingHoursSpecification: Object.entries(FUNCIONAMENTO)
      .filter(([, horas]) => horas)
      .map(([dia, [abre, fecha]]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: dias[dia], opens: abre, closes: fecha })),
  };
  const tag = document.createElement('script');
  tag.type = 'application/ld+json';
  tag.textContent = JSON.stringify(dados);
  document.head.appendChild(tag);
})();
