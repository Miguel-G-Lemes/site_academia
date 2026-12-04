/* Regras puras da reserva confirmada: código do bilhete, leitura segura do que foi guardado,
   arquivo .ics, links de WhatsApp e mapa. Testadas em testes/reserva-calculo.test.js. */
const CHAVE_RESERVA = 'marte.reserva';
const nomeDoArquivoIcs = 'aula-experimental-marte.ics';
const LEMBRETES_ICS = [['-P7D', 7 * 24 * 60], ['-P1D', 24 * 60], ['-PT1H', 60]];   // gatilho, minutos antes
const MIN = 60 * 1000;

const codigoDoBilhete = (id) => `MRT-${String(id).replace(/[^0-9a-f]/gi, '').slice(0, 6).toUpperCase()}`;

// Texto guardado no sessionStorage → reserva válida ou null (JSON quebrado, campo faltando, data ou hora inválida)
function lerReserva(texto) {
  let dados;
  try { dados = JSON.parse(texto); } catch (e) { return null; }
  if (!dados || typeof dados !== 'object') return null;
  const { id, modality, modalityId, date, time, duration, nome } = dados;
  if (typeof id !== 'string' || !id || typeof modality !== 'string' || !modality) return null;
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const dia = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(dia.getTime()) || dia.toISOString().slice(0, 10) !== date) return null;
  const hora = typeof time === 'string' && /^(\d{2}):(\d{2})(:\d{2})?$/.exec(time);
  if (!hora || Number(hora[1]) > 23 || Number(hora[2]) > 59) return null;
  if (!Number.isInteger(duration) || duration <= 0) return null;
  return {
    id, modality, date, duration,
    modalityId: typeof modalityId === 'string' ? modalityId : '',
    time: `${hora[1]}:${hora[2]}`,
    nome: typeof nome === 'string' ? nome : '',
  };
}

function guardarReserva(armazem, reserva) {
  try { armazem.setItem(CHAVE_RESERVA, JSON.stringify(reserva)); return true; } catch (e) { return false; }
}

// Instante real da aula (Brasília é UTC−03:00, sem horário de verão)
const inicioDaAula = (r) => new Date(`${r.date}T${r.time.slice(0, 5)}:00-03:00`);

const lembretesDoIcs = (r, agoraMs) => {
  const inicio = inicioDaAula(r).getTime();
  return LEMBRETES_ICS.filter(([, minutos]) => inicio - minutos * MIN > agoraMs).map(([gatilho]) => gatilho);
};

const escaparTextoIcs = (texto) => String(texto)
  .replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

// Linhas do .ics têm no máximo 75 octetos; a continuação começa com um espaço. Nunca corta um caractere no meio.
function dobrarLinhaIcs(linha) {
  const codificador = new TextEncoder();
  const partes = [];
  let atual = '';
  let octetos = 0;
  for (const caractere of linha) {
    const tamanho = codificador.encode(caractere).length;
    const limite = partes.length === 0 ? 75 : 74;
    if (octetos + tamanho > limite) { partes.push(atual); atual = ''; octetos = 0; }
    atual += caractere;
    octetos += tamanho;
  }
  partes.push(atual);
  return partes.join('\r\n ');
}

