# Páginas de modalidade — plano de implementação

> **Para agentes:** use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para executar tarefa por tarefa. Os passos usam caixas `- [ ]`.

**Meta:** criar seis páginas (uma HTML por modalidade) com grade de horários lida de `class_slots`, personalidade própria e SEO local.

**Arquitetura:** um HTML por modalidade com título, texto, ordem dos blocos e detalhe próprio escritos no HTML. Um `js/modalidade.js` lê a grade e monta os blocos dinâmicos. Um `css/site/modalidade.css` traz o esqueleto. A lógica pura (agrupar, filtrar, dia de hoje) fica em `js/modalidade-grade-calculo.js`, testada com `node --test`.

**Stack:** HTML, CSS e JS puros, sem build; Supabase por CDN (`sb` de `js/supabase-client.js`); JetBrains Mono por Google Fonts.

**Spec:** `docs/superpowers/specs/2026-11-30-paginas-modalidade-design.md` (lê junto, inclusive "Direção de arte"). Direção de arte base: `DESIGN.md` da raiz.

## Global Constraints

- Sem framework, sem build, sem npm. Scripts por `<script>` em ordem; variáveis globais.
- Textos, arquivos, CSS e funções em português. Cores e medidas só por `css/tokens.css`.
- Banco não muda nesta entrega (`supabase/schema.sql` intocado).
- Horário nunca escrito à mão no HTML; sempre de `class_slots` (leitura pública `pub_slots`, `active = true`).
- Natação e hidroginástica: 45 min criança e idoso, 60 min adulto. Padrão do seletor: adulto.
- Título até ~60 caracteres (`{Modalidade} em {bairro} — Academia Marte`); descrição até ~155 (o teste aceita 160) , com `{bairro}` valendo 20 caracteres no cálculo.
- Botão vai para `aula-experimental.html?modalidade=<id>` (ids: `musculacao`, `aerobico`, `natacao`, `danca`, `pilates`, `hidro`). Arquivos: `musculacao.html`, `aerobico.html`, `natacao.html`, `danca.html`, `pilates.html`, `hidroginastica.html`.
- Nada de professor, temperatura, raias, aparelhos ou estilos inventados: marcar `data-preencher` ("A PREENCHER").
- `DESIGN.md`: um momento vermelho por página; sem gradiente/halo; raio 0 a 4px nas estruturas; sem fade ao rolar; um botão vermelho por vez no celular; legenda mono da foto; numeração `01 / 05`.
- Páginas novas carregam `js/tema.js`, entram na regex de `ehHome` e passam nos dois temas.
- Não commitar sem o usuário pedir.

## Review Focus

1. Banco fora do ar ou `sb === null`: a grade mostra erro com WhatsApp, nunca tabela vazia nem exceção no console.
2. Faixa etária sem horário (ex.: só existem horários de 60 min e o usuário escolhe "Criança e idoso"): mensagem clara, não tabela vazia.
3. Mesmo horário com duas durações (natação 08:00 de 60 e de 45): duas linhas separadas, cada uma só na sua faixa.
4. Só domingo (weekday 0) ou domingo misturado: domingo vai por último; dia sem horário não vira coluna.
5. JavaScript desligado: a página ainda mostra título, texto e botão, e a seção da grade diz onde achar os horários (WhatsApp) em vez de ficar em branco.

## Arquivos

| Arquivo | Papel |
|---|---|
| `js/rotas.js` (modificar) | `PAGINAS_MODALIDADE`, `ehHome` com as seis páginas |
| `js/modalidade-grade-calculo.js` (criar) | lógica pura da grade, com `module.exports` |
| `js/modalidade.js` (criar) | lê `class_slots`, monta grade, seletor de faixa, capacidade, JSON-LD, "A PREENCHER" |
| `css/tokens.css` (modificar) | `--fonte-mono`, `--raio-fino`, `--luz-*` |
| `css/site/modalidade.css` (criar) | esqueleto das páginas; importado em `css/site.css` |
| `css/site/tema.css` (modificar) | ajustes do tema claro para as páginas novas |
| `js/layout.js`, `js/layout/flutuantes.js` (modificar) | barra fixa do celular com `?modalidade=` |
| `js/dados-site.js` (modificar) | `PREENCHER_VISIVEL` |
| `*.html` das seis modalidades (criar) | conteúdo e ordem de cada página |
| `testes/modalidade-grade.test.js`, `testes/modalidades-html.test.js` (criar) | testes |
| `modalidades.html`, `js/modalidades.js`, `css/site/modalidades.css`, `css/site/interna.css`, `js/home/resumos.js`, `sitemap.xml`, `DESIGN.md`, `CLAUDE.md` (modificar) | integração e limpeza |

