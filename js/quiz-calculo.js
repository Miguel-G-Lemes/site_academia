/* Quiz "Qual modalidade combina com você?": perguntas, pontos, desempate e frase do motivo.
   Regras puras (testadas em testes/quiz.test.js); a tela fica em js/quiz.js. */
const PERGUNTAS_QUIZ = [
  { id: 'q1', titulo: 'Qual é o seu objetivo agora?', opcoes: [
    { id: 'forca', rotulo: 'Ganhar força e massa muscular', motivo: 'quer ganhar força e massa muscular' },
    { id: 'condicionamento', rotulo: 'Emagrecer e ganhar condicionamento', motivo: 'quer emagrecer e ganhar condicionamento' },
    { id: 'postura', rotulo: 'Melhorar postura e controle do corpo', motivo: 'quer melhorar a postura e o controle do corpo' },
    { id: 'agua', rotulo: 'Treinar com menos impacto ou aprender a nadar', motivo: 'quer treinar com menos impacto ou aprender a nadar' },
  ] },
  { id: 'q2', titulo: 'Tem alguma dor, lesão ou condição de saúde?', opcoes: [
    { id: 'nenhuma', rotulo: 'Não', motivo: 'não tem dor nem limitação' },
    { id: 'articulacoes', rotulo: 'Joelho, quadril ou ombro', motivo: 'precisa poupar joelho, quadril ou ombro', aviso: 'Conte da dor ao professor na chegada.' },
    { id: 'coluna', rotulo: 'Coluna ou postura', motivo: 'precisa cuidar da coluna', aviso: 'Conte da dor ao professor na chegada.' },
    { id: 'coracao', rotulo: 'Coração, pressão ou respiração', motivo: 'precisa de um treino leve para o coração', aviso: 'Antes da primeira aula, peça liberação médica.' },
  ] },
  { id: 'q3', titulo: 'Como você prefere treinar?', opcoes: [
    { id: 'animada', rotulo: 'Turma animada, com música', motivo: 'gosta de turma animada, com música' },
    { id: 'pequena', rotulo: 'Turma pequena, com atenção de perto', motivo: 'prefere turma pequena e atenção de perto' },
    { id: 'sozinho', rotulo: 'Sozinho, no meu ritmo', motivo: 'prefere treinar sozinho, no seu ritmo' },
  ] },
  // Quarta pergunta (obrigatória): nível atual; soma pontos leves
  { id: 'q4', titulo: 'Qual é o seu nível hoje?', opcoes: [
    { id: 'comecando', rotulo: 'Estou começando ou sedentário', motivo: 'está começando agora' },
    { id: 'voltando', rotulo: 'Estou voltando depois de um tempo parado', motivo: 'está voltando depois de um tempo parado' },
    { id: 'frequente', rotulo: 'Já treino com frequência', motivo: 'já treina com frequência' },
  ] },
];

// Ordem usada quando o empate não se resolve por horário
const ORDEM_FIXA = ['musculacao', 'aerobico', 'danca', 'pilates', 'natacao', 'hidro'];

// Pontos por resposta (modalidade → pontos)
const PONTOS = {
  q1: {
    forca: { musculacao: 3, aerobico: 1 },
    condicionamento: { aerobico: 3, danca: 3 },
    postura: { pilates: 3, hidro: 1 },
    agua: { natacao: 3, hidro: 3 },
  },
  q2: {
    nenhuma: {},
    articulacoes: { hidro: 3, pilates: 2, natacao: 1 },
    coluna: { pilates: 3 },
    coracao: { hidro: 3, natacao: 2 },
  },
  q3: {
    animada: { danca: 3, aerobico: 1 },
    pequena: { pilates: 2, natacao: 2 },
    sozinho: { musculacao: 3, aerobico: 2, natacao: 1 },
  },
  q4: {                                  // ajuste leve: só desempata e refina
    comecando: { hidro: 1, pilates: 1, danca: 1 },
    voltando: { hidro: 1, pilates: 1, aerobico: 1 },
    frequente: { musculacao: 2, aerobico: 1, natacao: 2 },
  },
};

// As 6 modalidades com a soma de pontos, da maior para a menor (empate pela ordem fixa)
function ranking(respostas) {
  return ORDEM_FIXA
    .map((modalidade) => ({
      modalidade,
      pontos: ['q1', 'q2', 'q3', 'q4'].reduce((soma, q) => soma + ((PONTOS[q][respostas[q]] || {})[modalidade] || 0), 0),
    }))
    .sort((a, b) => b.pontos - a.pontos);   // sort estável: empate mantém a ordem fixa
}

const empatadosNoTopo = (rank) => rank.filter((x) => x.pontos === rank[0].pontos).map((x) => x.modalidade);

// cedo[id] = 'AAAA-MM-DDTHH:MM' da primeira aula livre, ou null. Entre os empatados no topo vence a aula mais cedo.
function resolverEmpate(rank, cedo) {
  const topo = empatadosNoTopo(rank);
  const comHorario = topo.filter((id) => cedo && cedo[id]).sort((a, b) => (cedo[a] < cedo[b] ? -1 : cedo[a] > cedo[b] ? 1 : 0));
  const principal = comHorario[0] || topo[0];
  const segunda = rank.map((x) => x.modalidade).find((id) => id !== principal);
  return { principal, segunda };
}

// "Pilates. Você quer melhorar a postura e o controle do corpo, precisa cuidar da coluna e prefere turma pequena e atenção de perto. Conte da dor ao professor na chegada."
function motivo(modalidade, respostas, nomes) {
  const nomesUsados = nomes || (typeof MODALIDADES !== 'undefined' ? MODALIDADES : {});
  const opcao = (q) => { const p = PERGUNTAS_QUIZ.find((x) => x.id === q); return p.opcoes.find((o) => o.id === respostas[q]); };
  const trechos = PERGUNTAS_QUIZ.map((p) => opcao(p.id)).filter(Boolean).map((o) => o.motivo);   // q4 só entra se respondida
  const lista = trechos.length > 1 ? `${trechos.slice(0, -1).join(', ')} e ${trechos[trechos.length - 1]}` : trechos[0];
  const frase = `${nomesUsados[modalidade] || modalidade}. Você ${lista}.`;
  const aviso = opcao('q2').aviso;
  return aviso ? `${frase} ${aviso}` : frase;
}

// 'Hoje · 18:30 · 60 min · 3 vagas' (h = { data, inicio, duracao, vagas }; hoje = 'AAAA-MM-DD')
function rotuloHorario(h, hoje) {
  const amanha = new Date(hoje + 'T12:00:00');
  amanha.setDate(amanha.getDate() + 1);
  const dia = h.data === hoje ? 'Hoje'
    : h.data === amanha.toLocaleDateString('sv-SE') ? 'Amanhã'
    : new Date(h.data + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });
  return dia + ' · ' + h.inicio.slice(0, 5) + ' · ' + h.duracao + ' min · ' + h.vagas + (h.vagas === 1 ? ' vaga' : ' vagas');
}

if (typeof module !== 'undefined') {
  module.exports = { PERGUNTAS_QUIZ, ORDEM_FIXA, PONTOS, ranking, empatadosNoTopo, resolverEmpate, motivo, rotuloHorario };
}
