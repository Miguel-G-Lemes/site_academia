const test = require('node:test');
const assert = require('node:assert/strict');
const {
  CHAVE_RESERVA, nomeDoArquivoIcs, codigoDoBilhete, lerReserva, guardarReserva, inicioDaAula,
  lembretesDoIcs, escaparTextoIcs, dobrarLinhaIcs, gerarIcs, mensagemWhatsapp, linkWhatsapp, linkMapa,
} = require('../js/reserva-calculo.js');

const ID = 'a3f92b10-0000-4000-8000-000000000000';
const reserva = { id: ID, modality: 'Natação', modalityId: 'natacao', date: '2026-12-15', time: '18:30:00', duration: 45, nome: 'Ana Souza' };
const HORA = 3600 * 1000;
const antesDaAula = (horas) => inicioDaAula(reserva).getTime() - horas * HORA;

test('constantes', () => {
  assert.equal(CHAVE_RESERVA, 'marte.reserva');
  assert.equal(nomeDoArquivoIcs, 'aula-experimental-marte.ics');
});

test('codigoDoBilhete usa os 6 primeiros hexadecimais em caixa alta', () => {
  assert.equal(codigoDoBilhete(ID), 'MRT-A3F92B');
});

test('lerReserva recusa dados ruins e normaliza a hora', () => {
  const ok = (obj) => lerReserva(JSON.stringify(obj));
  assert.equal(lerReserva(null), null);
  assert.equal(lerReserva('{'), null);
  assert.equal(ok({ ...reserva, id: undefined }), null);
  assert.equal(ok({ ...reserva, date: '2026-13-40' }), null);
  assert.equal(ok({ ...reserva, time: '25:00' }), null);
  assert.equal(ok({ ...reserva, duration: 0 }), null);
  assert.equal(ok(reserva).time, '18:30');
  assert.equal(ok(reserva).nome, 'Ana Souza');
});

test('guardarReserva devolve false quando o armazém falha', () => {
  const guardado = {};
  assert.equal(guardarReserva({ setItem: (k, v) => { guardado[k] = v; } }, reserva), true);
  assert.equal(JSON.parse(guardado[CHAVE_RESERVA]).id, ID);
  assert.equal(guardarReserva({ setItem() { throw new Error('cheio'); } }, reserva), false);
});

test('inicioDaAula usa o horário de Brasília', () => {
  assert.equal(inicioDaAula(reserva).toISOString(), '2026-12-15T21:30:00.000Z');
});

test('lembretesDoIcs só devolve os que ainda estão no futuro', () => {
  assert.deepEqual(lembretesDoIcs(reserva, antesDaAula(240)), ['-P7D', '-P1D', '-PT1H']);
  assert.deepEqual(lembretesDoIcs(reserva, antesDaAula(72)), ['-P1D', '-PT1H']);
  assert.deepEqual(lembretesDoIcs(reserva, antesDaAula(5)), ['-PT1H']);
  assert.deepEqual(lembretesDoIcs(reserva, antesDaAula(0.5)), []);
});

