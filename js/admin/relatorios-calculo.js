/* Relatórios: cálculos puros (sem banco e sem tela), usados pelo painel e pelos testes em testes/.
   Presença = linha de attendance { student_id, check_in, check_out }. Horários no fuso do navegador. */

const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];   // segunda primeiro
const PERMANENCIA_MAXIMA_MIN = 12 * 60;   // acima disso, a saída foi esquecida (mesma regra da área do assinante)
const ANO_MINIMO = 2000;                    // evita "0050" virar 1950 no campo de data

const doisDigitos = (n) => String(n).padStart(2, '0');

// 'AAAA-MM-DD' de uma data, no fuso local
const textoDaData = (data) => `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;

// Período de um dia ('AAAA-MM-DD') ou de um mês ('AAAA-MM'): { inicio, fim } com fim exclusivo
function intervaloDoPeriodo(tipo, valor) {
  if (tipo === 'dia') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor || '')) return null;
    const [ano, mes, dia] = valor.split('-').map(Number);
    if (ano < ANO_MINIMO) return null;
    const inicio = new Date(ano, mes - 1, dia);
    if (inicio.getMonth() !== mes - 1) return null;          // ex.: 31/02
    return { inicio, fim: new Date(ano, mes - 1, dia + 1) };
  }
  if (tipo === 'mes') {
    if (!/^\d{4}-\d{2}$/.test(valor || '')) return null;
    const [ano, mes] = valor.split('-').map(Number);
    if (mes < 1 || mes > 12 || ano < ANO_MINIMO) return null;
    return { inicio: new Date(ano, mes - 1, 1), fim: new Date(ano, mes, 1) };
  }
  return null;
}

const alunosDiferentes = (presencas) => new Set(presencas.map((p) => p.student_id)).size;

// Minutos inteiros entre entrada e saída; null quando não houve saída ou o registro não faz sentido
function permanenciaEmMinutos(presenca) {
  if (!presenca.check_out) return null;
  const minutos = Math.round((new Date(presenca.check_out) - new Date(presenca.check_in)) / 60000);
  return minutos > 0 && minutos <= PERMANENCIA_MAXIMA_MIN ? minutos : null;
}

// Entrou e ainda não saiu, há menos tempo que o limite de saída esquecida
function estaNaAcademia(presenca, agora = new Date()) {
  return !presenca.check_out && agora - new Date(presenca.check_in) <= PERMANENCIA_MAXIMA_MIN * 60000;
}

function resumoDePresencas(presencas) {
  const duracoes = presencas.map(permanenciaEmMinutos).filter((m) => m !== null);
  return {
    alunos: alunosDiferentes(presencas),
    visitas: presencas.length,
    permanenciaMedia: duracoes.length ? Math.round(duracoes.reduce((a, b) => a + b, 0) / duracoes.length) : null,
  };
}

// Quantas chegadas em cada hora do dia (posição 0 = 0h ... 23 = 23h)
function chegadasPorHora(presencas) {
  const horas = new Array(24).fill(0);
  presencas.forEach((p) => { horas[new Date(p.check_in).getHours()] += 1; });
  return horas;
}

// Hora com mais chegadas: { hora, total } ou null sem dados. Empate fica com a mais cedo.
function horaDePico(porHora) {
  let pico = null;
  porHora.forEach((total, hora) => { if (total > 0 && (!pico || total > pico.total)) pico = { hora, total }; });
  return pico;
}

// Alunos diferentes em cada dia do mês: [{ dia, alunos }]
function alunosPorDia(presencas, inicioDoMes) {
  const totalDias = new Date(inicioDoMes.getFullYear(), inicioDoMes.getMonth() + 1, 0).getDate();
  const porDia = Array.from({ length: totalDias }, () => new Set());
  presencas.forEach((p) => {
    const data = new Date(p.check_in);
    if (data.getFullYear() === inicioDoMes.getFullYear() && data.getMonth() === inicioDoMes.getMonth()) {
      porDia[data.getDate() - 1].add(p.student_id);
    }
  });
  return porDia.map((alunos, i) => ({ dia: i + 1, alunos: alunos.size }));
}

// Dia com mais alunos: { dia, alunos } ou null
function diaMaisMovimentado(porDia) {
  return porDia.reduce((melhor, d) => (d.alunos > 0 && (!melhor || d.alunos > melhor.alunos) ? d : melhor), null);
}

// Chegadas por dia da semana (linhas, segunda primeiro) e hora (colunas 0..23)
function mapaSemanaHora(presencas) {
  const mapa = Array.from({ length: 7 }, () => new Array(24).fill(0));
  presencas.forEach((p) => {
    const data = new Date(p.check_in);
    mapa[(data.getDay() + 6) % 7][data.getHours()] += 1;
  });
  return mapa;
}

// Faixa de horas que vale mostrar: do primeiro ao último horário com chegada (padrão 6h às 22h)
function faixaDeHoras(porHora, padrao = [6, 22]) {
  const usadas = porHora.map((total, hora) => (total > 0 ? hora : -1)).filter((h) => h >= 0);
  if (!usadas.length) return padrao;
  return [Math.min(padrao[0], usadas[0]), Math.max(padrao[1], usadas[usadas.length - 1])];
}

// Plano que conta nos relatórios: pagamento pendente fica de fora
const planoValido = (plano) => plano.status !== 'pendente';
const incluiModalidade = (plano, id) => Array.isArray(plano.modality_ids) && plano.modality_ids.includes(id);
const dataNoPeriodo = (texto, intervalo) => Boolean(texto) && texto >= textoDaData(intervalo.inicio) && texto < textoDaData(intervalo.fim);

/* Captação por modalidade no período.
   experimentais: trial_bookings com { modality_id, status, lead_status, student_id } da data do período.
   planos: student_plans com { modality_ids, start_date }. */
function captacaoPorModalidade(experimentais, planos, idsModalidades, intervalo) {
  return idsModalidades.map((id) => {
    const daModalidade = experimentais.filter((e) => e.modality_id === id && e.status !== 'cancelada');
    const compareceram = daModalidade.filter((e) => e.status === 'realizada').length;
    const viraramAlunos = daModalidade.filter((e) => e.lead_status === 'plano_contratado' || e.student_id).length;
    const assinaturas = planos.filter((p) => planoValido(p) && incluiModalidade(p, id) && dataNoPeriodo(p.start_date, intervalo)).length;
    return {
      id,
      agendadas: daModalidade.length,
      compareceram,
      viraramAlunos,
      assinaturas,
      conversao: daModalidade.length ? Math.round((viraramAlunos / daModalidade.length) * 100) : null,
    };
  }).sort((a, b) => (b.assinaturas + b.agendadas) - (a.assinaturas + a.agendadas));
}

/* Alunos diferentes que vieram, por modalidade do plano. A presença não guarda a modalidade:
   um aluno com plano de musculação e natação conta nas duas. Só valem planos ativos durante o período
   (sem intervalo, valem todos os ativos). */
function presencaPorModalidade(presencas, planos, idsModalidades, intervalo = null) {
  const vieram = new Set(presencas.map((p) => p.student_id));
  const vigente = (p) => p.status === 'ativo' && (!intervalo
    || (p.start_date < textoDaData(intervalo.fim) && p.end_date >= textoDaData(intervalo.inicio)));
  return idsModalidades.map((id) => {
    const alunos = new Set(planos.filter((p) => vigente(p) && incluiModalidade(p, id) && vieram.has(p.student_id)).map((p) => p.student_id));
    return { id, alunos: alunos.size };
  });
}

// Célula de CSV: aspas duplicadas e sem fórmula (=, +, -, @ no começo viram texto no Excel)
function celulaCsv(valor) {
  let texto = String(valor ?? '');
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replace(/"/g, '""')}"`;
}

