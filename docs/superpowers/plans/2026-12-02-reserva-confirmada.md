# Página de confirmação da reserva — plano de implementação

> **Para quem executa:** use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans. Passos com caixas `- [ ]`.

**Objetivo:** depois do `book_trial`, abrir `reserva-confirmada.html` com o "bilhete da primeira missão", `.ics`, WhatsApp, "o que levar" e "como chegar".

**Arquitetura:** `js/agendamento.js` grava a reserva no `sessionStorage` e redireciona. A página `reserva-confirmada.html` lê esses dados e monta o bilhete. Toda regra pura (código, `.ics`, links, validação) fica em `js/reserva-calculo.js`, testada com `node --test`. Sem banco novo.

**Tecnologia:** HTML, CSS e JS puros, sem build. Testes `node:test` (Node em `C:/Program Files/nodejs`).

**Spec:** `docs/superpowers/specs/2026-12-02-reserva-confirmada-design.md`

## Restrições globais (valem para todas as tarefas)
- Sem framework, sem npm, sem servidor. Tudo em português (textos, nomes de arquivos, CSS, funções).
- Cores e medidas só por variáveis de `css/tokens.css`. Fontes: Bebas Neue (título), Inter (texto), `--fonte-mono` (rótulos, horários, código).
- Nenhum dado pessoal na URL. A mensagem do WhatsApp não leva telefone nem e-mail da pessoa.
- Um só momento vermelho (o canhoto) e um só botão vermelho ("Adicionar à agenda"). Sem confete, sem "Parabéns", sem check verde animado.
- "O que levar" é sugestão, não regra, e fica marcado `PROVISÓRIO · A ACADEMIA CONFIRMA`. Endereço, referência e WhatsApp de exemplo ficam marcados `PROVISÓRIO`.
- Id da modalidade de hidroginástica no banco é `hidro` (`PAGINAS_MODALIDADE` em `js/rotas.js`).
- Escapar com `esc()` (`js/utils.js`) todo texto vindo da reserva antes de pôr em `innerHTML`.
- `reserva-confirmada.html` leva `<meta name="robots" content="noindex">`, carrega `js/tema.js` no `<head>` e não entra em `sitemap.xml`.
- Código do bilhete: `MRT-` + 6 primeiros caracteres hexadecimais do `id`, em caixa alta.
- `.ics`: `CRLF`, fuso `America/Sao_Paulo` (UTC−03:00, sem horário de verão), linhas dobradas em 75 octetos, lembretes `TRIGGER:-P7D`, `-P1D`, `-PT1H`, só os que ainda estão no futuro.

