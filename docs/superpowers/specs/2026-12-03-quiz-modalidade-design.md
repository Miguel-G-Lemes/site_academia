# Quiz "Qual modalidade combina com você?" — design

Status: aprovado pelo usuário; perguntas revisadas em 3/dez/2026 (versão 2).

## Intenção
Quem está em dúvida entre as 6 modalidades chega à aula experimental em **menos de 30 segundos**: 3 perguntas, um resultado, um botão. Referências: Planet Fitness (pergunta leve, sem julgamento), Barry's (vai direto para a aula).

## Metas / não-metas / anti-metas
- Meta: 3 toques, resultado com motivo, foto, próximo horário livre e segunda opção; só teclado funciona.
- Não-meta: coletar dado pessoal, guardar resposta em banco, recomendação médica, cobrir idade ou nível.
- Anti-meta (falha mesmo funcionando): barra de progresso colorida, emoji nas opções, "Descubra seu treino ideal ✨", cartões com ícone, pergunta que soa formulário.

## Restrições
JS puro sem build; cores e medidas por `css/tokens.css`; textos em português; `DESIGN.md` (raiz) vale inteiro, nos dois temas; página nova entra em `PAGINAS` e na regex `ehHome` (`js/rotas.js`) e carrega `js/tema.js`; `noindex` não — pode indexar; `id` da hidroginástica no banco é `hidro`.

## Perguntas (versão 2, 3 telas: objetivo, saúde, formato)
Cada tela: numeração mono `01 / 03`, pergunta em Bebas enorme, opções como linhas grandes. Atalho: teclas 1–4. Horário não é pergunta: o resultado já mostra a próxima aula livre.

**01 — Qual é o seu objetivo agora?**
1. Ganhar força e massa muscular
2. Emagrecer e ganhar condicionamento
3. Melhorar postura e controle do corpo
4. Treinar com menos impacto ou aprender a nadar

**02 — Tem alguma dor, lesão ou condição de saúde?**
1. Não
2. Joelho, quadril ou ombro (aviso: conte da dor ao professor)
3. Coluna ou postura (aviso: conte da dor ao professor)
4. Coração, pressão ou respiração (aviso: peça liberação médica antes da primeira aula)

**03 — Como você prefere treinar?**
1. Turma animada, com música
2. Turma pequena, com atenção de perto
3. Sozinho, no meu ritmo

## Pontuação
Soma por modalidade. Maior total vence; segundo maior vira "também combina". A tabela exata está em `js/quiz-calculo.js` (`PONTOS`).

| Resposta | musc | aer | nat | dan | pil | hid |
|---|---|---|---|---|---|---|
| 1 Ganhar força | 3 | 1 | – | – | – | – |
| 1 Emagrecer | – | 3 | – | 3 | – | – |
| 1 Postura | – | – | – | – | 3 | 1 |
| 1 Menos impacto / nadar | – | – | 2 | – | – | 3 |
| 2 Joelho, quadril, ombro | – | – | 1 | – | 2 | 3 |
| 2 Coluna | – | – | – | – | 3 | – |
| 2 Coração | – | – | 2 | – | – | 3 |
| 3 Animada | – | 1 | – | 3 | – | – |
| 3 Pequena | – | – | 2 | – | 2 | – |
| 3 Sozinho | 3 | 2 | 1 | – | – | – |

Simulado nas 48 combinações: musculação vence sozinha em 5, pilates 13, hidroginástica 7, dança 4, aeróbico 4, natação 3. Nenhuma combinação deixa o segundo lugar com zero ponto. Empates: 12 combinações.

**Empate:** vence a modalidade com **aula livre mais cedo**; sem horário para nenhuma, vale a ordem fixa: musculação, aeróbico, dança, pilates, natação, hidroginástica.

**04 — Qual é o seu nível hoje?**
1. Estou começando ou sedentário
2. Estou voltando depois de um tempo parado
3. Já treino com frequência