// Planilha das presenças do período (separador ";" para abrir direto no Excel em português)
function csvDePresencas(presencas) {
  const hora = (iso) => (iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '');
  const linhas = presencas.map((p) => [
    p.nome || '',
    new Date(p.check_in).toLocaleDateString('pt-BR'),
    hora(p.check_in),
    hora(p.check_out),
    permanenciaEmMinutos(p) ?? '',
  ].map(celulaCsv).join(';'));
  return ['Aluno;Data;Entrada;Saída;Minutos', ...linhas].join('\r\n');
}

const formatarMinutos = (minutos) => {
  if (minutos === null || minutos === undefined) return '-';
  minutos = Math.round(minutos);
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return h ? `${h}h${m ? ` ${doisDigitos(m)}min` : ''}` : `${m} min`;
};

// Avaliações dos assinantes: média, quantas boas (3 ou mais) e ruins (até 2,5) e quantas em cada nota, de 5 a 0
const NOTA_RUIM_MAXIMA = 2.5;
function resumoDeAvaliacoes(avaliacoes) {
  const notas = avaliacoes.map((a) => Number(a.rating)).filter((n) => n >= 0 && n <= 5);
  const distribuicao = Array.from({ length: 11 }, (_, i) => ({ nota: (10 - i) / 2, quantidade: 0 }));
  notas.forEach((n) => { distribuicao[10 - Math.round(n * 2)].quantidade += 1; });
  const ruins = notas.filter((n) => n <= NOTA_RUIM_MAXIMA).length;
  const media = notas.length ? Math.round((notas.reduce((s, n) => s + n, 0) / notas.length) * 10) / 10 : null;
  return { total: notas.length, media, boas: notas.length - ruins, ruins, distribuicao };
}

