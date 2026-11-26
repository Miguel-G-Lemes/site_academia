/* Tela Alunos: filtro por modalidades (regras puras, testadas em testes/alunos.test.js).
   O aluno "faz" as modalidades dos planos em vigor: ativos ou aguardando pagamento, ainda não vencidos. */
function modalidadesDoAluno(planos, dataHoje) {
  const emVigor = (planos || []).filter((p) => p.status !== 'cancelado' && p.end_date >= dataHoje);
  return [...new Set(emVigor.flatMap((p) => p.modality_ids || []))];
}

// O aluno precisa fazer TODAS as modalidades marcadas ao mesmo tempo (ex.: musculação E natação E aeróbico)
function passaNoFiltroDeModalidades(modalidadesDoAlunoAtual, escolhidas) {
  return escolhidas.every((id) => modalidadesDoAlunoAtual.includes(id));
}

if (typeof module !== 'undefined') {
  module.exports = { modalidadesDoAluno, passaNoFiltroDeModalidades };
}
