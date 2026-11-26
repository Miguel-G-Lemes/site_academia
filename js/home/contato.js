/* Seção de contato: endereço com rota, horários, WhatsApp, telefone e e-mail (dados de dados-site.js) */
(function renderContato() {
  const lista = document.getElementById('lista-contato');
  if (!lista) return;
  lista.innerHTML = `
    <div><dt>Endereço</dt><dd>${esc(CONTATO.endereco)}<br><a href="${linkComoChegar()}" target="_blank" rel="noopener">Abrir rota no mapa</a></dd></div>
    <div><dt>Horário</dt><dd>${CONTATO.horarios.map(esc).join('<br>')}</dd></div>
    <div><dt>WhatsApp</dt><dd><a href="${linkWhatsapp()}" target="_blank" rel="noopener">Mandar mensagem</a></dd></div>
    <div><dt>Telefone</dt><dd><a href="tel:${esc(CONTATO.telefoneLink)}">${esc(CONTATO.telefone)}</a></dd></div>
    <div><dt>E-mail</dt><dd><a href="mailto:${esc(CONTATO.email)}">${esc(CONTATO.email)}</a></dd></div>`;
})();
