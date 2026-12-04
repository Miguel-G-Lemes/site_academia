/* Telefone brasileiro com DDD: máscara "(11) 91234-5678" enquanto digita e validação de 10 ou 11 números.
   Regras puras (testadas em testes/telefone.test.js). O banco aceita no máximo 20 caracteres (book_trial). */
const TELEFONE_MAX = 15;   // "(11) 91234-5678"

function formatarTelefone(texto) {
  const n = String(texto ?? '').replace(/\D/g, '').slice(0, 11);
  if (!n) return '';
  if (n.length <= 2) return `(${n}`;
  const ddd = `(${n.slice(0, 2)}) `;
  const resto = n.slice(2);
  if (resto.length <= 5) return ddd + resto;
  const corte = n.length === 11 ? 5 : 4;   // celular: 9 dígitos; fixo: 8
  return `${ddd}${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

const telefoneValido = (texto) => /^\d{10,11}$/.test(String(texto ?? '').replace(/\D/g, ''));

if (typeof module !== 'undefined') module.exports = { TELEFONE_MAX, formatarTelefone, telefoneValido };
