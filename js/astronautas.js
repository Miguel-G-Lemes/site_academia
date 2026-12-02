/* Astronauta da Academia Marte em SVG dentro da página (não <img>), para a roupa seguir o tema:
   branca no escuro e preta no claro (variáveis --astro-* em css/tokens.css e css/site/tema.css).
   Cada lugar do site tem uma pose própria, para o mascote não se repetir:
   - acenando: rodapé            - celular: área do aluno na home
   - flutuando: página 404       - cadeado: área do assinante bloqueada
   - espiando: listas vazias (atrás de Marte)
   - embarque: página de reserva confirmada (só ali): mão levantada e bilhete na outra */
let astronautaContador = 0;

function astronautaHtml(pose = 'acenando', { classe = '', largura = 140, rotulo = '' } = {}) {
  const id = `astro${++astronautaContador}`;                    // ids únicos: vários astronautas na mesma página
  const roupa = 'fill="var(--astro-roupa)" stroke="var(--astro-contorno)" stroke-width="2"';
  const marte = (cx, cy, r) => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-marte)"/>
    <g fill="#5a0b11" opacity=".55"><circle cx="${cx - r * .32}" cy="${cy - r * .25}" r="${r * .14}"/><circle cx="${cx + r * .32}" cy="${cy + r * .28}" r="${r * .1}"/><circle cx="${cx - r * .18}" cy="${cy + r * .4}" r="${r * .09}"/></g>`;
  const estrelas = `<g fill="var(--astro-estrela)"><circle cx="30" cy="40" r="1.8"/><circle cx="62" cy="22" r="1.2"/><circle cx="214" cy="30" r="1.6"/><circle cx="22" cy="120" r="1.2"/><circle cx="226" cy="150" r="1.8"/></g>`;
  // Capacete com visor, luzes laterais e reflexo (centro cx, cy)
  const capacete = (cx, cy) => `
    <ellipse cx="${cx}" cy="${cy + 58}" rx="36" ry="11" fill="var(--astro-visor)"/>
    <circle cx="${cx}" cy="${cy}" r="62" ${roupa}/>
    <rect x="${cx - 68}" y="${cy - 10}" width="11" height="26" rx="5.5" fill="#e5202b"/>
    <rect x="${cx + 57}" y="${cy - 10}" width="11" height="26" rx="5.5" fill="#e5202b"/>
    <rect x="${cx - 50}" y="${cy - 38}" width="100" height="68" rx="34" fill="var(--astro-visor)"/>
    <path d="M${cx - 38} ${cy - 10}a28 28 0 0 1 24-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>
    <circle cx="${cx + 22}" cy="${cy + 4}" r="11" fill="#ff3b44" opacity=".55"/>`;
  // Tronco com o painel vermelho no peito
  const tronco = `
    <path d="M28 240c0-52 36-84 92-84s92 32 92 84z" ${roupa}/>
    <path d="M60 240c2-26 14-44 34-52M180 240c-2-26-14-44-34-52" fill="none" stroke="var(--astro-detalhe)" stroke-width="3" stroke-linecap="round"/>
    <rect x="100" y="196" width="40" height="26" rx="6" fill="#e5202b"/>
    <circle cx="112" cy="209" r="3.5" fill="#fff"/><rect x="120" y="205" width="14" height="3" rx="1.5" fill="#fff"/><rect x="120" y="211" width="10" height="3" rx="1.5" fill="#fff"/>`;
  const braco = (d) => `<path d="${d}" fill="none" stroke="var(--astro-contorno)" stroke-width="28" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--astro-roupa)" stroke-width="24" stroke-linecap="round"/>`;
  const luva = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="15" fill="#e5202b"/>`;

  const POSES = {
    acenando: `${estrelas}${marte(176, 70, 46)}${tronco}${braco('M196 214C214 190 222 160 216 128')}${luva(216, 120)}
      <path d="M232 98l8-8M238 116h10M226 84l2-11" stroke="var(--astro-detalhe)" stroke-width="3" stroke-linecap="round"/>${capacete(112, 100)}`,
    celular: `${estrelas}${marte(186, 62, 40)}${tronco}${braco('M52 222C74 214 100 206 122 198')}
      <rect x="120" y="150" width="46" height="78" rx="9" fill="#141416" stroke="#e5202b" stroke-width="4" transform="rotate(12 143 189)"/>
      <path d="M134 178l7 7 14-16" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="rotate(12 143 189)"/>
      ${luva(124, 200)}${capacete(112, 96)}`,
    flutuando: `${estrelas}${marte(46, 196, 30)}
      <path d="M234 14C216 50 206 84 168 118" fill="none" stroke="var(--astro-detalhe)" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>
      <g transform="rotate(-18 120 140) translate(0 -12)">
        ${braco('M104 206L92 232')}${braco('M138 206L152 230')}
        <rect x="80" y="226" width="24" height="14" rx="7" fill="#e5202b" transform="rotate(-20 92 233)"/><rect x="142" y="224" width="24" height="14" rx="7" fill="#e5202b" transform="rotate(25 154 231)"/>
        ${braco('M80 168C60 150 54 128 60 108')}${luva(60, 102)}
        ${braco('M160 168C182 176 194 190 200 206')}${luva(202, 210)}
        <rect x="72" y="140" width="96" height="78" rx="32" fill="var(--astro-roupa)" stroke="var(--astro-contorno)" stroke-width="2"/>
        <rect x="100" y="168" width="40" height="26" rx="6" fill="#e5202b"/><circle cx="112" cy="181" r="3.5" fill="#fff"/><rect x="120" y="177" width="14" height="3" rx="1.5" fill="#fff"/>
        <g transform="translate(0 -12) scale(1)">${capacete(120, 88)}</g>
      </g>`,
    cadeado: `${estrelas}${marte(182, 66, 44)}${tronco}${capacete(120, 98)}
      <path d="M104 186v-12a16 16 0 0 1 32 0v12" fill="none" stroke="#141416" stroke-width="7"/>
      <rect x="94" y="184" width="52" height="42" rx="8" fill="#e5202b" stroke="#141416" stroke-width="3"/>
      <circle cx="120" cy="201" r="5" fill="#fff"/><rect x="117.5" y="203" width="5" height="11" rx="2" fill="#fff"/>`,
    embarque: `${estrelas}${marte(190, 52, 30)}${tronco}${braco('M196 214C214 190 222 160 216 128')}${luva(216, 120)}
      ${braco('M52 222C42 206 44 192 54 182')}${capacete(120, 98)}
      <g transform="rotate(-10 55 152)"><rect x="22" y="130" width="66" height="42" fill="var(--astro-roupa)" stroke="var(--astro-contorno)" stroke-width="2"/><rect x="67" y="130" width="21" height="42" fill="#e5202b"/><path d="M62 130v42" stroke="var(--astro-detalhe)" stroke-width="2" stroke-dasharray="4 3"/><path d="M28 144h28M28 154h20" stroke="var(--astro-detalhe)" stroke-width="3" stroke-linecap="round"/></g>
      ${luva(56, 178)}`,
    espiando: `${estrelas}
      <g transform="translate(0 28)">${capacete(120, 96)}</g>
      ${marte(120, 262, 112)}
      ${luva(70, 158)}${luva(170, 158)}`,
  };

  const alt = rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="astronauta ${classe}" viewBox="0 0 240 240" width="${largura}" height="${largura}" ${alt} xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="${id}-marte" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ff5a62"/><stop offset="1" stop-color="#7a0f16"/></radialGradient></defs>
    ${POSES[pose] || POSES.acenando}
  </svg>`;
}

// Páginas estáticas: <span data-astronauta="flutuando" data-largura="300" data-rotulo="..."></span>
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-astronauta]').forEach((el) => {
    el.outerHTML = astronautaHtml(el.dataset.astronauta, { classe: el.className, largura: Number(el.dataset.largura) || 140, rotulo: el.dataset.rotulo || '' });
  });
});
