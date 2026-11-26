# Home como vitrine + 3 páginas novas — design

Data: 25/11/2026. Escolha do usuário: caminho A.

## Por quê
Aumentar as aulas experimentais agendadas. Hoje a home tem 10.134 px no celular e o formulário começa em 5.195 px. Meta: home com cerca de 3.700 px (estimativa), sem perder nenhuma informação.

## Objetivos
- Home curta: hero + resumos que levam a páginas próprias.
- Cada página com um único objetivo.
- "Aula experimental" a 1 clique em qualquer página (cabeçalho + barra fixa do celular, já existentes).
- Cada página indexável por conta própria (title, description, canonical, H1 únicos).

## Fora do escopo
- Uma página por modalidade (caminho C) — fica para quando houver texto real de cada uma.
- Trocar conteúdo de exemplo (preços, endereço, telefone). Continua pendente no CLAUDE.md.
- Analytics. A medida de sucesso é a contagem semanal em `trial_bookings` antes e depois.

## Antiobjetivos (falha mesmo funcionando)
- Agendar ficar mais difícil que hoje (ex.: modalidade escolhida na home se perder na troca de página).
- Texto inventando dado da academia (número de alunos, depoimento, nota).
- Links antigos `index.html#agendar`, `#planos`, `#modalidades` quebrarem (há links em e-mails/WhatsApp e no próprio código).
- Botão "Saiba mais" ou texto genérico.

## Restrições
HTML, CSS e JS puros, sem build; textos em português; cores e medidas só por `css/tokens.css`; um arquivo por assunto.

## Abordagens consideradas
- **A. Vitrine + 3 páginas (escolhida):** maior redução de rolagem e uma página por objetivo. Custo: o formulário fica a uma troca de página; compensado pelo passo 1 (modalidade) na home.
- B. Só mover o formulário: menor trabalho, home ainda ~8.300 px.
- C. A + uma página por modalidade: melhor SEO local, mas exige conteúdo que não existe.

## Mapa do site
| Página | Objetivo único | Conteúdo que recebe |
|---|---|---|
| `index.html` | Levar ao agendamento | Hero + faixa "aberta agora", resumo "Escolha sua aula", resumos de Modalidades, Planos e A academia, números/depoimentos (só se reais), contato compacto |
| `modalidades.html` | Escolher modalidade e agendar | Lista atual de modalidades com foto e detalhe; âncora por modalidade (`#natacao`…); botão "Agendar aula de X" → `aula-experimental.html?modalidade=x` |
| `planos.html` | Assinar | Cartões de planos atuais + perguntas sobre plano e cancelamento |
| `aula-experimental.html` | Confirmar a aula | Formulário em 4 passos atual (com "Preencher com meus dados") + perguntas sobre a aula |
| `nos-conheca.html` | Confiar na academia | Conteúdo atual + seção "Como é treinar na Marte" (vem da home) com botão de agendar |

## Resumos da home
Gancho + dado concreto + botão com verbo. Nunca "Saiba mais".
1. **Escolha sua aula** (logo após o hero): "Escolha a modalidade, o dia e o horário. A reserva é confirmada na hora." + 6 botões de modalidade (links para `aula-experimental.html?modalidade=x`) + botão "Escolher meu horário" (sem modalidade).
2. **Modalidades:** "Seis modalidades no mesmo endereço." Dado: natação e hidroginástica têm aula de 45 min para criança e idoso e 60 min para adulto. Miniaturas das 6, cada uma → `modalidades.html#id`. Botão "Ver as 6 modalidades".
3. **Planos:** menor valor mensal calculado de `js/planos.js` (hoje "anual por R$ 108,25 por mês") + "mensal sem fidelidade". Botão "Comparar os planos". O valor vem do arquivo, nunca escrito à mão.
4. **A academia:** "O professor monta e acompanha o seu treino, e as turmas têm limite de vagas." Botão "Conhecer a academia".
5. **Contato compacto:** horário, endereço, "Abrir rota no mapa", WhatsApp (dados de `js/dados-site.js`).

## Links e compatibilidade
- Cabeçalho, barra do celular, rodapé, `conta.js` e `aluno.js`: `#agendar` → `aula-experimental.html`; `#modalidades` → `modalidades.html`; `#planos` → `planos.html`; `#estrutura` → `nos-conheca.html#estrutura`; `#duvidas` → `aula-experimental.html#duvidas` (minha decisão: a maioria das dúvidas de quem chega é sobre a aula); botão "Ver planos e valores" do hero → `planos.html`; `#contato` → `index.html#contato`.
- Links antigos: um script pequeno na home redireciona `index.html#agendar|#planos|#modalidades|#duvidas|#estrutura` para a página nova (mantendo a âncora da modalidade quando houver).
- `js/layout.js` hoje decide "estou na home" por regex de nomes de página: as 3 páginas novas entram na lista de "não é home".

## Perguntas frequentes
Divididas por assunto, com os mesmos textos de `js/dados-site.js` (cada item ganha uma marca de página):
- Aula experimental: "Preciso ser aluno…", "Quanto tempo duram as aulas de natação…", "Minha dúvida não está aqui".
- Planos: "Posso treinar mais de uma modalidade?", "Diferença entre mensal e anual", "Como acompanho meu plano…", "Minha dúvida não está aqui".
A home não mostra FAQ.

## SEO
Cada página: `<title>` e `meta description` próprios, um H1, `link rel=canonical`, Open Graph. `sitemap.xml` e `robots.txt` com as 5 páginas públicas. JSON-LD `HealthClub` (LocalBusiness) só na home e só com dados de `dados-site.js`; enquanto endereço for de exemplo, o JSON-LD é gerado mas fica marcado no CLAUDE.md como pendente de dados reais.

## Rodapé
Mais curto no celular (hoje 1.334 px): colunas viram uma lista compacta; mesmos links.

## Decidido pelo usuário
Caminho A; mapa com home, modalidades, planos, aula experimental e sobre (`nos-conheca.html`).

## Minhas decisões (podem ser corrigidas)
- "Sobre" é a `nos-conheca.html` existente, não uma página nova.
- Contato fica na home e no rodapé, sem página própria.
- Modalidade chega ao formulário por `?modalidade=`, já marcada no passo 1.
- Números e depoimentos continuam só na home.

## Para o construtor decidir
Visual dos resumos dentro da marca atual (Bebas Neue/Inter, preto/grafite/vermelho); nome dos arquivos CSS/JS novos dentro das pastas por assunto; ordem de implementação.
