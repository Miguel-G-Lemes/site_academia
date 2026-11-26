# Home vitrine + 3 páginas — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A home vira uma vitrine curta com resumos; modalidades, planos e aula experimental ganham páginas próprias, sem perder conteúdo nem links antigos.

**Architecture:** Páginas HTML estáticas que reaproveitam os scripts e CSS atuais (cada seção move de `index.html` para a sua página com os mesmos ids). Um arquivo de regras puras (`js/rotas.js`) decide endereços, modalidade pedida, menor preço por mês e perguntas por página; é testado em Node. Todo link para as seções antigas passa a apontar para as páginas novas por constantes desse arquivo.

**Tech Stack:** HTML, CSS e JS puros, scripts por `<script>` com variáveis globais, Supabase JS 2.45.4 por CDN, testes com `node --test`.

**Spec:** `docs/superpowers/specs/2026-11-25-home-vitrine-design.md`

## Global Constraints
- Sem build, sem framework, sem npm. Arquivos novos em `css/site/` e `js/home/` (ou `js/` para o que é compartilhado).
- Textos, nomes de arquivo, CSS e funções em português. Cores e medidas só por variáveis de `css/tokens.css`.
- Botão "Aula experimental" a 1 clique em todas as páginas públicas (cabeçalho + `.barra-mobile`).
- Botões sempre com verbo; nunca "Saiba mais". Nenhum dado da academia inventado: preço vem de `js/planos.js`, contato de `js/dados-site.js`.
- Não commitar: o usuário pede o commit quando quiser.
- Resposta ao usuário curta (skill caveman).

## Review Focus
1. Link antigo `index.html#agendar` (e `#planos`, `#modalidades`, `#duvidas`, `#estrutura`) aberto de fora → deve cair na página nova, sem piscar a home inteira. Teste: `destinoDoHashAntigo` (Task 1) + conferência no navegador (Task 9).
2. `?modalidade=` inválida, vazia ou em maiúsculas (`?modalidade=NATACAO`, `?modalidade=xyz`) → formulário abre sem modalidade marcada e sem erro. Teste em Task 1.
3. Aluno logado clicando "Preencher com meus dados" na página nova → continua funcionando (depende de `conta.js` carregado na página). Conferência na Task 3.
4. Página nova esquecida na regex de `js/layout.js` → links do cabeçalho viram âncoras quebradas. Teste: `ehHome(caminho)` em Task 1.
5. Planos sem valor (lista vazia) ou preço trocado → resumo da home mostra o menor valor por mês certo ou some. Teste: `menorValorMensal` em Task 1.

---

### Task 1: Regras puras de rotas (`js/rotas.js`)

**Files:**
- Create: `js/rotas.js`
- Test: `testes/rotas.test.js`

**Interfaces:**
- Produces (globais e `module.exports` atrás de `typeof module`):
  - `PAGINAS = { home: 'index.html', modalidades: 'modalidades.html', planos: 'planos.html', aula: 'aula-experimental.html', sobre: 'nos-conheca.html' }`
  - `ehHome(caminho: string) -> boolean` — falso para `nos-conheca`, `assinar`, `assinante`, `404`, `modalidades`, `planos`, `aula-experimental` (com ou sem `.html`); verdadeiro para `/`, `/index.html`, `/projeto_academia/`.
  - `destinoDoHashAntigo(hash: string) -> string|null` — `#agendar`→`aula-experimental.html`, `#planos`→`planos.html`, `#modalidades`→`modalidades.html`, `#duvidas`→`aula-experimental.html#duvidas`, `#estrutura`→`nos-conheca.html#estrutura`; `#contato`, `''` e outros → `null`.
  - `modalidadeDaUrl(busca: string, validas: string[]) -> string|null` — lê `modalidade` de uma query string, minúsculas, devolve só se estiver em `validas`.
  - `menorValorMensal(planos: object) -> {plano: string, valor: number}|null` — menor `preco / meses`.
  - `perguntasDaPagina(perguntas: object[], pagina: 'aula'|'planos') -> object[]` — itens cujo `paginas` inclui a página.