---

### Task 1: Rotas das páginas de modalidade

**Files:**
- Modify: `js/rotas.js`
- Test: `testes/rotas.test.js`

**Interfaces:**
- Produces: `PAGINAS_MODALIDADE: { [id]: string }` (id → arquivo; `hidro` → `hidroginastica.html`); `ehHome(caminho)` retorna `false` para as seis páginas, com ou sem `.html`; ambos em `module.exports`.

- [ ] **Step 1: Testes que falham** em `testes/rotas.test.js`: `PAGINAS_MODALIDADE.natacao === 'natacao.html'`, `PAGINAS_MODALIDADE.hidro === 'hidroginastica.html'`, seis chaves; `ehHome('/natacao.html') === false`, `ehHome('/hidroginastica') === false`, `ehHome('/projeto_academia/pilates.html') === false`, `ehHome('/') === true`.
- [ ] **Step 2:** `node --test testes/rotas.test.js` e confirmar FAIL.
- [ ] **Step 3:** Implementar em `js/rotas.js`: constante `PAGINAS_MODALIDADE` e ampliar `PAGINAS_INTERNAS` com `musculacao|aerobico|natacao|danca|pilates|hidroginastica`. Cuidado para `modalidades` não casar com `natacao` etc.; manter o `$` final.
- [ ] **Step 4:** `node --test testes/*.test.js` e confirmar PASS (testes antigos continuam verdes).

### Task 2: Lógica pura da grade

**Files:**
- Create: `js/modalidade-grade-calculo.js`
- Test: `testes/modalidade-grade.test.js`

**Interfaces:**
- Produces (todas em `module.exports`, seguindo `js/admin/relatorios-calculo.js`):
  - `horaDaGrade(hhmmss: string): string` — `'07:00:00'` → `'07:00'`.
  - `filtrarPorFaixa(slots, faixa: 'adulto' | 'crianca-idoso' | null): slot[]` — `adulto` mantém `duration_min === 60`, `crianca-idoso` mantém `45`, `null` devolve tudo.
  - `montarGrade(slots): { dias: number[], linhas: { hora: string, duracao: number, dias: number[] }[] }` — `dias` em ordem 1,2,3,4,5,6,0 só com dias que têm horário; uma linha por par (hora, duração), ordenadas por hora e depois duração; `linhas[i].dias` ordenado na mesma ordem.
  - `capacidadeMaxima(slots): number | null` — maior `capacity`, `null` se vazio ou sem valor numérico.
  - `diaDeHojeBrasilia(agora?: Date): number` — 0 a 6 em `America/Sao_Paulo`.
  - Um slot é `{ weekday: number, start_time: string, duration_min: number, capacity: number }`.

- [ ] **Step 1: Testes que falham**, um por regra: `horaDaGrade('07:00:00') === '07:00'`; filtro adulto/criança-idoso/null; `montarGrade` com segunda a sexta às 07:00 e domingo às 09:00 devolve `dias` `[1,2,3,4,5,0]`; natação 08:00 com 60 e 45 vira duas linhas (Review Focus 3); lista vazia devolve `{ dias: [], linhas: [] }`; `capacidadeMaxima([])` é `null` e `capacidadeMaxima` de capacidades 6 e 12 é 12; `diaDeHojeBrasilia(new Date('2026-12-06T01:00:00Z'))` é `6` (sábado à noite em Brasília, ainda 05/12).
- [ ] **Step 2:** `node --test testes/modalidade-grade.test.js` e confirmar FAIL.
- [ ] **Step 3:** Implementar as cinco funções em `js/modalidade-grade-calculo.js`. `diaDeHojeBrasilia` usa `Intl.DateTimeFormat` com `timeZone: 'America/Sao_Paulo'` e `weekday: 'short'`, como `relogioDaAcademia` em `js/home/agora.js`. Fechar o arquivo com `if (typeof module !== 'undefined') module.exports = {...}`.
- [ ] **Step 4:** `node --test testes/*.test.js` e confirmar PASS.

### Task 3: Tokens, esqueleto de CSS e dado de publicação

**Files:**
- Modify: `css/tokens.css`, `css/site.css`, `css/site/tema.css`, `js/dados-site.js`
- Create: `css/site/modalidade.css`

