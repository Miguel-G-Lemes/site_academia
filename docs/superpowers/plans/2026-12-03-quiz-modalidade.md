# Quiz "Qual modalidade combina com você?" — plano

> **Para quem executa:** usar superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans. Passos com `- [ ]`.

**Meta:** página `quiz.html` com 3 perguntas que recomenda 1 das 6 modalidades e leva à aula experimental já marcada.

**Arquitetura:** regra de pontuação pura em `js/quiz-calculo.js` (testada com `node --test`); tela e consulta de horários em `js/quiz.js`; mockup estático antes da página real.

**Stack:** HTML/CSS/JS puros, `sb.rpc('available_slots')` já existente. Sem tabela nova.

**Spec:** `docs/superpowers/specs/2026-12-03-quiz-modalidade-design.md` (perguntas, tabela de pontos, desempate e textos estão lá; copiar de lá).

## Restrições globais
- Sem build, sem npm, sem framework; cores e medidas só por `css/tokens.css`; tudo em português.
- `DESIGN.md` (raiz) vale inteiro, nos dois temas: sem barra de progresso colorida, sem emoji, sem ícone nas opções, sem cartões; numeração mono `01 / 03`; um só momento vermelho.
- Sem dado pessoal e sem gravar resposta.
- Só teclado: opções são `<button>`, teclas 1–4, foco vai ao título da pergunta seguinte, `aria-live="polite"`.
- ids de modalidade do banco: `musculacao`, `aerobico`, `natacao`, `danca`, `pilates`, `hidro`.
- **Não commitar** sem o usuário pedir (regra do projeto/usuário). Os passos de commit abaixo ficam desligados.

## Foco da revisão
- Duas teclas seguidas (`1` `1`) não podem pular duas perguntas nem pular o resultado.
- Tecla `4` na pergunta de 3 opções não faz nada.
- `sb` nulo ou `available_slots` com erro: o resultado aparece mesmo assim, sem a linha do horário, e o botão funciona.
- Horário com `spots_left <= 0` não conta como livre.
- Sem vaga em 7 dias: texto "Sem horário esta semana", botão segue.
- Voltar na pergunta 1 não existe; voltar na 2 e 3 mantém as respostas anteriores e troca só a resposta refeita.
- "Refazer" zera tudo e devolve o foco à pergunta 1.

## Arquivos
- Criar: `js/quiz-calculo.js`, `testes/quiz.test.js`, `docs/mockups/quiz.html`, `quiz.html`, `css/site/quiz.css`, `js/quiz.js`, `testes/quiz-html.test.js`
- Alterar: `js/rotas.js`, `testes/rotas.test.js`, `css/site.css` (import), `sitemap.xml`, `index.html`/`js/home/resumos.js` e `modalidades.html` (link de entrada), `CLAUDE.md` (tabela de páginas)

---

### Task 1: Regra de pontuação (pura)

**Files:** Create `js/quiz-calculo.js`; Test `testes/quiz.test.js`

**Interfaces — Produces** (padrão do projeto: `if (typeof module !== 'undefined') module.exports = {...}`):
- `PERGUNTAS`: `[{ id: 'q1'|'q2'|'q3', titulo: string, opcoes: [{ id: string, rotulo: string, motivo: string }] }]` — textos e ids de opção da spec (`agua|chao|tanto`, `musica|forte|perto|ritmo`, `nenhuma|costas|tempo`).
- `ORDEM_FIXA = ['musculacao','aerobico','danca','pilates','natacao','hidro']`
- `ranking(respostas: {q1,q2,q3}): Array<{ modalidade: string, pontos: number }>` — as 6 modalidades, ordenadas por pontos desc, empate por `ORDEM_FIXA`.
- `empatadosNoTopo(rank): string[]`
- `resolverEmpate(rank, cedo: Record<string, string|null>): { principal: string, segunda: string }` — `cedo[id]` é `'AAAA-MM-DDTHH:MM'` ou `null`; entre empatados no topo vence o menor valor não nulo; todos nulos ou iguais → ordem do `rank`; `segunda` é a próxima do `rank` depois de `principal`.
- `motivo(modalidade: string, respostas): string` — `"<Modalidade>, porque <q1.motivo>, <q2.motivo> e <q3.motivo>."` com os trechos da spec; se `q3 === 'costas'` acrescenta ` Conte da dor ao professor na chegada.`; nome via `MODALIDADES` de `js/utils.js` (nos testes, injetar por parâmetro opcional `nomes`).

- [ ] **Step 1: Testes que falham** em `testes/quiz.test.js`:
  - `todas as 36 combinações dão ranking com 6 modalidades e segundo lugar com pontos > 0`
  - `toda modalidade vence sozinha em pelo menos 2 combinações` e contagem exata esperada: natacao 2, hidro 4, aerobico 4, pilates 5, danca 5, musculacao 5
  - `há 11 combinações com empate no topo`
  - `chao + perto + costas` → topo `pilates` (8 pontos), `agua + perto + costas` → empate `natacao, pilates, hidro` com 6
  - `resolverEmpate` escolhe a de horário mais cedo; com `cedo` tudo `null` mantém a ordem fixa; `segunda` nunca igual a `principal`
  - `motivo('pilates', {q1:'chao',q2:'perto',q3:'costas'})` contém "chão firme" e termina com "Conte da dor ao professor na chegada."