test('escaparTextoIcs escapa barra, ponto e vírgula, vírgula e quebra de linha', () => {
  assert.equal(escaparTextoIcs('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
});

test('gerarIcs monta o arquivo com fuso, local, código e alarmes', () => {
  const agoraMs = antesDaAula(240);
  const ics = gerarIcs(reserva, { local: 'Rua Exemplo, 123, Bairro; Cidade', agoraMs });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(!/(^|[^\r])\n/.test(ics), 'só CRLF');
  const texto = ics.replace(/\r\n /g, '');
  assert.ok(texto.includes('DTSTART;TZID=America/Sao_Paulo:20261215T183000'));
  assert.ok(texto.includes('DTEND;TZID=America/Sao_Paulo:20261215T191500'));
  assert.ok(texto.includes('TZID:America/Sao_Paulo'));
  assert.ok(texto.includes(`UID:${ID}@academiamarte`));
  assert.ok(texto.includes('LOCATION:Rua Exemplo\\, 123\\, Bairro\\; Cidade'));
  assert.ok(texto.includes('MRT-A3F92B'));
  assert.equal((ics.match(/BEGIN:VALARM/g) || []).length, lembretesDoIcs(reserva, agoraMs).length);
  assert.equal((ics.match(/BEGIN:VALARM/g) || []).length, 3);
});

test('gerarIcs: aula que passa da meia-noite termina no dia seguinte', () => {
  const tarde = { ...reserva, time: '23:30:00', duration: 60 };
  const ics = gerarIcs(tarde, { local: 'x', agoraMs: 0 });
  assert.ok(ics.includes('DTEND;TZID=America/Sao_Paulo:20261216T003000'));
});

test('dobrarLinhaIcs respeita 75 octetos sem partir caractere', () => {
  const linha = 'DESCRIPTION:' + 'á'.repeat(100);
  const dobrada = dobrarLinhaIcs(linha);
  dobrada.split('\r\n').forEach((parte) => assert.ok(Buffer.byteLength(parte) <= 75, `linha de ${Buffer.byteLength(parte)} octetos`));
  assert.equal(dobrada.replace(/\r\n /g, ''), linha);
  assert.equal(dobrarLinhaIcs('curta'), 'curta');
});

test('mensagemWhatsapp é curta e não leva o nome', () => {
  const m = mensagemWhatsapp(reserva);
  assert.equal(m, 'Olá! Tenho aula experimental de Natação em 15/12 às 18:30. Código MRT-A3F92B.');
  assert.ok(!m.includes('Ana'));
});

test('linkWhatsapp e linkMapa', () => {
  const l = linkWhatsapp('5511999999999', reserva);
  assert.ok(l.startsWith('https://wa.me/5511999999999?text='));
  assert.equal(decodeURIComponent(l.split('?text=')[1]), mensagemWhatsapp(reserva));
  assert.equal(linkMapa('Rua A, 1'), 'https://www.google.com/maps/search/?api=1&query=Rua%20A%2C%201');
});

// ---------- Lista de reservas no aparelho ----------
const {
  CHAVE_LISTA, MAX_RESERVAS, DIAS_DE_HISTORICO, fimDaAula, lerListaDeReservas, adicionarReserva, separarReservas,
} = require('../js/reserva-calculo.js');

const outra = (id, date = '2026-12-15', time = '18:30:00') => ({ ...reserva, id, date, time });
const armazemFalso = (inicial = null) => {
  const dados = inicial === null ? {} : { [CHAVE_LISTA]: inicial };
  return { dados, getItem: (k) => (k in dados ? dados[k] : null), setItem: (k, v) => { dados[k] = v; } };
};
const DIA = 24 * HORA;

test('constantes da lista', () => {
  assert.equal(CHAVE_LISTA, 'marte.reservas');
  assert.equal(MAX_RESERVAS, 10);
  assert.equal(DIAS_DE_HISTORICO, 30);
});

test('lerListaDeReservas: lixo vira lista vazia e item ruim é descartado', () => {
  assert.deepEqual(lerListaDeReservas(null), []);
  assert.deepEqual(lerListaDeReservas('{'), []);
  assert.deepEqual(lerListaDeReservas('{"a":1}'), []);
  const lista = lerListaDeReservas(JSON.stringify([reserva, { ...reserva, id: 'x', date: '2026-13-40' }]));
  assert.equal(lista.length, 1);
  assert.equal(lista[0].time, '18:30');
});

test('adicionarReserva: grava, não repete e corta em 10', () => {
  const a = armazemFalso();
  assert.equal(adicionarReserva(a, reserva), true);
  assert.equal(lerListaDeReservas(a.dados[CHAVE_LISTA]).length, 1);
  adicionarReserva(a, reserva);
  assert.equal(lerListaDeReservas(a.dados[CHAVE_LISTA]).length, 1);
  const b = armazemFalso();
  for (let i = 0; i < 11; i += 1) adicionarReserva(b, outra(`id-${i}`));
  const lista = lerListaDeReservas(b.dados[CHAVE_LISTA]);
  assert.equal(lista.length, MAX_RESERVAS);
  assert.equal(lista[0].id, 'id-10');
  assert.ok(!lista.some((r) => r.id === 'id-0'));
});

test('adicionarReserva: armazém com defeito devolve false; texto quebrado é recomeçado', () => {
  assert.equal(adicionarReserva({ getItem: () => null, setItem() { throw new Error('cheio'); } }, reserva), false);
  assert.equal(adicionarReserva({ getItem() { throw new Error('bloqueado'); }, setItem() {} }, reserva), false);
  const a = armazemFalso('{quebrado');
  assert.equal(adicionarReserva(a, reserva), true);
  assert.equal(lerListaDeReservas(a.dados[CHAVE_LISTA]).length, 1);
});

test('fimDaAula passa da meia-noite', () => {
  assert.equal(fimDaAula({ ...reserva, time: '23:30:00', duration: 60 }).toISOString(), '2026-12-16T03:30:00.000Z');
});

test('separarReservas: próximas, passadas e corte de 30 dias', () => {
  const fim = fimDaAula(reserva).getTime();
  const inicio = inicioDaAula(reserva).getTime();
  const so = (agora) => separarReservas([reserva], agora);
  assert.equal(so(inicio + 10 * 60 * 1000).proximas.length, 1);
  assert.equal(so(fim + 60 * 1000).passadas.length, 1);
  assert.equal(so(fim + 29 * DIA).passadas.length, 1);
  const depois = so(fim + 31 * DIA);
  assert.equal(depois.proximas.length + depois.passadas.length, 0);
  const tres = [outra('c', '2026-12-20'), outra('a', '2026-12-16'), outra('b', '2026-12-18')];
  assert.deepEqual(separarReservas(tres, inicio - DIA).proximas.map((r) => r.id), ['a', 'b', 'c']);
  const passadas = separarReservas(tres, fim + 10 * DIA).passadas.map((r) => r.id);
  assert.deepEqual(passadas, ['c', 'b', 'a']);
});
