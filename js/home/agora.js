/* Painel de status no começo do topo da página: aberta ou fechada agora, endereço curto com rota e WhatsApp.
   Depende de dados-site.js (CONTATO e FUNCIONAMENTO). */
const NOMES_DOS_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// '06:00' vira '6h'; '06:30' vira '6h30'
function horaCurta(texto) {
  const [h, m] = texto.split(':').map(Number);
  return `${h}h${m ? String(m).padStart(2, '0') : ''}`;
}

function minutosDoDia(texto) {
  const [h, m] = texto.split(':').map(Number);
  return h * 60 + m;
}

// Dia da semana e minutos do dia no horário de Brasília, qualquer que seja o fuso do aparelho
function relogioDaAcademia(agora) {
  const partes = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(agora).map((p) => [p.type, p.value]));
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.weekday);
  return { dia, minutos: Number(partes.hour) * 60 + Number(partes.minute) };
}

// { aberta, texto } para o momento informado
function situacaoDoFuncionamento(agora = new Date()) {
  const { dia, minutos } = relogioDaAcademia(agora);
  const hojeAbre = FUNCIONAMENTO[dia];
  if (hojeAbre && minutos >= minutosDoDia(hojeAbre[0]) && minutos < minutosDoDia(hojeAbre[1])) {
    return { aberta: true, texto: `Aberta agora, até as ${horaCurta(hojeAbre[1])}`, curto: `ABERTA · FECHA ÀS ${horaCurta(hojeAbre[1]).toUpperCase()}` };
  }
  if (hojeAbre && minutos < minutosDoDia(hojeAbre[0])) {
    return { aberta: false, texto: `Fechada agora. Abre hoje às ${horaCurta(hojeAbre[0])}`, curto: `FECHADA · ABRE HOJE ÀS ${horaCurta(hojeAbre[0]).toUpperCase()}` };
  }
  for (let i = 1; i <= 7; i++) {
    const proximo = (dia + i) % 7;
    if (FUNCIONAMENTO[proximo]) {
      const quando = i === 1 ? 'amanhã' : NOMES_DOS_DIAS[proximo];
      const abre = horaCurta(FUNCIONAMENTO[proximo][0]);
      return { aberta: false, texto: `Fechada agora. Abre ${quando} às ${abre}`, curto: `FECHADA · ABRE ${quando.toUpperCase()} ÀS ${abre.toUpperCase()}` };
    }
  }
  return { aberta: false, texto: 'Fechada agora', curto: 'FECHADA' };
}

// 'Rua X, 123, Bairro, Cidade/UF' vira 'Rua X, 123, Bairro'
const enderecoCurto = (endereco) => endereco.split(',').slice(0, 3).join(',').trim();

const linkComoChegar = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTATO.endereco)}`;
const linkWhatsapp = () => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.mensagemWhatsapp)}`;

(function mostrarAgora() {
  if (typeof document === 'undefined') return;   // carregado pelos testes no Node
  const faixa = document.getElementById('agora');
  if (!faixa) return;
  function atualizar() {
    const situacao = situacaoDoFuncionamento();
    const status = faixa.querySelector('[data-status]');
    status.textContent = situacao.curto;
    status.title = situacao.texto;
    faixa.classList.toggle('agora--aberta', situacao.aberta);
  }
  faixa.querySelector('[data-endereco]').textContent = enderecoCurto(CONTATO.endereco);
  faixa.querySelector('[data-como-chegar]').href = linkComoChegar();
  faixa.querySelector('[data-whatsapp]').href = linkWhatsapp();
  atualizar();
  setInterval(atualizar, 60000);
})();

if (typeof module !== 'undefined') module.exports = { situacaoDoFuncionamento, horaCurta, enderecoCurto };