- [ ] **Step 2:** `node --test testes/quiz.test.js` → FALHA (módulo não existe).
- [ ] **Step 3:** Implementar `js/quiz-calculo.js` com as interfaces acima; tabela `PONTOS` = a da spec, copiada.
- [ ] **Step 4:** `node --test testes/quiz.test.js` → tudo passa.

### Task 2: Rota e sitemap

**Files:** Modify `js/rotas.js`, `testes/rotas.test.js`, `sitemap.xml`

- [ ] **Step 1:** teste `PAGINAS.quiz === 'quiz.html'` e `ehHome('/quiz.html') === false`; rodar → falha.
- [ ] **Step 2:** adicionar `quiz: 'quiz.html'` em `PAGINAS` e `quiz` na regex `PAGINAS_INTERNAS`; incluir `<url>` no `sitemap.xml` no padrão das outras.
- [ ] **Step 3:** `node --test testes/*.test.js` → passa.

### Task 3: Mockup estático (portão visual)

**Files:** Create `docs/mockups/quiz.html`

Uma página só, abre no navegador, carrega `css/tokens.css`, fontes Bebas/Inter/JetBrains Mono e um `<style>` próprio. Mostra empilhadas: pergunta 01, 02, 03 e resultado (exemplo `pilates`, horário fictício `Hoje · 18:30 · 60 min`), com botão de alternar tema. Telas como na spec: título Bebas enorme, opções em linhas com régua de 1px, numeração mono, resultado com faixa vermelha cheia e botão branco, foto `assets/pilates.jpg` com legenda mono, "Também combina: …" e "Refazer" como texto.

- [ ] **Step 1:** montar o mockup; abrir no navegador em 375 e 1366 px, escuro e claro; sem erro no console.
- [ ] **Step 2:** passar a revisão do `DESIGN.md` (anti-padrões, um só vermelho forte). **Parar e mostrar ao usuário; só seguir para a Task 4 com aprovação do visual.**

### Task 4: Página real

**Files:** Create `quiz.html`, `css/site/quiz.css`, `js/quiz.js`, `testes/quiz-html.test.js`; Modify `css/site.css`

**Interfaces — Consumes:** Task 1 (`PERGUNTAS`, `ranking`, `empatadosNoTopo`, `resolverEmpate`, `motivo`), `sb`, `hoje()`, `somarDias(n)`, `PAGINAS`, `MODALIDADES`, `PAGINAS_MODALIDADE`.
**Produces:** `proximoHorario(id: string, dias = 7): Promise<{ data: string, inicio: string, duracao: number, vagas: number } | null>` em `js/quiz.js` (chama `available_slots` com `p_age: 'adulto'`, dia a dia a partir de `hoje()`, ignora `spots_left <= 0`, `null` em erro ou sem vaga).

- [ ] **Step 1: Teste de HTML que falha** (mesmo padrão de `testes/reserva-html.test.js`): `quiz.html` carrega `js/tema.js`, `js/quiz-calculo.js` antes de `js/quiz.js`, tem `<main id="conteudo">`, `aria-live="polite"`, `<h1>`, e **não** contém emoji nem `<progress>`.
- [ ] **Step 2:** rodar → falha.
- [ ] **Step 3:** criar `quiz.html` no esqueleto de `aula-experimental.html` (head, tema, topo, rodapé, scripts em ordem), `css/site/quiz.css` (+ `@import` em `css/site.css`) e `js/quiz.js`: renderiza a pergunta atual, avança em clique/Enter/tecla 1–4 com trava contra toque duplo, foco no título da próxima, link "Voltar" nas perguntas 2 e 3, resultado conforme a spec (foto por id: `assets/<id>.png|jpg` — musculacao.png, aerobico.png, natacao.jpg, danca.png, pilates.jpg, hidro.png), botão → `${PAGINAS.aula}?modalidade=<id>`, "Também combina" → `PAGINAS_MODALIDADE[segunda]`, "Refazer". Desempate: consultar `proximoHorario` só dos empatados no topo, em paralelo, com `cedo[id] = \`${data}T${inicio}\`` ou `null`.
- [ ] **Step 4:** `node --test testes/*.test.js` → passa.

### Task 5: Entradas e documentação

**Files:** Modify `js/home/resumos.js` (ou `index.html`) e `modalidades.html`, `CLAUDE.md`

- [ ] **Step 1:** link de texto "Em dúvida? Responda 3 perguntas" → `PAGINAS.quiz` na seção de modalidades da home e no topo de `modalidades.html` (texto, sem botão vermelho novo).
- [ ] **Step 2:** linha do `quiz.html` na tabela de páginas e em "Já pronto" do `CLAUDE.md`.

### Task 6: Revisão final

- [ ] **Step 1 (técnica):** `node --test testes/*.test.js` verde; abrir `http://localhost/` do XAMPP, fazer o quiz só com teclado (Tab, Enter, 1–4), conferir leitor de tela (anúncio de pergunta, foco no título); 375 e 1366 px; escuro e claro; console sem erro.
- [ ] **Step 2 (anti-IA):** lista de anti-padrões do `DESIGN.md`; perguntas soam como gente falando; motivo usa as respostas dadas.
- [ ] **Step 3 (beleza):** cada tela poderia ser página de revista; um só momento vermelho.
- [ ] **Step 4:** cronometrar do abrir ao botão "Agendar essa aula": meta menos de 30 s.