**Interfaces:**
- Produces: tokens `--fonte-mono`, `--raio-fino` (2px), `--luz-musculacao` (vermelho da marca), `--luz-aerobico`, `--luz-natacao`, `--luz-danca`, `--luz-pilates`, `--luz-hidro`; constante global `PREENCHER_VISIVEL = true` em `dados-site.js`; classes que as páginas e o `modalidade.js` usam, todas em `modalidade.css`: `.mod-abertura` (`--luz` definida por página via `style="--luz: var(--luz-natacao)"`), `.mod-abertura__nome` (Bebas gigante cortado pela borda; variantes `--esquerda`, `--direita`, `--baixo`), `.mod-abertura__legenda`, `.mod-bloco` com `.mod-bloco__numero` (`01 / 05`), `.mod-aula` (linha do tempo), `.mod-grade` (tabela de estação, `.mod-grade__hoje` no dia atual), `.mod-faixas`, `.mod-preencher` (caixa tracejada mono), `.mod-vazio`, `.mod-momento-vermelho`.

- [ ] **Step 1:** Em `css/tokens.css`, acrescentar os tokens acima. `--fonte-mono: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace`. As luzes são cores chapadas; nenhuma é usada como cor de texto.
- [ ] **Step 2:** Criar `css/site/modalidade.css` e importar em `css/site.css` depois de `interna.css`. A foto da abertura é `object-fit: cover` com `--filtro-foto`; a luz é um `::after` de cor chapada com `mix-blend-mode` (sem gradiente). O nome em Bebas usa `clamp()` e `overflow: hidden` na abertura para o corte. Nenhum `radial-gradient`, sombra difusa, `animation` de entrada ou raio acima de `--raio-fino` em estrutura. `@media (prefers-reduced-motion: reduce)` zera transições.
- [ ] **Step 3:** Grade: tabela em desktop (horas nas linhas, dias nas colunas, régua de 1px, mono). Abaixo de 860 px a tabela vira lista por dia sem rolagem horizontal (esconder `thead`, `display: block` nas células com `data-dia` no `::before`).
- [ ] **Step 4:** `css/site/tema.css`: regras do tema claro para o corpo das páginas novas (régua, texto mono, `.mod-preencher`); a abertura continua escura nos dois temas.
- [ ] **Step 5:** `js/dados-site.js`: `const PREENCHER_VISIVEL = true;` com comentário de uma linha: "false esconde os blocos 'A PREENCHER' ao publicar".
- [ ] **Step 6: Verificar:** `node --test testes/*.test.js` continua PASS; abrir `modalidades.html` no navegador (preview) e confirmar que nada mudou nas páginas existentes (nenhuma regra nova vaza: todas as classes começam com `mod-`).

### Task 4: `js/modalidade.js` e barra do celular

**Files:**
- Create: `js/modalidade.js`
- Modify: `js/layout/flutuantes.js`, `js/layout.js`

**Interfaces:**
- Consumes: `sb`, `esc`, `MODALIDADES`, `CONTATO`, `PREENCHER_VISIVEL`, `PAGINAS`, `PAGINAS_MODALIDADE`, `astronautaHtml('espiando')`, e as cinco funções da Task 2.
- Contrato do HTML que a página oferece: `<body data-modalidade="natacao" [data-faixa-etaria]>`; `<div id="grade">` onde a grade é montada; `[data-capacidade]` recebe `capacidadeMaxima`; elementos `[data-aula-duracao="45"|"60"]` alternam por `hidden` conforme a faixa (só com `data-faixa-etaria`); `[data-preencher]` ganha `hidden` se `PREENCHER_VISIVEL === false`; `<noscript>` dentro de `#grade`.
- Produces: grade renderizada em `#grade`; `<script type="application/ld+json">` no `<head>` com `Service` (provider = HealthClub com `CONTATO.endereco`) e `BreadcrumbList` (Início → Modalidades → página).

- [ ] **Step 1:** `js/modalidade.js` (IIFE como `js/modalidades.js`): lê `document.body.dataset.modalidade`; busca `sb.from('class_slots').select('weekday,start_time,duration_min,capacity').eq('modality_id', id).eq('active', true)`. Estados: carregando (texto em `aria-live`), erro/`sb === null` (texto + link WhatsApp de `CONTATO.whatsapp`), vazio (`astronautaHtml('espiando')`, "Horários em breve", WhatsApp), faixa sem horário (mensagem "Sem horário para esta faixa etária. Fale com a gente no WhatsApp.").
- [ ] **Step 2:** Seletor de faixa (radiogroup: "Criança e idoso · 45 min" / "Adulto · 60 min", padrão adulto) só com `data-faixa-etaria`; selecionado marcado por inversão de cor, não vermelho; troca refiltra a grade e alterna `[data-aula-duracao]`. Hoje destacado com `.mod-grade__hoje` (sem animação); cabeçalhos de dia com `abbr`/`aria-label` por extenso; tabela com `<caption class="sr-only">`.
- [ ] **Step 3:** `js/layout.js` e `js/layout/flutuantes.js`: `flutuantesHtml(home, comBarra, modalidade)` passa `?modalidade=` na barra quando `document.body.dataset.modalidade` existir; texto da barra: "Agendar aula de {nome}". Ajustar a chamada em `layout.js`.
- [ ] **Step 4: Verificar** depois que a Task 5 tiver uma página: aba de rede mostra uma única chamada a `class_slots`; sem erro no console; com `sb` simulado `null` no console (`window.sb = null` antes do script não é possível: testar desligando a rede) aparece o estado de erro (Review Focus 1).

