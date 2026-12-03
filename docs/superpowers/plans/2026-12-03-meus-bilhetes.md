# Meus bilhetes — plano de implementação

> **Para quem executa:** use superpowers:executing-plans (a pessoa pediu execução aqui, sem commit). Passos com caixas `- [ ]`.

**Objetivo:** botão "Meus bilhetes" no cabeçalho que abre `meus-bilhetes.html`, com os bilhetes das aulas experimentais marcadas neste aparelho; sem reserva, o estado vazio de hoje.

**Arquitetura:** a lista fica no `localStorage` (`marte.reservas`). Regras puras novas em `js/reserva-calculo.js`. O desenho do bilhete sai de `js/reserva.js` para `js/bilhete.js` e as duas páginas o usam. `js/agendamento.js` passa a gravar também na lista.

**Tecnologia:** HTML, CSS e JS puros, sem build. Testes `node --test` (Node em `C:/Program Files/nodejs`).

**Spec:** `docs/superpowers/specs/2026-12-03-meus-bilhetes-design.md` (continua `docs/superpowers/specs/2026-12-02-reserva-confirmada-design.md`).

## Restrições globais
- Sem framework, sem npm, sem banco novo. Tudo em português. Cores e medidas só por variáveis de `css/tokens.css`.
- **Não commitar** (pedido do usuário). Rodar `node --test testes/*.test.js` e mostrar o resultado.
- Os arquivos já alterados sem commit (`css/site/hero.css`, `css/site/resumos.css`, `css/tokens.css`, `index.html`, `js/home/agora.js`) não são tocados.
- Nada de nome, telefone, e-mail ou código na URL.
- Um só botão vermelho visível por vez no celular. Astronauta (pose `embarque`) só no primeiro bilhete da lista; nunca no estado vazio.
- Textos: botão e título "Meus bilhetes"; apoio "Aulas experimentais marcadas neste aparelho."; seção das passadas "Já passaram"; vazio: o texto atual de `estadoSemReserva()`.
- Lista: máximo 10 reservas, a mais nova primeiro, sem repetir `id`. Aulas passadas ficam até 30 dias depois do fim; depois somem na leitura. Aula passada não mostra "Adicionar à agenda".
- `meus-bilhetes.html`: `noindex`, fora do `sitemap.xml`, `data-sem-barra`, sem WhatsApp flutuante nem botão vermelho do topo (mesma regra de `reserva-confirmada.html`).
- Botões do cabeçalho: `js/conta.js` reescreve o `innerHTML` de `.topo__acoes` (linhas 63 e 104). O link novo vai no `<ul class="menu">` de `js/layout/cabecalho.js`, fora dessa área.

## Foco da revisão
1. Lista quebrada no `localStorage` (texto que não é JSON, não é lista): vira lista vazia, sem erro no console.
2. Item ruim no meio de uma lista boa (data inválida, sem `id`): só ele é descartado.
3. 11ª reserva: a mais antiga sai; a mesma reserva gravada duas vezes aparece uma vez.
4. `localStorage` indisponível ou cheio ao gravar: o redirecionamento para `reserva-confirmada.html` acontece mesmo assim.
5. Aula que termina agora, aula de 29 e de 31 dias atrás, aula que passa da meia-noite: entram em "próximas", "passadas" ou somem de acordo com o fim real.
6. Nome com `<`, `&` ou aspas aparece como texto na lista.

## Arquivos
- Criar: `js/bilhete.js`, `js/meus-bilhetes.js`, `meus-bilhetes.html`, `testes/bilhete-html.test.js`.
- Editar: `js/reserva-calculo.js`, `testes/reserva-calculo.test.js`, `js/reserva.js`, `reserva-confirmada.html`, `js/agendamento.js`, `js/rotas.js`, `testes/rotas.test.js`, `js/layout/cabecalho.js`, `css/site/cabecalho.css`, `css/site/reserva.css`, `testes/reserva-html.test.js`, `CLAUDE.md`, `DESIGN.md` (só se a regra do astronauta mudar).