A sugestão aparece quando as 4 perguntas estão respondidas (mensagem: "Responda as 4 perguntas e a sugestão aparece aqui."). A quarta soma pontos leves (começando: hidro, pilates, dança; voltando: hidro, pilates, aeróbico; frequente: musculação 2, aeróbico, natação 2) e entra na frase do motivo. Simulado nas 144 combinações: pilates vence sozinho em 37, musculação 18, hidro 17, natação 17, dança 14, aeróbico 13; 28 empates; segundo lugar nunca zerado. Efeito: o painel vermelho se revela da esquerda na primeira sugestão e, depois, só o texto sobe de leve (desligado com `prefers-reduced-motion`).

## Resultado
- Nome da modalidade em Bebas gigante (momento vermelho da página: faixa vermelha cheia com o nome em branco; botão da ação em branco sobre ela — **minha decisão, conferir no mockup**).
- **Motivo em uma frase**, montada com as respostas: "Pilates, porque você quer chão firme, professor de perto e cuidar das costas." Trechos por resposta (ex.: água → "quer ficar na água"; faz tempo → "está voltando depois de um tempo parado"). Se escolheu dor, uma linha a mais: "Conte da dor ao professor na chegada." Nada de promessa de saúde.
- Foto da modalidade (`assets/`) com legenda mono estilo `FIG. 01 — Pilates`; fotos de natação e pilates são provisórias.
- Próximo horário livre: `available_slots(modalidade, data, 'adulto')` de hoje até +7 dias, em sequência, para na primeira vaga. Mostra `Hoje · 18:30 · 60 min`. Sem vaga em 7 dias: "Sem horário esta semana", botão continua. Falha de rede: some a linha e o botão segue.
- Botão **"Agendar essa aula"** → `aula-experimental.html?modalidade=<id>` (já marca a modalidade; natação e hidro pedem faixa etária lá).
- "Também combina com você": uma linha de texto com link para a segunda modalidade, sem cartão. Segundo link: "Refazer".

## Guardar a resposta para a equipe?
**Recomendação: não guardar agora.**
- Prós de guardar: dá dado de captação ("quem se perde nas perguntas"), ajuda a revisar pesos.
- Contras: exige tabela e RPC nova (contra "sem banco no início"), risco de tratar como dado pessoal se ligar à reserva, ninguém na equipe usa isso hoje.
- Caminho futuro barato: contador anônimo por modalidade recomendada, sem ligar a pessoa. Só se a academia pedir.

## Teclado e leitor de tela
Opções são `<button>` dentro de lista; Enter/Espaço escolhe e avança; teclas 1–4 também. Ao avançar, o foco vai para o título da próxima pergunta (`tabindex="-1"`), e uma região `aria-live="polite"` anuncia "Pergunta 2 de 3". "Voltar" é link-botão em cada pergunta (Backspace não é usado). `prefers-reduced-motion` respeitado; nenhuma animação além da troca de tela.

## Arquivos
- `quiz.html`, `css/site/quiz.css`, `js/quiz.js` (tela e horários), `js/quiz-calculo.js` (puro: pontuação, empate, frase do motivo; testado), `testes/quiz.test.js`.
- `js/rotas.js`: `PAGINAS.quiz`, regex `ehHome`, sitemap.
- Entrada: link "Em dúvida? Responda 3 perguntas" na seção de modalidades da home e em `modalidades.html`.
- Mockup estático antes do código: `docs/mockups/quiz.html` (3 perguntas + resultado, tema escuro e claro).

## Abordagens consideradas
- **A) Página própria — escolhida.** Link direto, teclado simples, cabe nas rotas atuais.
- B) Tela cheia sobre a página: parece rápida, mas prende foco e não tem endereço.
- C) Passo 0 em `aula-experimental.html`: pesa uma página que já tem 4 passos.

## Fica para quem constrói
Fotos finais; legendas `FIG.`; exato texto dos trechos do motivo (seguir o teste "serve para qualquer academia?"); onde pôr o link na home.

## Revisão antes de entregar
Técnica: testar as 36 combinações (teste automático) e 375/1366 px nos dois temas. Anti-IA: perguntas soam como gente? motivo usa as respostas dadas? Beleza: cada tela poderia ser página de revista? Um só momento vermelho?
