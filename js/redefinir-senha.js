/* Página aberta pelo link do e-mail: cria a nova senha */
const el = (id) => document.getElementById(id);

function mostrarRetorno(texto, tipo) {
  el('retorno').textContent = texto;
  el('retorno').className = `retorno retorno--${tipo}`;
}

sb.auth.onAuthStateChange((evento) => {
  if (evento === 'PASSWORD_RECOVERY') el('formulario').hidden = false;
});

// Sem a sessão de recuperação, o link é inválido ou venceu
setTimeout(() => { if (el('formulario').hidden) mostrarRetorno('Link inválido ou vencido. Peça um novo em "Esqueci minha senha".', 'erro'); }, 3500);

el('formulario').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (el('senha').value.length < 6) return mostrarRetorno('A senha precisa ter ao menos 6 caracteres.', 'erro');
  if (el('senha').value !== el('confirmacao').value) return mostrarRetorno('As senhas não são iguais.', 'erro');
  const { error } = await sb.auth.updateUser({ password: el('senha').value });
  if (error) return mostrarRetorno(error.message, 'erro');
  mostrarRetorno('Senha alterada. Já pode entrar.', 'ok');
  el('formulario').hidden = true;
  el('depois').hidden = false;
});