const doisDigitos = (n) => String(n).padStart(2, '0');
function formatoLocal(instante) {                       // Date → AAAAMMDDTHHMMSS em Brasília
  const d = new Date(instante.getTime() - 3 * 60 * MIN);
  return `${d.getUTCFullYear()}${doisDigitos(d.getUTCMonth() + 1)}${doisDigitos(d.getUTCDate())}T${doisDigitos(d.getUTCHours())}${doisDigitos(d.getUTCMinutes())}00`;
}
const formatoUtc = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function gerarIcs(r, { local, agoraMs }) {
  const inicio = inicioDaAula(r);
  const fim = new Date(inicio.getTime() + r.duration * MIN);
  const codigo = codigoDoBilhete(r.id);
  const alarmes = lembretesDoIcs(r, agoraMs).flatMap((gatilho) => [
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Aula experimental na Marte', `TRIGGER:${gatilho}`, 'END:VALARM',
  ]);
  const linhas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Academia Marte//Reserva//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:America/Sao_Paulo',
    'BEGIN:STANDARD', 'TZOFFSETFROM:-0300', 'TZOFFSETTO:-0300', 'TZNAME:-03', 'DTSTART:19700101T000000', 'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${r.id}@academiamarte`,
    `DTSTAMP:${formatoUtc(agoraMs)}`,
    `DTSTART;TZID=America/Sao_Paulo:${formatoLocal(inicio)}`,
    `DTEND;TZID=America/Sao_Paulo:${formatoLocal(fim)}`,
    `SUMMARY:${escaparTextoIcs(`Aula experimental de ${r.modality} · Academia Marte`)}`,
    `LOCATION:${escaparTextoIcs(local)}`,
    `DESCRIPTION:${escaparTextoIcs(`Código do bilhete: ${codigo}. Chegue 10 minutos antes.`)}`,
    ...alarmes,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return `${linhas.map(dobrarLinhaIcs).join('\r\n')}\r\n`;
}

const dataCurta = (iso) => iso.split('-').reverse().slice(0, 2).join('/');
const mensagemWhatsapp = (r) =>
  `Olá! Tenho aula experimental de ${r.modality} em ${dataCurta(r.date)} às ${r.time.slice(0, 5)}. Código ${codigoDoBilhete(r.id)}.`;
const linkWhatsapp = (numero, r) => `https://wa.me/${numero}?text=${encodeURIComponent(mensagemWhatsapp(r))}`;
const linkMapa = (endereco) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;

// ---------- Lista das reservas feitas neste aparelho (localStorage) ----------
const CHAVE_LISTA = 'marte.reservas';
const MAX_RESERVAS = 10;
const DIAS_DE_HISTORICO = 30;                 // aula que acabou há mais que isso some da lista

const fimDaAula = (r) => new Date(inicioDaAula(r).getTime() + r.duration * MIN);

// Texto guardado → lista de reservas válidas; item ruim é descartado e lista quebrada vira []
function lerListaDeReservas(texto) {
  let lista;
  try { lista = JSON.parse(texto); } catch (e) { return []; }
  if (!Array.isArray(lista)) return [];
  return lista.map((item) => lerReserva(JSON.stringify(item))).filter(Boolean);
}

// Põe a reserva na frente da lista, sem repetir o id e com no máximo MAX_RESERVAS. false se o armazém falhar.
function adicionarReserva(armazem, reserva) {
  try {
    const atual = lerListaDeReservas(armazem.getItem(CHAVE_LISTA));
    const nova = [reserva, ...atual.filter((r) => r.id !== reserva.id)].slice(0, MAX_RESERVAS);
    armazem.setItem(CHAVE_LISTA, JSON.stringify(nova));
    return true;
  } catch (e) { return false; }
}

// Próximas (da mais perto para a mais longe) e passadas (da mais recente para a mais antiga)
function separarReservas(lista, agoraMs) {
  const limite = agoraMs - DIAS_DE_HISTORICO * 24 * 60 * MIN;
  const proximas = [];
  const passadas = [];
  lista.forEach((r) => {
    const fim = fimDaAula(r).getTime();
    if (fim >= agoraMs) proximas.push(r);
    else if (fim >= limite) passadas.push(r);
  });
  proximas.sort((a, b) => inicioDaAula(a) - inicioDaAula(b));
  passadas.sort((a, b) => inicioDaAula(b) - inicioDaAula(a));
  return { proximas, passadas };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CHAVE_RESERVA, nomeDoArquivoIcs, codigoDoBilhete, lerReserva, guardarReserva, inicioDaAula,
    lembretesDoIcs, escaparTextoIcs, dobrarLinhaIcs, gerarIcs, mensagemWhatsapp, linkWhatsapp, linkMapa,
    CHAVE_LISTA, MAX_RESERVAS, DIAS_DE_HISTORICO, fimDaAula, lerListaDeReservas, adicionarReserva, separarReservas,
  };
}