- [ ] **Step 1: Write the failing tests** em `testes/rotas.test.js`:
  - `ehHome('/')`, `ehHome('/projeto_academia/index.html')` → true; `ehHome('/planos.html')`, `ehHome('/aula-experimental')`, `ehHome('/modalidades.html')` → false.
  - `destinoDoHashAntigo('#agendar') === 'aula-experimental.html'`; `'#duvidas'` → `'aula-experimental.html#duvidas'`; `'#contato'` → `null`; `''` → `null`.
  - `modalidadeDaUrl('?modalidade=natacao', ['natacao'])` → `'natacao'`; `'?modalidade=NATACAO'` → `'natacao'`; `'?modalidade=xyz'` → `null`; `''` → `null`.
  - `menorValorMensal({ mensal: {preco:129.9, meses:1}, anual: {preco:1299, meses:12} })` → `{ plano: 'anual', valor: 108.25 }`; `menorValorMensal({})` → `null`.
  - `perguntasDaPagina([{pergunta:'a', paginas:['aula']},{pergunta:'b', paginas:['aula','planos']}], 'planos')` → só `b`.
- [ ] **Step 2:** `node --test testes/rotas.test.js` → FAIL (`Cannot find module`).
- [ ] **Step 3:** Implementar `js/rotas.js` com as assinaturas acima.
- [ ] **Step 4:** `node --test testes/` → todos passam (incluindo os 25 de `relatorios.test.js`).

### Task 2: Links do layout e redirecionamento dos links antigos

**Files:**
- Modify: `js/layout.js` (usar `ehHome(location.pathname)` no lugar da regex), `js/layout/cabecalho.js`, `js/layout/rodape.js`, `js/layout/flutuantes.js`, `js/conta.js:106`, `js/aluno.js:86`
- Create: `js/home/links-antigos.js`
- Modify: `index.html` (carregar `js/rotas.js` e `js/home/links-antigos.js` no `<head>`, antes do resto), as páginas que carregam `js/layout.js` (`nos-conheca.html`, `assinar.html`, `assinante.html`, `404.html`, e as 3 novas) passam a carregar `js/rotas.js` antes de `js/layout.js`.

**Interfaces:**
- Consumes: `PAGINAS`, `ehHome`, `destinoDoHashAntigo` (Task 1).
- Produces: menu = Modalidades → `modalidades.html`, A academia → `nos-conheca.html#estrutura`, Planos → `planos.html`, Nos conheça → `nos-conheca.html`, Dúvidas → `aula-experimental.html#duvidas`, Contato → `index.html#contato` (ou `#contato` na home). Botão do cabeçalho, `.barra-mobile`, rodapé "Aula experimental", `conta.js` e `aluno.js` → `aula-experimental.html`.

- [ ] **Step 1:** `js/home/links-antigos.js`: se `destinoDoHashAntigo(location.hash)` não for nulo, `location.replace(destino)` (sem entrar no histórico).
- [ ] **Step 2:** Trocar os links nos arquivos listados usando `PAGINAS`.
- [ ] **Step 3: Verificar** no navegador (`preview_start` "site"): `index.html#agendar` abre `aula-experimental.html`; `grep -rn "#agendar\|#planos\|#modalidades\|#estrutura\|#duvidas" js/ *.html` só encontra ids de seção e `links-antigos.js`.

### Task 3: Página `aula-experimental.html`

**Files:**
- Create: `aula-experimental.html` (cabeçalho, `<main>` com a seção `#agendar` de `index.html:132-180` sem mudança, seção `#duvidas` com `#lista-faq`, rodapé)
- Modify: `js/agendamento.js` (no fim de `carregarModalidades`, se `modalidadeDaUrl(location.search, estado.modalidades.map(m => m.id))` → `escolherModalidade(id)`), `js/home/faq.js` (filtrar por `document.body.dataset.pagina` com `perguntasDaPagina`), `js/dados-site.js` (cada item de `PERGUNTAS` ganha `paginas`, conforme o spec)