---

### Tarefa 1: Regras puras da lista

**Arquivos:** editar `js/reserva-calculo.js`, `testes/reserva-calculo.test.js`

**Interfaces:**
- Consome: `lerReserva`, `inicioDaAula` já existentes.
- Produz (também em `module.exports`):
  - `CHAVE_LISTA = 'marte.reservas'`, `MAX_RESERVAS = 10`, `DIAS_DE_HISTORICO = 30`
  - `fimDaAula(r: Reserva): Date` (início + `duration` minutos)
  - `lerListaDeReservas(texto: string|null): Reserva[]` (cada item validado com `lerReserva`; item ruim é descartado; lista ou JSON quebrado devolve `[]`)
  - `adicionarReserva(armazem: {getItem, setItem}, reserva: Reserva): boolean` (lê a lista, põe a reserva na frente, tira repetido por `id`, corta em `MAX_RESERVAS`, grava; devolve `false` se `getItem` ou `setItem` lançar erro)
  - `separarReservas(lista: Reserva[], agoraMs: number): { proximas: Reserva[], passadas: Reserva[] }` (próximas da mais perto para a mais longe; passadas da mais recente para a mais antiga; some quem acabou há mais de `DIAS_DE_HISTORICO` dias)

- [ ] **Passo 1: testes que falham** em `testes/reserva-calculo.test.js` (reaproveite `reserva`, `ID` e `HORA` do arquivo; crie `outra(id, date, time)` que devolve uma cópia de `reserva` com esses campos):
  - `lerListaDeReservas(null)`, `('{')`, `('{"a":1}')` devolvem `[]`; uma lista com um item bom e um com `date: '2026-13-40'` devolve só o bom, com `time` normalizado para `HH:MM`.
  - `adicionarReserva` com armazém falso: lista vazia → grava 1; gravar `reserva` duas vezes → 1 item; gravar 11 ids diferentes → 10 itens, o primeiro gravado saiu e o último está na frente; armazém cujo `setItem` lança → `false`; armazém cujo `getItem` lança → `false`; armazém com texto quebrado em `getItem` → grava lista só com a nova e devolve `true`.
  - `fimDaAula({ ...reserva, time: '23:30:00', duration: 60 }).toISOString()` é `'2026-12-16T03:30:00.000Z'` (para `date: '2026-12-15'`).
  - `separarReservas` com `agoraMs` = `inicioDaAula(reserva)` + 10 min (aula de 45 min ainda rolando) devolve a reserva em `proximas`; com `agoraMs` = fim + 1 min devolve em `passadas`; com `agoraMs` = fim + 29 dias continua em `passadas`; com `agoraMs` = fim + 31 dias não aparece em nenhuma; com três reservas em datas diferentes, ordem de `proximas` é crescente e de `passadas` é decrescente.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/reserva-calculo.test.js` → esperado: FAIL (funções não existem).
- [ ] **Passo 3: implementar** as funções acima em `js/reserva-calculo.js` e acrescentá-las ao `module.exports`. Abordagem: `lerListaDeReservas` faz `JSON.parse` dentro de `try`, exige `Array.isArray` e passa cada item por `lerReserva(JSON.stringify(item))`.
- [ ] **Passo 4: rodar e ver passar:** mesmo comando → todos PASS.

---

### Tarefa 2: Bilhete compartilhado (`js/bilhete.js`) sem mudar a tela atual

**Arquivos:** criar `js/bilhete.js`; editar `js/reserva.js`, `reserva-confirmada.html`, `testes/reserva-html.test.js`; criar `testes/bilhete-html.test.js`

**Interfaces:**
- Consome: `codigoDoBilhete`, `gerarIcs`, `linkWhatsapp`, `nomeDoArquivoIcs` (`reserva-calculo.js`); `astronautaHtml`, `esc`, `formatarData`, `CONTATO`, `PAGINAS`.
- Produz (globais em `js/bilhete.js`, mais `module.exports` não é necessário):
  - `estadoSemReserva(): string` (movido de `reserva.js`, texto igual)
  - `bilheteHtml(r: Reserva, opcoes?: { titulo?: 'h1'|'h2', astronauta?: boolean, agendaVermelha?: boolean, passada?: boolean }): string` — padrão `{ titulo: 'h1', astronauta: true, agendaVermelha: true, passada: false }`. Devolve o `<article class="bilhete">`, a linha de aviso e as ações. O botão da agenda vira `<button class="btn ..." type="button" data-agenda="{id}">` (sem `id` fixo); com `agendaVermelha: false` usa `btn btn--ghost`; com `passada: true` não existe botão de agenda e o aviso "Chegue 10 minutos antes." é trocado por "Esta aula já passou." O `<h1>`/`<h2>` leva `tabindex="-1"`; só o `h1` leva `id="titulo-reserva"`.
  - `baixarAgenda(reserva: Reserva): void` (movido de `reserva.js`)
  - `ligarAgenda(raiz: HTMLElement, reservas: Reserva[]): void` — um único `click` na `raiz` que, ao achar `[data-agenda]`, baixa a agenda da reserva de mesmo `id`.
- `js/reserva.js` continua dono de `MAPA_ESQUEMATICO`, `levarHtml`, `chegarHtml`, `montarReserva`, `lerReservaGuardada`.

- [ ] **Passo 1: testes que falham.** Em `testes/bilhete-html.test.js`: ler `js/bilhete.js` com `vm` (contexto com `document: { addEventListener() {} }`, `esc`/`formatarData`/`astronautaHtml` carregados de `js/utils.js` e `js/astronautas.js`, `CONTATO` e `PAGINAS` de `js/dados-site.js` e `js/rotas.js`, mais `js/reserva-calculo.js`) e conferir: `bilheteHtml(reserva)` contém `MRT-A3F92B`, `data-agenda="a3f92b10-0000-4000-8000-000000000000"`, `<h1`, `bilhete__astro`; com `{ titulo: 'h2', astronauta: false }` contém `<h2`, não contém `<h1` nem `bilhete__astro`; com `{ passada: true }` não contém `data-agenda` e contém `Esta aula já passou.`; com `agendaVermelha: false` o botão da agenda tem `btn--ghost`; `bilheteHtml({ ...reserva, nome: '<b>x</b>' })` não contém `<b>x</b>` cru. Em `testes/reserva-html.test.js`, estender o teste de ordem de scripts de `reserva-confirmada.html` com `js/bilhete.js` entre `js/reserva-calculo.js` e `js/reserva.js`.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/bilhete-html.test.js testes/reserva-html.test.js`.
- [ ] **Passo 3: criar `js/bilhete.js`** movendo `estadoSemReserva`, `bilheteHtml`, `baixarAgenda` de `js/reserva.js` e adaptando-os à interface acima. Em `js/reserva.js`: apagar o que foi movido, usar `bilheteHtml(reserva)` e trocar o `getElementById('baixar-agenda')` por `ligarAgenda(raiz, [reserva])`. Em `reserva-confirmada.html`: `<script src="js/bilhete.js"></script>` entre `reserva-calculo.js` e `reserva.js`.
- [ ] **Passo 4: rodar e ver passar:** `node --test testes/*.test.js` → todos PASS. Conferir no navegador (`preview_start` "site") que `reserva-confirmada.html`, com uma reserva simulada no `sessionStorage`, continua igual à de antes (bilhete, astronauta, "Adicionar à agenda" baixa o `.ics`) e sem erro no console.

