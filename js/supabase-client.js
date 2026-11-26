// Cliente único do Supabase (usa só a chave pública definida em config.js).
// Sem internet ou com a biblioteca bloqueada, sb fica null e cada tela mostra um aviso em vez de quebrar.
const sb = window.supabase ? supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;

if (!sb) {
  document.addEventListener('DOMContentLoaded', () => {
    const faixa = document.createElement('p');
    faixa.className = 'sem-conexao';
    faixa.setAttribute('role', 'alert');
    faixa.textContent = 'Sem conexão com o servidor da academia. Confira a internet e recarregue a página.';
    document.body.prepend(faixa);
  });
}