**Interfaces:**
- Consumes: `modalidadeDaUrl`, `perguntasDaPagina` (Task 1); `escolherModalidade(id)` existente.
- Produces: `<body class="site" data-pagina="aula">`; scripts na ordem de `index.html:205-228`, só os necessários: supabase, config, supabase-client, utils, modal, confirmar, dados-site, rotas, layout/*, layout.js, conta.js, home/faq.js, agendamento.js.

- [ ] **Step 1:** Criar a página; `<title>Aula experimental grátis | Academia Marte</title>`, description própria, H1 = título da seção (trocar o `h2` da seção por `h1` só nesta página).
- [ ] **Step 2:** Ligar `?modalidade=` e o filtro de perguntas.
- [ ] **Step 3: Verificar:** `aula-experimental.html?modalidade=natacao` abre com Natação marcada e horários carregando; `?modalidade=xyz` abre sem marcação; logado, "Preencher com meus dados" preenche; perguntas mostradas = as marcadas com `aula`; nenhum erro no console.

### Task 4: Página `modalidades.html`

**Files:**
- Create: `modalidades.html` (seção `#modalidades` de `index.html:81-89`, H1 próprio)
- Modify: `js/modalidades.js:54` (`href="aula-experimental.html?modalidade=${m.id}"`; remover o tratamento de `data-agendar` em `js/modalidades.js:93-94`, que só servia ao formulário na mesma página)

**Interfaces:**
- Consumes: `PAGINAS` (Task 1). Cada item da lista ganha `id="${m.id}"` (hoje não tem) e `scroll-margin-top` igual à altura do cabeçalho fixo, para as âncoras `modalidades.html#natacao`.
- Produces: âncoras `#musculacao #aerobico #natacao #pilates #danca #hidro` usadas pela Task 7.

- [ ] **Step 1:** Criar a página (`data-pagina="modalidades"`, title "Modalidades: musculação, natação, pilates e mais | Academia Marte").
- [ ] **Step 2:** Trocar o botão "Agendar aula de X".
- [ ] **Step 3: Verificar:** `modalidades.html#pilates` rola até Pilates; "Agendar aula de pilates" abre `aula-experimental.html?modalidade=pilates` com Pilates marcado.

### Task 5: Página `planos.html`

**Files:**
- Create: `planos.html` (seção `#planos` de `index.html:121-130` + seção `#duvidas` com `data-pagina="planos"`)
- Modify: nada além (cartões já vêm de `js/home/cartoes-planos.js` + `js/planos.js` + `js/planos-ativos.js`)

- [ ] **Step 1:** Criar a página (title "Planos e valores | Academia Marte", H1).
- [ ] **Step 2: Verificar:** cartões iguais aos da home atual; botões "Assinar" levam a `assinar.html`; só perguntas marcadas com `planos`.

### Task 6: "Como é treinar" em `nos-conheca.html`

**Files:**
- Modify: `nos-conheca.html` (receber a seção `#estrutura` de `index.html:95-110` e um botão "Agendar aula experimental" → `aula-experimental.html` no fim dela)

- [ ] **Step 1:** Mover a seção; confirmar que `css/site/treinar.css` já está no `css/site.css` (está).
- [ ] **Step 2: Verificar:** `nos-conheca.html#estrutura` rola até a seção.

### Task 7: Home vitrine

**Files:**
- Modify: `index.html` (remover seções `#modalidades`, `#estrutura`, `#planos`, `#agendar`, `#duvidas`; manter hero, `.numeros`, `#depoimentos`, `#contato`; inserir `<section id="resumos">`; botão "Ver planos e valores" do hero → `planos.html`; botão "Agendar" do hero → `aula-experimental.html`; tirar da lista de scripts `modalidades.js`, `agendamento.js`, `home/faq.js`, `home/cartoes-planos.js`, `planos-ativos.js` se a home não os usar mais)
- Create: `js/home/resumos.js`, `css/site/resumos.css` (import em `css/site.css` depois de `hero.css`)

**Interfaces:**
- Consumes: `PAGINAS`, `menorValorMensal` (Task 1), `PLANOS`, `formatarPreco` (`js/planos.js`), `MODALIDADES` (global existente), âncoras da Task 4.
- Produces: na ordem, logo após o hero:
  1. "Escolha sua aula": texto do spec + 6 links `aula-experimental.html?modalidade=<id>` + botão "Escolher meu horário".
  2. "Seis modalidades no mesmo endereço": dado de duração de natação/hidro (texto do spec) + 6 miniaturas (`assets/<id>.*` já usados em `js/modalidades.js`) → `modalidades.html#<id>` + botão "Ver as 6 modalidades".
  3. Planos: "Anual por {formatarPreco(valor)} por mês ou mensal sem fidelidade" montado de `menorValorMensal(PLANOS)`; se `null`, o bloco não aparece. Botão "Comparar os planos".
  4. A academia: frase do spec + botão "Conhecer a academia" → `nos-conheca.html#estrutura`.
  5. Contato compacto: `#contato` atual, sem mudança de dados.

- [ ] **Step 1:** Escrever `resumos.js` e `resumos.css` (marca: Bebas Neue nos títulos, grafite/vermelho, só tokens).
- [ ] **Step 2:** Limpar `index.html`.
- [ ] **Step 3: Verificar** em 375 px: altura total ≤ 4.000 px (`document.documentElement.scrollHeight`); nenhum "Saiba mais"; 6 links de modalidade abrem com a modalidade marcada; console sem erro.

### Task 8: Rodapé compacto no celular

**Files:**
- Modify: `css/site/rodape.css` (e `js/layout/rodape.js` só se a estrutura precisar de outra marcação)

- [ ] **Step 1:** Abaixo de 760 px, colunas viram lista compacta; mesmos links.
- [ ] **Step 2: Verificar:** rodapé ≤ 700 px de altura em 375 px; todos os links do rodapé atual continuam lá.

### Task 9: SEO e documentação

**Files:**
- Modify: `index.html`, `modalidades.html`, `planos.html`, `aula-experimental.html`, `nos-conheca.html` (`<link rel="canonical">` relativo à própria página, `og:title`/`og:description` próprios)
- Create: `sitemap.xml` (5 páginas públicas), `robots.txt` (permite tudo, bloqueia `admin.html`, `assinante.html`, `aluno.html`, `redefinir-senha.html`; aponta o sitemap), `js/home/dados-estruturados.js` (injeta JSON-LD `HealthClub` com nome, endereço, telefone e horários vindos de `CONTATO` e `FUNCIONAMENTO`; só na home)
- Modify: `CLAUDE.md` (tabela de páginas, "Já pronto", pendência: domínio real no canonical/sitemap e JSON-LD com endereço de exemplo)

- [ ] **Step 1:** Adicionar as tags e arquivos. Domínio do sitemap: `https://SEU-DOMINIO` como marcador, registrado como pendência no CLAUDE.md.
- [ ] **Step 2: Verificar:** no navegador, `document.querySelectorAll('script[type="application/ld+json"]').length === 1` na home e `0` nas outras; cada página tem um `h1` e title único.

### Task 10: Verificação final
- [ ] `node --test testes/` → todos passam.
- [ ] Em 375 px e desktop: percorrer home → cada resumo → página → agendar; abrir os links antigos (`index.html#agendar`, `#planos`, `#modalidades`, `#duvidas`, `#estrutura`); conferir barra "Aula experimental" em todas as páginas públicas; console sem erro.
- [ ] Conferir que tudo o que a home tinha está em alguma página (hero, modalidades, números, como é treinar, depoimentos, planos, agendamento, perguntas, contato).
- [ ] Resetar viewport para desktop. Não commitar.