/* Alunos ativos por modalidade: aluno ativo com plano ativo que ainda não venceu.
   Quem tem duas modalidades conta nas duas. O gráfico e a lista usam este mesmo resultado,
   então o número da barra é sempre o tamanho da lista. Com dois planos, vale o que vence por último. */
function alunosAtivosPorModalidade(planos, modalidades, dataHoje) {
  const grupos = new Map(modalidades.map((id) => [id, new Map()]));
  planos.forEach((p) => {
    const aluno = p.students;
    if (p.status !== 'ativo' || p.end_date < dataHoje || !aluno || !aluno.active) return;
    (p.modality_ids || []).forEach((id) => {
      const grupo = grupos.get(id);
      if (!grupo) return;
      const atual = grupo.get(aluno.id);
      if (!atual || p.end_date > atual.fim) {
        grupo.set(aluno.id, { id: aluno.id, nome: aluno.name, desde: aluno.created_at, plano: p.kind, inicio: p.start_date, fim: p.end_date });
      }
    });
  });
  return modalidades.map((id) => ({
    id, alunos: [...grupos.get(id).values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
  }));
}

// Dias de hoje até a data (as duas no formato AAAA-MM-DD). Negativo: já passou.
function diasAte(dataHoje, data) {
  const dia = (texto) => Date.UTC(+texto.slice(0, 4), +texto.slice(5, 7) - 1, +texto.slice(8, 10));
  return Math.round((dia(data) - dia(dataHoje)) / 86400000);
}

if (typeof module !== 'undefined') {
  module.exports = {
    DIAS_SEMANA, intervaloDoPeriodo, textoDaData, resumoDePresencas, permanenciaEmMinutos, estaNaAcademia, chegadasPorHora, horaDePico,
    alunosPorDia, diaMaisMovimentado, mapaSemanaHora, faixaDeHoras, captacaoPorModalidade, presencaPorModalidade,
    celulaCsv, csvDePresencas, formatarMinutos, NOTA_RUIM_MAXIMA, resumoDeAvaliacoes, alunosAtivosPorModalidade, diasAte,
  };
}