### Task 5: Natação (mockup 1) e teste dos HTML

**Files:**
- Create: `natacao.html`, `testes/modalidades-html.test.js`

**Interfaces:**
- Consumes: contrato HTML da Task 4, classes da Task 3.
- Produces: `testes/modalidades-html.test.js` exporta nada; testa cada arquivo de `PAGINAS_MODALIDADE` que existir em disco.

- [ ] **Step 1: Teste que falha** em `testes/modalidades-html.test.js`, para cada página existente: `<title>` com `{bairro}` trocado por 20 caracteres tem ≤ 60; `meta name="description"` com a mesma troca tem ≤ 160; existe um `<a>` com `href="aula-experimental.html?modalidade=<id>"`; o HTML não contém padrão `\b\d{1,2}:\d{2}\b` fora da linha do tempo da aula (`data-aula-duracao`, minutos escritos como `00–10`, que não casam); contém `<h1`; contém `js/tema.js`; contém `data-modalidade="<id>"`. Rodar e ver FAIL (nenhuma página ainda → teste que exige `natacao.html` falha).
- [ ] **Step 2:** Escrever `natacao.html` copiando o `<head>` e a pilha de scripts de `modalidades.html` e acrescentando: JetBrains Mono no `<link>` do Google Fonts, `js/modalidade-grade-calculo.js` e `js/modalidade.js` depois de `js/layout.js`; `<body class="site" data-pagina="natacao" data-modalidade="natacao" data-faixa-etaria>`; canonical, `og:*` e imagem absolutos em `https://academia-marte-site-projeto.web.app/`. Título e descrição da tabela da spec.
- [ ] **Step 3:** Conteúdo de natação, na ordem da spec: abertura (`natacao.jpg`, luz `--luz-natacao`, nome cortado embaixo, legenda `FIG. 01 — Crianças em aula de natação`, manchete "Uma turma para cada idade.", botão "Agendar aula de natação") → faixa etária + grade → como é uma aula (duas versões `data-aula-duracao`, selo "modelo, a confirmar") → detalhe da água (`data-preencher` temperatura e `data-raias` para as raias; raias desenhadas por CSS/SVG só com número real) → professor (`data-preencher`) → faixa final com botão. Momento vermelho: "45 / 60" gigante. Texto de "Para quem é" da spec, com `<span data-capacidade>`.
- [ ] **Step 4:** `node --test testes/*.test.js` PASS.
- [ ] **Step 5: Verificar no navegador** (preview em `http://localhost/projeto_academia/natacao.html` ou o servidor do projeto): capturas em 1366 px e 375 px, tema escuro e claro; grade com o dia de hoje destacado; troca de faixa filtra e troca a linha do tempo; só um botão vermelho visível no celular; console sem erros. Rodar a revisão do `DESIGN.md` (técnica, anti-IA, beleza, texto).

### Task 6: Musculação (mockup 2) e comparação

**Files:**
- Create: `musculacao.html`
- Test: `testes/modalidades-html.test.js` (já cobre)

- [ ] **Step 1:** `musculacao.html` pelo mesmo esqueleto, sem `data-faixa-etaria`. Abertura com `musculacao.png`, luz vermelha, nome cortado à esquerda, legenda do `alt` real; ordem: abertura → como é uma aula (visita ao salão, não turma fechada) → detalhe: ficha de treino na Área do aluno (fato real, com link para `aluno.html`) → grade → professor (`data-preencher`) → faixa final. Momento vermelho: a própria foto com luz vermelha; a faixa final não é vermelha cheia aqui.
- [ ] **Step 2:** `node --test testes/*.test.js` PASS.
- [ ] **Step 3: Verificar:** capturas 1366 px e 375 px nos dois temas; colocar natação e musculação lado a lado e responder, por escrito, se parecem da mesma família e diferentes sem a foto (ordem, corte do nome, linha do tempo, momento vermelho). Se parecerem iguais com a foto trocada, ajustar o desenho antes de seguir.
- [ ] **Step 4:** Mostrar as quatro capturas ao usuário e esperar aprovação antes da Task 7.

