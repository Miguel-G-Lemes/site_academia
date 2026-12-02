/* Regras puras da grade de horários das páginas de modalidade (testadas em testes/modalidade-grade.test.js).
   Um horário (slot) vem de class_slots: { weekday (0 = domingo), start_time 'HH:MM:SS', duration_min, capacity }. */

// Segunda primeiro, domingo por último (como a academia lê a semana)
const ORDEM_DOS_DIAS = [1, 2, 3, 4, 5, 6, 0];

const horaDaGrade = (texto) => String(texto).slice(0, 5);

// Natação e hidroginástica: criança e idoso fazem 45 min, adulto 60 (mesma regra de available_slots)
function filtrarPorFaixa(slots, faixa) {
  if (!faixa) return slots;
  const duracao = faixa === 'crianca-idoso' ? 45 : 60;
  return slots.filter((s) => s.duration_min === duracao);
}

// { dias: dias com horário, em ORDEM_DOS_DIAS; linhas: uma por hora + duração, com os dias em que acontece }
function montarGrade(slots) {
  const linhas = new Map();
  slots.forEach((s) => {
    const hora = horaDaGrade(s.start_time);
    const chave = `${hora}|${s.duration_min}`;
    if (!linhas.has(chave)) linhas.set(chave, { hora, duracao: s.duration_min, dias: new Set() });
    linhas.get(chave).dias.add(s.weekday);
  });
  const ordenar = (dias) => ORDEM_DOS_DIAS.filter((d) => dias.has(d));
  const todos = new Set(slots.map((s) => s.weekday));
  return {
    dias: ordenar(todos),
    linhas: [...linhas.values()]
      .sort((a, b) => a.hora.localeCompare(b.hora) || a.duracao - b.duracao)
      .map((l) => ({ ...l, dias: ordenar(l.dias) })),
  };
}

function capacidadeMaxima(slots) {
  const valores = slots.map((s) => s.capacity).filter((c) => typeof c === 'number');
  return valores.length ? Math.max(...valores) : null;
}

// Dia da semana (0 = domingo) no horário de Brasília, qualquer que seja o fuso do aparelho
function diaDeHojeBrasilia(agora = new Date()) {
  const dia = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(agora);
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(dia);
}

if (typeof module !== 'undefined') {
  module.exports = { ORDEM_DOS_DIAS, horaDaGrade, filtrarPorFaixa, montarGrade, capacidadeMaxima, diaDeHojeBrasilia };
}