## Foco da revisão (casos que o spec não cita e que podem quebrar)
1. Hora vinda do banco como `07:00:00` (com segundos): bilhete mostra `07:00`; `.ics` usa `T070000`.
2. Aula que termina depois da meia-noite (23:30 + 60 min): `DTEND` cai no dia seguinte.
3. Nome de modalidade ou endereço com vírgula, ponto e vírgula, acento e `\`: escapados no `.ics`; texto com mais de 75 octetos (acento conta 2) dobrado sem partir um caractere no meio.
4. `sessionStorage` com JSON quebrado, campo faltando ou data inválida: página mostra o estado "Não achamos sua reserva", sem erro no console.
5. `sessionStorage` indisponível (modo privado) na hora de gravar: `agendamento.js` não redireciona e mostra o aviso de sucesso antigo na tela.
6. Nome da pessoa com `<`, `&` ou aspas: aparece como texto, nunca como HTML.

## Arquivos
- Criar: `js/reserva-calculo.js`, `js/reserva.js`, `css/site/reserva.css`, `reserva-confirmada.html`, `testes/reserva-calculo.test.js`, `testes/reserva-html.test.js`.
- Editar: `js/dados-site.js`, `js/astronautas.js`, `js/rotas.js`, `testes/rotas.test.js`, `js/agendamento.js`, `css/site/experimental.css`, `css/site.css`, `DESIGN.md`, `CLAUDE.md`.

---

### Tarefa 1: Regras puras da reserva (`js/reserva-calculo.js`)

**Arquivos:**
- Criar: `js/reserva-calculo.js`, `testes/reserva-calculo.test.js`

**Interfaces:**
- Produz (todas exportadas com `module.exports` e globais no navegador, no padrão de `js/rotas.js`):
  - `CHAVE_RESERVA = 'marte.reserva'`
  - `codigoDoBilhete(id: string): string`
  - `lerReserva(texto: string|null): Reserva|null`, com `Reserva = { id, modality, modalityId, date, time, duration, nome }`; `time` volta como `HH:MM`
  - `guardarReserva(armazem: {setItem}, reserva: Reserva): boolean` (`false` se `setItem` lançar erro)
  - `inicioDaAula(reserva: Reserva): Date` (instante real, hora de Brasília)
  - `lembretesDoIcs(reserva: Reserva, agoraMs: number): string[]` (valores de `TRIGGER` ainda no futuro, na ordem `-P7D`, `-P1D`, `-PT1H`)
  - `escaparTextoIcs(texto: string): string`
  - `dobrarLinhaIcs(linha: string): string` (junta com `\r\n `)
  - `gerarIcs(reserva: Reserva, { local: string, agoraMs: number }): string`
  - `mensagemWhatsapp(reserva: Reserva): string`
  - `linkWhatsapp(numero: string, reserva: Reserva): string`
  - `linkMapa(endereco: string): string`
  - `nomeDoArquivoIcs = 'aula-experimental-marte.ics'`

- [ ] **Passo 1: escrever os testes que falham** em `testes/reserva-calculo.test.js`, com `const reserva = { id: 'a3f9k2b1-0000-4000-8000-000000000000', modality: 'Natação', modalityId: 'natacao', date: '2026-12-15', time: '18:30:00', duration: 45, nome: 'Ana Souza' }` (use id hexadecimal real, ex.: `'a3f92b10-...'`):
  - `codigoDoBilhete` devolve `MRT-A3F92B` para esse id.
  - `lerReserva` devolve `null` para `null`, `'{'`, objeto sem `id`, `date: '2026-13-40'`, `time: '25:00'`, `duration: 0`; para a reserva válida devolve `time === '18:30'`.
  - `guardarReserva` devolve `true` com armazém falso que grava, e `false` com armazém cujo `setItem` lança.
  - `lembretesDoIcs`: com `agoraMs` = 10 dias antes da aula devolve `['-P7D','-P1D','-PT1H']`; 3 dias antes devolve `['-P1D','-PT1H']`; 5 horas antes devolve `['-PT1H']`; 30 minutos antes devolve `[]`.
  - `gerarIcs` com `local: 'Rua Exemplo, 123, Bairro; Cidade'`: contém `\r\n` e nenhum `\n` solto; contém `DTSTART;TZID=America/Sao_Paulo:20261215T183000`, `DTEND;TZID=America/Sao_Paulo:20261215T191500`, `TZID:America/Sao_Paulo`, `UID:a3f92b10-0000-4000-8000-000000000000@academiamarte`, `LOCATION:Rua Exemplo\, 123\, Bairro\; Cidade`, `MRT-A3F92B` na descrição, e exatamente tantos `BEGIN:VALARM` quanto `lembretesDoIcs`; começa com `BEGIN:VCALENDAR` e termina com `END:VCALENDAR\r\n`.
  - Meia-noite: reserva `time: '23:30:00'`, `duration: 60` dá `DTEND...:20261216T003000`.
  - `dobrarLinhaIcs`: nenhuma linha resultante passa de 75 octetos (`Buffer.byteLength`); com `'á'.repeat(100)` desdobrar (remover `\r\n `) devolve o texto original, sem caractere partido.
  - `mensagemWhatsapp` devolve `Olá! Tenho aula experimental de Natação em 15/12 às 18:30. Código MRT-A3F92B.` e não contém `Ana`.
  - `linkWhatsapp('5511999999999', reserva)` começa com `https://wa.me/5511999999999?text=` e o texto decodificado é a mensagem acima.
  - `linkMapa('Rua A, 1')` devolve `https://www.google.com/maps/search/?api=1&query=Rua%20A%2C%201`.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/reserva-calculo.test.js` → esperado: FAIL (módulo não existe).
- [ ] **Passo 3: implementar** `js/reserva-calculo.js` com as assinaturas acima. Abordagem: `inicioDaAula` = `new Date(\`${date}T${time}:00-03:00\`)`; `DTEND` = início + duração, formatado com `getUTC*` deslocado −3 h; dobra por octetos UTF-8 (iterar por caractere, somar `Buffer`/`TextEncoder` bytes, nunca cortar no meio de um caractere); `escaparTextoIcs` troca `\`, `;`, `,` e quebra de linha; `DTSTAMP` em UTC a partir de `agoraMs`; `VTIMEZONE` com bloco `STANDARD` de `TZOFFSETFROM/TO -0300`; lembretes `ACTION:DISPLAY`, `DESCRIPTION:Aula experimental na Marte`.
- [ ] **Passo 4: rodar e ver passar:** `node --test testes/reserva-calculo.test.js` → esperado: todos PASS.
- [ ] **Passo 5: commit:** `git add js/reserva-calculo.js testes/reserva-calculo.test.js` → `git commit -m "Regras puras da reserva: código, .ics, WhatsApp e mapa"`.

---

### Tarefa 2: Dados provisórios e rota

**Arquivos:**
- Editar: `js/dados-site.js` (dentro de `CONTATO`, e novo `OQUE_LEVAR`, mais `module.exports` no fim), `js/rotas.js:3-9,22,50`, `testes/rotas.test.js`
- Criar: `testes/reserva-html.test.js` (só os testes de dados nesta tarefa)

**Interfaces:**
- Produz: `CONTATO.referencia: string` (exemplo: `'Em frente à praça (exemplo)'`); `OQUE_LEVAR: { [modalityId]: { levar: string[], dica?: string } }` com as seis chaves `musculacao`, `aerobico`, `natacao`, `danca`, `pilates`, `hidro`; `PAGINAS.reserva = 'reserva-confirmada.html'`; `ehHome('/reserva-confirmada.html') === false`.

- [ ] **Passo 1: testes que falham.** Em `testes/rotas.test.js`: `PAGINAS.reserva === 'reserva-confirmada.html'`, `ehHome('/reserva-confirmada.html') === false`, `ehHome('/reserva-confirmada') === false`. Em `testes/reserva-html.test.js`: carregar `js/dados-site.js` (exportar `{ CONTATO, OQUE_LEVAR }` com guard `typeof module`) e conferir que `OQUE_LEVAR` tem exatamente as chaves de `PAGINAS_MODALIDADE`, que cada `levar` tem 3 a 5 itens não vazios, e que `CONTATO.referencia` é texto não vazio.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/rotas.test.js testes/reserva-html.test.js`.
- [ ] **Passo 3: implementar.** Textos de `OQUE_LEVAR` (sugestão, nunca "é obrigatório"): musculação: toalha pequena, garrafa de água, tênis fechado; aeróbico: garrafa de água, tênis com amortecimento, toalha pequena; natação: touca, óculos, roupa de banho, toalha, chinelo para o vestiário; hidroginástica: roupa de banho, toalha, chinelo, touca (se tiver); dança: roupa que deixa mexer, garrafa de água, tênis ou meia conforme o estilo; pilates: roupa confortável, meia (se tiver), garrafa de água. Adicionar `reserva-confirmada` ao regex `PAGINAS_INTERNAS`.
- [ ] **Passo 4: rodar e ver passar:** mesmo comando → PASS.
- [ ] **Passo 5: commit:** `git commit -m "Dados provisórios de o que levar e rota da reserva"` (com os arquivos desta tarefa).

---

### Tarefa 3: Pose `embarque` do astronauta

**Arquivos:**
- Editar: `js/astronautas.js` (novo item em `POSES`; comentário do topo)
- Criar: `testes/astronauta-pose.test.js`

**Interfaces:**
- Produz: `astronautaHtml('embarque', opções)` com SVG próprio: uma mão levantada e a outra segurando um canhoto de bilhete (retângulo com marcas de canto). Roupa só por variáveis `--astro-*`; vermelho só em luva e painel do peito, como nas outras poses.

- [ ] **Passo 1: teste que falha.** Carregar `js/astronautas.js` com `vm` e `document = { addEventListener() {} }`; conferir `astronautaHtml('embarque')` contém `<svg`, é diferente de `astronautaHtml('acenando')` e de `astronautaHtml('espiando')`, e `astronautaHtml('pose-que-nao-existe')` continua igual a `acenando`.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/astronauta-pose.test.js`.
- [ ] **Passo 3: implementar** a pose reaproveitando `estrelas`, `tronco`, `capacete`, `braco`, `luva`. Atualizar o comentário do topo: `- embarque: página de reserva confirmada (só ali)`.
- [ ] **Passo 4: rodar e ver passar.** Depois abrir a pose num HTML temporário e conferir no navegador, em 88 px e 240 px, nos dois temas, que a pose lê como "mão levantada com bilhete".
- [ ] **Passo 5: commit:** `git commit -m "Pose embarque do astronauta para a reserva confirmada"`.

---

### Tarefa 4: Página `reserva-confirmada.html`

**Arquivos:**
- Criar: `reserva-confirmada.html`, `js/reserva.js`, `css/site/reserva.css`
- Editar: `css/site.css` (um `@import url('site/reserva.css');` depois de `site/experimental.css`)
- Testar: `testes/reserva-html.test.js`

**Interfaces:**
- Consome: `lerReserva`, `CHAVE_RESERVA`, `codigoDoBilhete`, `gerarIcs`, `nomeDoArquivoIcs`, `linkWhatsapp`, `linkMapa` (Tarefa 1); `CONTATO`, `OQUE_LEVAR` (Tarefa 2); `astronautaHtml('embarque')` (Tarefa 3); `esc`, `formatarData` (`js/utils.js`).
- Produz: `montarReserva(reserva: Reserva|null): void` em `js/reserva.js`, chamada ao carregar. Com `null`, mostra o estado vazio.

- [ ] **Passo 1: testes que falham** em `testes/reserva-html.test.js` (lendo o HTML como texto): contém `<meta name="robots" content="noindex">`; `<script src="js/tema.js">` aparece antes de `</head>`; `data-pagina="reserva"`; carrega, nesta ordem, `js/utils.js`, `js/dados-site.js`, `js/astronautas.js`, `js/reserva-calculo.js`, `js/reserva.js`; não contém `supabase`; `sitemap.xml` não contém `reserva-confirmada`.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/reserva-html.test.js`.
- [ ] **Passo 3: criar `reserva-confirmada.html`** no molde de `aula-experimental.html` (mesmos `<head>` de fontes e `css/site.css`, `<header class="topo" id="topo">`, `<footer class="rodape" id="rodape">`, mesmos scripts de layout). `<main id="conteudo">` com: `section#bilhete` (preenchida por JS), `section#levar`, `section#chegar`. `<noscript>` com a mensagem do estado vazio.
- [ ] **Passo 4: implementar `js/reserva.js`:**
  - Lê `sessionStorage.getItem(CHAVE_RESERVA)` com `lerReserva`. `null` → bloco "Não achamos sua reserva neste aparelho." + "Se você acabou de reservar, chame a recepção com o seu nome e o horário." + botão WhatsApp (mensagem genérica de `CONTATO.mensagemWhatsapp`) + link para `PAGINAS.aula`. Sem astronauta, sem os blocos `levar` e `chegar`.
  - Bilhete: rótulo mono `AULA EXPERIMENTAL · MISSÃO 01`; modalidade em Bebas grande; linha `PASSAGEIRO: {nome}`; Dia (com dia da semana por extenso), Hora, Duração em mono; marcas de canto de 1 px; linha picotada (`border-top: 2px dashed`) antes do canhoto; canhoto vermelho cheio com `GUARDE ESTE CÓDIGO` e o código em mono grande; frase `Sua vaga está reservada.`; astronauta `embarque`, ~88 px, canto superior direito do corpo, `rotulo` vazio (decorativo); linha `Chegue 10 minutos antes.`; sob o bilhete `Tire um print. O código é o que você diz na recepção.`
  - Botões: "Adicionar à agenda" (`btn`, o único vermelho; gera `Blob` `text/calendar;charset=utf-8` com `gerarIcs(reserva, { local: CONTATO.endereco, agoraMs: Date.now() })`, baixa como `nomeDoArquivoIcs`, libera a URL do `Blob` depois) e "Chamar a recepção no WhatsApp" (`btn btn--ghost`, `<a href=linkWhatsapp(...) target="_blank" rel="noopener">`).
  - "O que levar": `OQUE_LEVAR[reserva.modalityId]` em lista; etiqueta mono `PROVISÓRIO · A ACADEMIA CONFIRMA`; texto `Sugestão por modalidade. A recepção confirma.`; modalidade sem entrada → bloco omitido, sem erro.
  - "Como chegar": endereço e `CONTATO.referencia` com etiqueta `PROVISÓRIO`; mapa esquemático em SVG de linhas finas inline, legenda `ENDEREÇO PROVISÓRIO`; link "Abrir no mapa" (`linkMapa(CONTATO.endereco)`, `target="_blank" rel="noopener"`).
  - Foco: `h1` com `tabindex="-1"` recebe foco ao carregar. Todo texto da reserva passa por `esc()`.
- [ ] **Passo 5: implementar `css/site/reserva.css`.** Mobile primeiro (375 px): bilhete em coluna, canhoto embaixo, blocos `levar` e `chegar` empilhados. A partir de 900 px: bilhete horizontal (corpo à esquerda, canhoto à direita) ocupando ~60% da largura, e uma coluna ao lado com `levar` e `chegar`, em grade assimétrica. Raio 0 a 4 px (`--raio-fino`). Sem sombra difusa, sem gradiente, sem brilho. Sem animação (nada se move). Contraste AA nos dois temas; conferir `css/site/tema.css` se alguma cor precisar de ajuste no tema claro (canhoto continua vermelho, texto branco).
- [ ] **Passo 6: rodar e ver passar:** `node --test testes/reserva-html.test.js` → PASS.
- [ ] **Passo 7: commit:** `git commit -m "Página de reserva confirmada com bilhete, agenda e WhatsApp"`.

---

### Tarefa 5: Ligar o agendamento à página e tirar a modal

**Arquivos:**
- Editar: `js/agendamento.js:153-185` (bloco de sucesso e `mostrarBilhete`), `js/agendamento.js` (nome vem de `campo('nome').value`), `aula-experimental.html:96-97` (tirar `js/modal.js` e `js/confirmar.js` só se nenhum outro código da página os usa; conferir com `Grep` antes), adicionar `<script src="js/reserva-calculo.js">` antes de `js/agendamento.js`; `css/site/experimental.css:28-43` (remover as 16 linhas `.modal--bilhete` e `.bilhete__*`)

**Interfaces:**
- Consome: `guardarReserva`, `CHAVE_RESERVA` (Tarefa 1), `PAGINAS.reserva` (Tarefa 2).
- Comportamento: depois do `book_trial` com sucesso, monta `{ id, modality, modalityId, date, time, duration, nome }`. `modalityId` vem de `modalidadeEscolhida().id`, `nome` de `campo('nome').value.trim()`, os outros campos de `data`. Se `guardarReserva(sessionStorage, reserva)` devolve `true`, `location.href = PAGINAS.reserva`. Se devolve `false`, mantém o `mostrarRetorno('Aula confirmada: ...', 'ok')` atual e limpa o formulário como hoje.

- [ ] **Passo 1:** conferir com `Grep` que `bilhete` e `abrirModal` não têm outro uso além do que será removido; se `abrirModal` for usado em outro lugar da página, deixar `js/modal.js` carregado.
- [ ] **Passo 2:** editar `js/agendamento.js` conforme a interface acima; apagar `mostrarBilhete`.
- [ ] **Passo 3:** apagar as linhas `.modal--bilhete` e `.bilhete__*` de `css/site/experimental.css`; conferir com `Grep 'bilhete' css js` que só restam usos novos (`reserva.css`).
- [ ] **Passo 4: verificar:** `node --test testes/*.test.js` → todos PASS (esperado: testes antigos continuam passando).
- [ ] **Passo 5: commit:** `git commit -m "Reserva abre a página de confirmação; remove a modal do bilhete"`.

---

### Tarefa 6: Documentação e verificação visual

**Arquivos:**
- Editar: `DESIGN.md` (lista de poses, regra 8: acrescentar `- embarque: reserva confirmada (só em reserva-confirmada.html)`; "já tem destes padrões" não muda), `CLAUDE.md` (tabela de páginas: linha de `reserva-confirmada.html`, "público (após reservar)", `js/reserva.js`, `js/reserva-calculo.js`; seção "Já pronto": bilhete da reserva; testes novos)

- [ ] **Passo 1:** editar os dois documentos.
- [ ] **Passo 2: servir o site:** usar o servidor estático do projeto (`.claude/launch.json` com `preview_start`, ou `npx serve .`).
- [ ] **Passo 3: simular a reserva:** na página `reserva-confirmada.html`, via `javascript_tool`, gravar `sessionStorage.setItem('marte.reserva', JSON.stringify({ id: 'a3f92b10-0000-4000-8000-000000000000', modality: 'Natação', modalityId: 'natacao', date: <daqui a 10 dias>, time: '18:30:00', duration: 45, nome: 'Ana Souza' }))` e recarregar. Repetir com `modalityId: 'hidro'`.
- [ ] **Passo 4: conferir e tirar print** em 375 px e 1366 px, tema escuro e claro (`resize_window`): console sem erros; um só momento vermelho e um só botão vermelho; astronauta só no bilhete; sem texto cortado; foco por teclado; contraste. Avaliar o print de 375 px: "o bilhete fica bonito num print de celular?". Corrigir o que falhar e repetir.
- [ ] **Passo 5: conferir o `.ics`:** clicar em "Adicionar à agenda", ler o arquivo baixado e comparar com o exemplo do teste (CRLF, `TZID`, três `VALARM` com aula daqui a 10 dias). Testar sem reserva (`sessionStorage.clear()`): estado vazio, sem erro. Registrar no resultado final que Google Agenda, iPhone e Outlook não foram abertos de verdade, se for o caso.
- [ ] **Passo 6: rodar tudo:** `node --test testes/*.test.js` → PASS.
- [ ] **Passo 7: commit:** `git commit -m "Documenta a pose embarque e a página de reserva confirmada"`.

---

## Revisão do plano contra o spec
- Bilhete, canhoto vermelho, código, astronauta, `.ics` com 3 lembretes, WhatsApp, "o que levar", "como chegar", estado vazio, `noindex`, fora do sitemap: Tarefas 1 a 4. Modal removida e redirecionamento: Tarefa 5. Registro da pose e docs: Tarefa 6.
- Mockups 375 px e 1366 px: Tarefa 6, passo 4 (é a própria página, em print).
- Nomes usados nas tarefas 4 e 5 (`lerReserva`, `guardarReserva`, `CHAVE_RESERVA`, `gerarIcs`, `nomeDoArquivoIcs`, `linkWhatsapp`, `linkMapa`, `codigoDoBilhete`) são os definidos na Tarefa 1.
