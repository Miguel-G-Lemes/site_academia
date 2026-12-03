# Meus bilhetes — design curto

Data: 2026-12-03 · Tamanho: pequeno a médio (1 página nova, 1 arquivo de JS compartilhado, 1 botão no cabeçalho). Continua `docs/superpowers/specs/2026-12-02-reserva-confirmada-design.md`.

## Intenção
A pessoa reencontra os bilhetes das aulas experimentais que marcou, sem refazer a reserva, e chega à aula com código e horário à mão.

## Objetivos
- Botão "Meus bilhetes" que abre `meus-bilhetes.html`.
- A página lista os bilhetes das aulas marcadas neste aparelho.
- Sem nenhuma reserva: o estado vazio já existente ("Não achamos sua reserva neste aparelho."), sem astronauta.

## Fora do escopo
- Ler reservas do Supabase, ligar à conta, status real (cancelada pela recepção), cancelar ou remarcar.
- Mudança no banco.

## Anti-objetivos
- Mais de um botão vermelho visível por vez no celular.
- Astronauta mais de uma vez na página, ou no estado vazio.
- Nome, telefone, e-mail ou código na URL.
- Cartão genérico, confete, "Parabéns".

## Abordagem (escolhida pelo usuário: A)
Lista no aparelho, em `localStorage`. Descartadas: B (função nova no banco, só para logados, banco ainda não testado) e C (as duas juntas, regra de mistura demais).

## Decisões
Marcadas como **[minha decisão]** o que você não decidiu na conversa.

- **Armazenamento.** Chave `marte.reservas` no `localStorage`: lista de reservas (mesmo formato de `lerReserva`), no máximo 10, a mais nova primeiro, sem repetir `id`. Cada item é validado com `lerReserva` ao ler; item ruim é descartado, lista quebrada vira lista vazia. **[minha decisão]**
- **Pós-reserva não muda.** `js/agendamento.js` continua gravando a reserva nova no `sessionStorage` (`marte.reserva`) e abre `reserva-confirmada.html`, que mostra só esse bilhete. Além disso, adiciona a reserva à lista do `localStorage`. Se o `localStorage` falhar, o redirecionamento acontece mesmo assim (a lista é um extra). **[minha decisão]**
- **Página.** `meus-bilhetes.html` + `js/meus-bilhetes.js`. O desenho do bilhete, o estado vazio e o download do `.ics` saem de `js/reserva.js` para `js/bilhete.js` (compartilhado), sem duplicar regra. `js/reserva.js` passa a usar esse arquivo. **[minha decisão]**
- **Ordem e aulas passadas.** Próximas aulas primeiro, da mais perto para a mais longe. Depois, sob o título "Já passaram", as aulas que acabaram, no máximo 30 dias depois do fim. Passou disso, o item some da lista na leitura. Aula já passada não mostra "Adicionar à agenda". **[minha decisão]**
- **Astronauta.** Pose `embarque` só no primeiro bilhete da lista (a próxima aula). Os demais e o estado vazio não têm astronauta. **[minha decisão]**
- **Botão vermelho.** Só o "Adicionar à agenda" da próxima aula é vermelho; nos outros bilhetes ele é contornado. WhatsApp sempre contornado. **[minha decisão]**
- **Botão "Meus bilhetes".** No cabeçalho, ao lado do login, em texto ou contorno, nunca vermelho; no menu do celular aparece como item. Fica sempre visível, mesmo sem reservas: a página vazia explica o que fazer. **[minha decisão]**
- **Textos (pt-BR).** Botão: "Meus bilhetes". Título: "Meus bilhetes". Linha de apoio: "Aulas experimentais marcadas neste aparelho." Seção das passadas: "Já passaram". Vazio: o texto atual.
- **Página.** `noindex`, fora do `sitemap.xml`, `data-sem-barra`, esconde o WhatsApp flutuante e o botão vermelho do topo (mesma regra de `reserva-confirmada.html`). `PAGINAS.bilhetes = 'meus-bilhetes.html'` e entra no regex de `ehHome`.

## Regras puras novas (`js/reserva-calculo.js`, com testes)
- `adicionarReserva(armazem, reserva): boolean`: junta à lista, tira repetido por `id`, corta em 10, devolve `false` se o armazém falhar.
- `lerListaDeReservas(texto): Reserva[]`: lista validada; lista ou item ruim não derruba.
- `separarReservas(lista, agoraMs): { proximas, passadas }`: ordena, aplica o corte de 30 dias.

## Revisão antes de entregar
Técnica: 375 px e 1366 px, claro e escuro, console sem erros, `node --test testes/*.test.js`. Casos: lista vazia, JSON quebrado, 11 reservas, mesma reserva duas vezes, `localStorage` indisponível, aula que já passou. Anti-IA e texto: lista do `DESIGN.md`. Beleza: print do celular com 3 bilhetes. Não dá para testar aqui: Supabase real, Google Agenda, iPhone, Outlook.
