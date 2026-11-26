/* Área do assinante: confere quem está logado e se o plano está ativo */
async function verificarAcesso() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return { estado: 'visitante' };

  await sb.rpc('link_student');   // liga a conta ao cadastro de aluno pelo e-mail, se ainda não estiver ligada
  const { data: aluno } = await sb.from('students').select('id,name,active').eq('user_id', session.user.id).maybeSingle();
  if (!aluno) return { estado: 'sem-aluno', user: session.user };
  if (!aluno.active) return { estado: 'inativo', aluno, user: session.user };   // o banco esconde exercícios e ficha de aluno desativado

  const { data: planos } = await sb.from('student_plans').select('id,kind,end_date,modality_ids')
    .eq('student_id', aluno.id).eq('status', 'ativo').gte('end_date', hoje());
  if (!planos || !planos.length) return { estado: 'sem-plano', aluno, user: session.user };

  const modalidades = [...new Set(planos.flatMap((p) => p.modality_ids))];      // só estas aparecem nos exercícios
  const plano = planos.slice().sort((x, y) => y.end_date.localeCompare(x.end_date))[0];
  return { estado: 'ok', aluno, plano, modalidades, user: session.user };
}

const MENSAGENS_BLOQUEIO = {
  visitante: { titulo: 'Área exclusiva para assinantes', texto: 'Entre na sua conta para registrar presença, usar o timer e ver os exercícios.', acoes: [['Entrar na minha conta', 'aluno.html', ''], ['Ver planos', 'planos.html', 'btn--ghost']] },
  'sem-aluno': { titulo: 'Você ainda não é assinante', texto: 'Sua conta existe, mas não encontramos um plano para este e-mail. Assine para liberar a área.', acoes: [['Assinar um plano', 'assinar.html', '']] },
  inativo: { titulo: 'Sua matrícula está desativada', texto: 'Fale com a recepção da academia para reativar a matrícula ou assine um novo plano.', acoes: [['Assinar um plano', 'assinar.html', '']] },
  'sem-plano': { titulo: 'Seu plano não está ativo', texto: 'Renove a sua assinatura para voltar a usar a área do assinante.', acoes: [['Renovar assinatura', 'assinar.html', '']] },
};

function mostrarBloqueio(estado) {
  const m = MENSAGENS_BLOQUEIO[estado];
  campo('assinante-bloqueio').innerHTML = `
    <div class="bloqueio">
      ${astronautaHtml('cadeado')}
      <h2>${m.titulo}</h2>
      <p>${m.texto}</p>
      <div class="bloqueio__acoes">${m.acoes.map(([texto, link, classe]) => `<a class="btn btn--grande ${classe}" href="${link}">${texto}</a>`).join('')}</div>
    </div>`;
  campo('assinante-bloqueio').hidden = false;
}
