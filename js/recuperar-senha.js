/* "Esqueci minha senha": envia por e-mail um link para criar uma nova senha.
   Ids esperados na página: esqueci-senha, form-recuperar, recuperar-email, recuperar-retorno, recuperar-voltar. */
function iniciarRecuperacaoDeSenha(idFormularioLogin) {
  const login = document.getElementById(idFormularioLogin);
  const form = document.getElementById('form-recuperar');
  const retorno = document.getElementById('recuperar-retorno');
  const alternar = (recuperando) => { login.hidden = recuperando; form.hidden = !recuperando; retorno.textContent = ''; };

  document.getElementById('esqueci-senha').addEventListener('click', () => alternar(true));
  document.getElementById('recuperar-voltar').addEventListener('click', () => alternar(false));

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const botao = form.querySelector('button[type=submit]');
    botao.disabled = true;
    const destino = new URL('redefinir-senha.html', location.href).href;
    const { error } = await sb.auth.resetPasswordForEmail(document.getElementById('recuperar-email').value.trim(), { redirectTo: destino });
    botao.disabled = false;
    retorno.className = error ? 'retorno retorno--erro' : 'retorno retorno--ok';
    retorno.textContent = error ? 'Não foi possível enviar agora. Tente de novo em instantes.' : 'Se o e-mail estiver cadastrado, enviamos o link para criar uma nova senha.';
  });
}
