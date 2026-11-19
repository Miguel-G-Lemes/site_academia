/* Planos que a pessoa logada já tem ativos (mensal e/ou anual) */
async function tiposDePlanoAtivos() {
  if (typeof sb === 'undefined') return new Set();
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return new Set();
  const { data } = await sb.from('student_plans').select('kind, students!inner(user_id)')
    .eq('students.user_id', session.user.id).eq('status', 'ativo').gte('end_date', hoje());
  return new Set((data || []).map((p) => p.kind));
}