### Task 7: As outras quatro páginas

**Files:**
- Create: `aerobico.html`, `danca.html`, `pilates.html`, `hidroginastica.html`

- [ ] **Step 1:** Para cada uma, usar o esqueleto da natação ou da musculação e a linha da tabela "O que muda" da spec: foto, luz, lado do corte do nome, ordem dos blocos, forma da linha do tempo, detalhe próprio (`data-preencher` onde não há dado: estilos, nº de aparelhos, temperatura da hidro), momento vermelho. Hidroginástica leva `data-faixa-etaria` e `data-modalidade="hidro"`. Títulos, descrições e textos (manchete, "Para quem é", linha do tempo) exatamente como na spec.
- [ ] **Step 2:** Pilates: professor antes do resto, mais espaço em branco, nome menor; aeróbico: barras de intervalo em vermelho como momento vermelho; dança e pilates e hidro: faixa final em vermelho cheio.
- [ ] **Step 3:** `node --test testes/*.test.js` PASS. Acrescentar ao teste de HTML um caso que exige que os seis arquivos existam e tenham `<title>` único.
- [ ] **Step 4: Verificar:** cada página em 375 px e 1366 px, escuro e claro; as seis lado a lado (contact sheet de capturas) mostram seis personalidades, não seis fotos trocadas.

### Task 8: Integração, SEO e limpeza do `DESIGN.md`

**Files:**
- Modify: `modalidades.html`, `js/modalidades.js`, `css/site/modalidades.css`, `css/site/interna.css`, `js/home/resumos.js`, `sitemap.xml`, `DESIGN.md`, `CLAUDE.md`

- [ ] **Step 1:** `js/modalidades.js`: em `detalheHtml`, remover a lista `beneficios` com `icone('i-check')` e acrescentar link "Página de {nome}" para `PAGINAS_MODALIDADE[m.id]`; manter o botão "Agendar aula". Remover `beneficios` do `CATALOGO` se nada mais usar (conferir com busca). Remover as regras `.mod-detalhe__texto ul/li` de `css/site/modalidades.css`.
- [ ] **Step 2:** `css/site/interna.css`: tirar o `radial-gradient` de `.pagina-topo` (fundo chapado com a régua inferior que já existe). Conferir `nos-conheca.html` e `404.html` no navegador.
- [ ] **Step 3:** `js/home/resumos.js`: "Ver detalhes" aponta para `PAGINAS_MODALIDADE[m.id]`. `sitemap.xml`: seis `<url>` novas no domínio web.app. Mapa de links da home e `rodape` só se já listarem modalidades (conferir; se não listam, não mexer).
- [ ] **Step 4:** `DESIGN.md`: tirar da lista "ainda tem destes padrões" o gradiente de `interna.css` (conferir se ficou outro) e acrescentar "Páginas de modalidade" aos exemplos de cartão com foto e ação, se aplicável. `CLAUDE.md`: acrescentar na tabela de páginas a linha das seis páginas (scripts `js/modalidade.js`, `js/modalidade-grade-calculo.js`) e o comentário "bairro `{bairro}` e blocos `data-preencher` pendentes" em Pendências.
- [ ] **Step 5:** `node --test testes/*.test.js` PASS; navegar `index.html` → "Ver detalhes" → página → "Agendar aula" → formulário com a modalidade já marcada (passo 1 resolvido).

### Task 9: Revisão final

- [ ] **Step 1:** Rodar a "Revisão antes de entregar" do `DESIGN.md` nas seis páginas: técnica (375 px e 1366 px, dois temas, console, contraste AA, teclado no seletor de faixa), anti-IA (lista item por item), beleza (momento vermelho, vermelho salpicado, ritmo, logo tapado), texto (teste "serve para qualquer academia?").
- [ ] **Step 2:** Confirmar os cinco itens de Review Focus, cada um com o teste ou a verificação manual registrada: erro de banco, faixa sem horário, mesma hora duas durações, domingo, JavaScript desligado.
- [ ] **Step 3:** Listar para o usuário o que ficou "A PREENCHER" (bairro, professor, temperatura da água, raias, aparelhos, estilos) e o que fazer antes de publicar (`{bairro}`, `PREENCHER_VISIVEL = false`, domínio no canonical e no sitemap).
