# Prompts — Academia Marte

Todo prompt criado a partir de 2026-12-03 entra aqui, do mais novo para o mais antigo.
Formato: passa por `prompt-optimizer:optimize`; primeira linha com modelo e esforço; corpo em 7 blocos (persona, tarefa, etapas, contexto, restrições, objetivo, saída).

---

## 2026-12-03 — Botão "Meus bilhetes" e lista de aulas experimentais agendadas

```text
Modelo: Claude Sonnet 5.5 · Esforço: médio

1. Persona
Você é designer de experiência pós-reserva e desenvolvedor front-end do projeto Academia Marte. Você precisa decidir onde guardar as reservas e entregar a tela pronta, testada e fiel ao DESIGN.md.

2. Tarefa
Criar um botão que leve a uma página com os bilhetes das aulas experimentais que a pessoa já agendou. Ao clicar, a página lista esses bilhetes. Sem nenhuma reserva, a página mostra o estado que já existe em reserva-confirmada.html: "Não achamos sua reserva neste aparelho.", com a frase de apoio, o WhatsApp e o link para agendar, sem astronauta.
Use as skills: /superpowers:brainstorming (primeiro), modo marte (caveman, frontend-design, ui-ux-pro-max, blueprint-studio:style-gym, blueprint-studio:asset-generator), pacote-marte, design:ux-copy (textos) e frontend-design:frontend-design (tela).

3. Etapas
a) Leia DESIGN.md, docs/superpowers/specs/2026-12-02-reserva-confirmada-design.md, js/reserva.js, js/reserva-calculo.js e js/agendamento.js.
b) Compare as opções de onde guardar e ler as reservas (lista neste aparelho, ou lista ligada à conta do aluno) e o que cada uma custa. Recomende uma e espere a minha aprovação do desenho.
c) Defina onde o botão fica e o texto dele (ux-copy). Defina o que a lista mostra: ordem por data, aulas que já passaram, mais de uma reserva. Registre cada decisão e o motivo.
d) Escreva o plano (superpowers:writing-plans) e execute (superpowers:executing-plans). Testes antes do código.
e) Valide em 375 px e 1366 px, nos temas escuro e claro, com console sem erros. Tire print do celular e avalie.

4. Contexto
- reserva-confirmada.html mostra hoje uma reserva só, lida do sessionStorage (chave marte.reserva). Regras puras em js/reserva-calculo.js; js/agendamento.js grava e redireciona.
- O bilhete atual: corpo escuro, canhoto vermelho com código MRT-XXXXXX, astronauta (pose embarque), .ics, WhatsApp, "o que levar" e "como chegar" (provisórios).
- O visitante anônimo não lê trial_bookings (RLS). Mudança de banco vai para supabase/schema.sql (idempotente). Nada pessoal na URL.

5. Restrições
- Não invente dados: endereço, referência, WhatsApp e "o que levar" continuam provisórios.
- Sem confete, "Parabéns", check verde animado ou cartão genérico de ícone.
- Um só botão vermelho visível por vez no celular; o astronauta aparece no máximo uma vez na lista e nunca no estado sem reserva.
- Reaproveite js/reserva-calculo.js; não duplique regras.
- Não commite os arquivos que já estão alterados sem commit (hero.css, resumos.css, tokens.css, index.html, agora.js). Não mexa fora do escopo sem avisar.

6. Objetivo
A pessoa reencontra os bilhetes das aulas que marcou, sem refazer a reserva, e chega à aula com o código e o horário à mão. A página vazia continua clara e sem astronauta.

7. Saída
- Não commitar; rodar node --test testes/*.test.js e mostrar o resultado.
- Três tópicos curtos: o que está acontecendo, o que foi feito (arquivos) e o próximo passo.
- Lista das decisões tomadas por mim, com o custo de cada uma se estiver errada.
- Dizer o que não foi testado (Supabase real, Google Agenda, iPhone, Outlook).
```