---

### Tarefa 3: Gravar a lista ao reservar e rota da página

**Arquivos:** editar `js/agendamento.js`, `js/rotas.js`, `testes/rotas.test.js`

**Interfaces:**
- Consome: `adicionarReserva(armazem, reserva)` (Tarefa 1).
- Produz: `PAGINAS.bilhetes = 'meus-bilhetes.html'`; `ehHome('/meus-bilhetes.html') === false` e `ehHome('/meus-bilhetes') === false`.

- [ ] **Passo 1: teste que falha** em `testes/rotas.test.js`: `PAGINAS.bilhetes === 'meus-bilhetes.html'`; `ehHome` falso para as duas formas.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/rotas.test.js`.
- [ ] **Passo 3: implementar.** Em `js/rotas.js`: `bilhetes` em `PAGINAS` e `meus-bilhetes` no regex `PAGINAS_INTERNAS`. Em `js/agendamento.js`, logo depois de montar o objeto `reserva` e antes do `guardarReserva`: `try { adicionarReserva(localStorage, reserva); } catch (e) { /* lista é um extra: sem localStorage, o bilhete novo ainda abre */ }`. O restante do fluxo (sessionStorage e redirecionamento) não muda.
- [ ] **Passo 4: rodar e ver passar:** `node --test testes/*.test.js` e `node --check js/agendamento.js`.

---

### Tarefa 4: Página `meus-bilhetes.html`

**Arquivos:** criar `meus-bilhetes.html`, `js/meus-bilhetes.js`; editar `css/site/reserva.css`, `testes/bilhete-html.test.js`

**Interfaces:**
- Consome: `lerListaDeReservas`, `separarReservas`, `CHAVE_LISTA` (Tarefa 1); `bilheteHtml`, `estadoSemReserva`, `ligarAgenda` (Tarefa 2).
- Produz: `montarMeusBilhetes(reservas: Reserva[], agoraMs: number): void` em `js/meus-bilhetes.js`, chamada ao carregar com a lista lida do `localStorage` (em `try`; falha vira `[]`).

- [ ] **Passo 1: testes que falham** em `testes/bilhete-html.test.js` (HTML como texto): `meus-bilhetes.html` contém `<meta name="robots" content="noindex">`, `data-pagina="reserva"` (reaproveita o CSS que esconde WhatsApp e botão do topo — o seletor em `css/site/reserva.css` já usa `body[data-pagina="reserva"]`), `data-sem-barra`, `js/tema.js` antes de `</head>`, não contém `supabase`, e carrega nesta ordem `js/utils.js`, `js/dados-site.js`, `js/astronautas.js`, `js/reserva-calculo.js`, `js/bilhete.js`, `js/meus-bilhetes.js`; `sitemap.xml` não contém `meus-bilhetes`.
- [ ] **Passo 2: rodar e ver falhar:** `node --test testes/bilhete-html.test.js`.
- [ ] **Passo 3: criar `meus-bilhetes.html`** como cópia de `reserva-confirmada.html` (mesmo `<head>`, topo, rodapé e scripts de layout), título `Meus bilhetes | Academia Marte`, `<script src="js/bilhete.js">` e `<script src="js/meus-bilhetes.js">` no lugar de `reserva.js`.
- [ ] **Passo 4: implementar `js/meus-bilhetes.js`.** Sem reservas (nem próximas nem passadas): `raiz.innerHTML = estadoSemReserva()` e foco no `h1` do estado vazio. Com reservas: `<section>` com cabeçalho (rótulo mono `AULAS EXPERIMENTAIS`, `h1` "Meus bilhetes", linha "Aulas experimentais marcadas neste aparelho."); depois um `bilheteHtml(r, { titulo: 'h2', astronauta: i === 0, agendaVermelha: i === 0 })` por próxima aula (`i` é o índice na lista de próximas); depois, se houver, `<h2>` "Já passaram" e `bilheteHtml(r, { titulo: 'h2', astronauta: false, passada: true })` para cada passada. Se só houver passadas, nenhum bilhete leva astronauta nem botão vermelho. Chamar `ligarAgenda(raiz, proximas)`. Foco no `h1` da página. Em `css/site/reserva.css`: lista de bilhetes em coluna com respiro (`gap: var(--esp-7)`), largura máxima de uns 52rem centralizada à esquerda do container, seção "Já passaram" com o texto do bilhete em `opacity` reduzida e canhoto em `--cor-cartao-alto` (cinza, não vermelho, porque não é mais "agora"); no desktop a lista não usa a grade de duas colunas de `reserva__grade`.
- [ ] **Passo 5: rodar e ver passar:** `node --test testes/*.test.js`.
- [ ] **Passo 6: conferir no navegador** (`preview_start` "site"), com `localStorage` simulado (`marte.reservas` com 3 reservas: uma daqui a 3 dias, uma daqui a 10 dias, uma de 5 dias atrás; e depois lista vazia e JSON quebrado): ordem, astronauta só no primeiro, um só botão vermelho, "Já passaram" sem agenda, estado vazio sem astronauta, console sem erros.

---

### Tarefa 5: Botão "Meus bilhetes" no cabeçalho

**Arquivos:** editar `js/layout/cabecalho.js`, `css/site/cabecalho.css`

**Interfaces:**
- Consome: `PAGINAS.bilhetes` (Tarefa 3).
- Produz: `<li class="menu__bilhetes"><a href="meus-bilhetes.html">Meus bilhetes</a></li>` como último item do `<ul class="menu" id="menu">`.

- [ ] **Passo 1:** acrescentar o `<li>` ao menu em `js/layout/cabecalho.js`, depois de "Contato".
- [ ] **Passo 2:** em `css/site/cabecalho.css`, estilizar `.menu__bilhetes a` como botão contornado (borda de 1px `--cor-borda`, mesmo raio dos botões, nunca vermelho; mesmo contraste AA nos dois temas). No menu horizontal do desktop ele fica no fim da lista; no menu do celular entra como item da lista.
- [ ] **Passo 3: conferir no navegador** em 375 px e 1366 px, tema escuro e claro, logado e deslogado (o item não pode sumir quando `conta.js` troca `.topo__acoes`), console sem erros, navegação por teclado. A página ativa (`meus-bilhetes.html`) mostra o item sem outra cor de destaque.

---

### Tarefa 6: Documentação e verificação final

**Arquivos:** editar `CLAUDE.md` (tabela de páginas: linha de `meus-bilhetes.html`; "Já pronto": lista de bilhetes no aparelho; testes), `DESIGN.md` (nada de pose nova; só se algo mudar na regra do astronauta: ele aparece no primeiro bilhete da lista).

- [ ] **Passo 1:** editar os documentos.
- [ ] **Passo 2: rodar tudo:** `node --test testes/*.test.js` → todos PASS.
- [ ] **Passo 3: fluxo completo** (sem Supabase real): com `sessionStorage` e `localStorage` simulados, abrir `reserva-confirmada.html` e depois o botão "Meus bilhetes"; tirar print do celular com 3 bilhetes e avaliar; resetar o viewport (`resize_window` preset desktop) e limpar os dois armazéns.
- [ ] **Passo 4:** resposta final em três tópicos, lista de decisões tomadas por mim com o custo de cada uma, e o que não foi testado (Supabase real, Google Agenda, iPhone, Outlook).

---

## Revisão do plano contra o spec
- Botão sempre visível e no cabeçalho (T5); página com lista e vazio (T4); `localStorage` com 10 itens, sem repetir, 30 dias (T1); pós-reserva continua com `sessionStorage` e grava na lista (T3); `js/bilhete.js` compartilhado (T2); astronauta só no primeiro e um só botão vermelho (T2, T4); `noindex` e fora do sitemap (T4); rota (T3); docs (T6).
- Nomes usados entre tarefas: `adicionarReserva`, `lerListaDeReservas`, `separarReservas`, `fimDaAula`, `CHAVE_LISTA`, `bilheteHtml`, `estadoSemReserva`, `baixarAgenda`, `ligarAgenda`, `PAGINAS.bilhetes` — iguais em todas.
- Desvio do spec: o botão fica no menu do cabeçalho (não em `.topo__acoes`), porque `conta.js` reescreve essa área. Registrar como decisão no resultado final.
