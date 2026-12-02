# Página própria para cada modalidade — design

Data: 30/11/2026. Escolha do usuário: abordagem A (um HTML por modalidade, esqueleto comum em JS e CSS).
Este é o "caminho C" que a spec da home vitrine (25/11) deixou para depois.
**Revisado em 01/12/2026 contra o `DESIGN.md` da raiz** (ele passou a existir). As mudanças estão na seção "Direção de arte (DESIGN.md)" e nas linhas marcadas com "[DESIGN]".

## Por quê
Aparecer em buscas como "natação em [bairro]" e levar o visitante à aula experimental já com a modalidade marcada. Hoje as seis modalidades só existem como itens de uma lista em `modalidades.html`, sem URL, título ou texto próprios para o Google.

## Objetivos
- 6 páginas: `musculacao.html`, `aerobico.html`, `natacao.html`, `danca.html`, `pilates.html`, `hidroginastica.html`. O id interno de hidroginástica continua `hidro`.
- Cada uma é indexável sozinha (title, description, canonical, H1, JSON-LD) e funciona sem login.
- Grade de horários sempre lida de `class_slots`, nunca escrita no HTML.
- Botão leva a `aula-experimental.html?modalidade=<id>` (o `agendamento.js` já aceita).
- Reconhecível como "dela" sem ler o título, e ainda assim da mesma família.

## Fora do escopo
- Passar a faixa etária ao formulário (`&faixa=`): o formulário continua perguntando a idade.
- Mostrar vagas restantes na grade (`available_slots` exige uma data). Mostramos só o limite da turma (`capacity`).
- Tela de cadastro de horários e de professores no painel.
- Fotos novas (natação e pilates seguem as atuais) e qualquer dado inventado.

## Antiobjetivos (falha mesmo funcionando)
- Seis páginas iguais com a foto trocada.
- Lista de "benefícios" com ícone de check; seção com ícones em círculo; 3 benefícios genéricos.
- Horário escrito à mão no HTML.
- Texto sobre professor, temperatura da água, raias, aparelhos ou estilos de dança sem dado real.
- Frase que serviria para outra academia.
- [DESIGN] Vermelho salpicado (borda, selo, ícone, brilho); gradiente, halo ou "aurora" atrás de elementos; raio grande nos blocos; fade-in ao rolar; hover que só escala; cartão genérico "ícone + título + texto"; "não é só X, é Y"; trio de adjetivos.

## Restrições
HTML, CSS e JS puros, sem build. Textos em português. Cores e medidas por `css/tokens.css`. Banco só muda por `supabase/schema.sql` (esta entrega não muda o banco). Hospedagem estática no Firebase.

## Lacunas de dado (decididas)
- Direção de arte: `DESIGN.md` (raiz), lido por inteiro. O `CLAUDE.md` manda passar pela "Revisão antes de entregar" dele.
- **Bairro:** não existe (`dados-site.js` tem "Rua Exemplo, Bairro"). Nos HTML aparece como `{bairro}` e deve ser trocado antes de publicar. Um teste falha se `{bairro}` sobrar quando a variável de publicação for ligada.
- **Professor, temperatura da água, raias, aparelhos, estilos:** espaço marcado "A PREENCHER" (caixa tracejada, mono). Aparece enquanto `PREENCHER_VISIVEL` for `true` em `dados-site.js`; com `false` o bloco some, sem buraco no layout.

## Abordagens
- **A (escolhida):** HTML por modalidade com título, texto, JSON-LD de base e ordem dos blocos escritos no HTML; `js/modalidade.js` lê a grade; `css/site/modalidade.css` traz o esqueleto. Bom para SEO e para a ordem variar. Custo: seis arquivos repetem o miolo.
- B. Um `modalidade.html?m=` montado por JS: um arquivo só, mas o Google indexa mal e todas ficam com a mesma estrutura.
- C. Dados em JS + gerador de HTML: fácil de manter, mas cria um passo de build que o projeto não tem.

## Estrutura comum
1. **Abertura:** foto que sangra na borda da janela; nome da modalidade em Bebas gigante (o `<h1>`), cortado pela borda da foto; manchete de uma linha; botão "Agendar aula de X" já na primeira tela. [DESIGN] Legenda da foto em mono, estilo revista (`FIG. 01 — Crianças em aula de natação`, tirada do `alt` real da foto, sem hora inventada) e marcas de canto no quadro da foto. A abertura fica escura nos dois temas.
2. **Para quem é:** 2 a 3 frases, sem lista. Cada página tem pelo menos uma frase com dado da Marte: o limite por turma vem do banco (`<span data-capacidade>`, maior `capacity` dos horários; sem JS a frase vale sem o número).
3. **Como é uma aula:** linha do tempo em minutos (`00–10 aquecimento · 10–45 série principal · 45–60 alongamento`). Rotulada "modelo, a confirmar com a academia" até o dono validar.
4. **Grade de horários** (do banco).
5. **Detalhe próprio** (ver tabela).
6. **Professor:** "A PREENCHER" até haver dado real.
7. **Aula experimental:** faixa final com o botão e o texto "Todas as modalidades têm aula experimental".
A ordem de 2 a 6 muda por página. [DESIGN] Cada bloco leva numeração mono `01 / 05` e uma régua de 1px no lugar de caixa; estrutura com raio 0 a 4px; nenhum cartão (não há foto + ação por bloco).

## O que muda em cada modalidade
| | Musculação | Aeróbico | Natação | Dança | Pilates | Hidroginástica |
|---|---|---|---|---|---|---|
| Foto (`assets/`) | musculacao.png | aerobico.png | natacao.jpg | danca.png | pilates.jpg | hidro.png |
| Luz sobre a foto (`--luz`) [DESIGN] | vermelho (luz de ambiente da marca) | verde-limão frio | azul-ciano | magenta | areia quente | verde-água |
| Momento vermelho (1 por página) [DESIGN] | a própria foto com luz vermelha | barras de intervalo em vermelho | "45 / 60" gigante | faixa final em vermelho cheio | faixa final em vermelho cheio, única nota alta da página calma | faixa final em vermelho cheio |
| Nome cortado | borda esquerda | borda direita | borda de baixo | borda direita | borda esquerda, menor e mais espaço | borda de baixo |
| Ordem dos blocos | aula · detalhe · grade · professor | grade · aula · para quem é | faixa etária · grade · aula · detalhe | para quem é · detalhe · grade | professor · para quem é · aula · grade | para quem é · faixa etária · grade · aula |
| Linha do tempo | visita ao salão (sem turma fechada) | barras de intervalo | duas versões: 45 e 60 min | blocos de coreografia | sequência lenta | duas versões: 45 e 60 min |
| Detalhe próprio | ficha de treino na Área do aluno (real) | equipamentos: esteira, bicicleta, transport (real) | temperatura da água · nº de raias (A PREENCHER; raias desenhadas por `data-raias`) | estilos (A PREENCHER) | nº de aparelhos (A PREENCHER) | temperatura da água (A PREENCHER) |
| Grade | duração por horário | duração por horário | filtro: criança e idoso 45 · adulto 60 | duração por horário | duração por horário | filtro: criança e idoso 45 · adulto 60 |

Fato real de todas: "até N pessoas por turma", lido de `capacity`.

## Direção de arte (DESIGN.md)
- **Vermelho:** um momento vermelho por página (linha da tabela acima). Fora dele, vermelho só em ação principal, "agora" (hoje na grade) e item ativo. Sem borda, selo, ícone ou brilho vermelho decorativo. No celular, no máximo um botão vermelho visível: a barra fixa "Aula experimental" (`js/layout/flutuantes.js`) é o vermelho, e o botão da abertura vira contorno abaixo de 860 px. A barra passa a levar `?modalidade=<id>` (lê `data-modalidade` do `<body>`).
- **Luz da foto:** tinta chapada aplicada sobre a foto com `mix-blend-mode`, mantendo `--filtro-foto`. Sem gradiente, sem halo, sem desfoque. Cores por tokens novos `--luz-*` (só sobre foto, nunca texto). Em musculação a luz é o vermelho da marca.
- **Tipografia:** Bebas só no nome e nos títulos de bloco. Mono para horários, durações, numeração e legendas. Escolha: **JetBrains Mono** (algarismos de largura fixa; a grade alinha), carregada no mesmo `<link>` do Google Fonts das páginas novas, com token `--fonte-mono`. Substitui a pilha do sistema que eu havia proposto.
- **Raio:** 0 a 4px nas estruturas (token novo `--raio-fino`); botões e campos usam o raio já existente. Não mexer em `--raio` global.
- **Fundo:** sem `radial-gradient`. Não reaproveitar `.pagina-topo` (tem gradiente); a abertura tem CSS próprio.
- **Movimento:** nenhum fade ao rolar, nenhum contador. Só se move o "agora" (destaque do dia/horário atual) e a troca de faixa etária. `prefers-reduced-motion` respeitado.
- **Astronauta:** o estado vazio da grade ("Horários em breve") usa a pose `espiando`, como manda a lista de poses. Nenhuma pose nova, nenhum astronauta de enfeite.
- **Temas:** conferir nos dois. Abertura escura nos dois; o resto segue `css/site/tema.css`. Páginas novas carregam `js/tema.js` e entram na regex de `ehHome`.
- **Texto:** frases passam no teste "serve para qualquer academia?". Dado da Marte onde existir (limite por turma, 45/60 min, mesmo endereço das seis modalidades, ficha na Área do aluno).
- **Tocando `modalidades.html`:** o `DESIGN.md` manda corrigir o padrão da tela junto. Entra no escopo: trocar a lista de "benefícios" com check por link "Página de X" (`js/modalidades.js` e `css/site/modalidades.css`), e tirar o `radial-gradient` do `.pagina-topo` em `css/site/interna.css` (afeta também Nos conheça e 404, para melhor). Ao terminar, atualizar a lista "ainda tem destes padrões" do `DESIGN.md`.

## Grade de horários (Supabase)
- Consulta pública: `sb.from('class_slots').select('weekday,start_time,duration_min,capacity').eq('modality_id', id).eq('active', true)` (política `pub_slots`).
- Desktop: tabela de estação. Horas nas linhas, Seg–Sáb nas colunas, fonte mono (JetBrains Mono, token `--fonte-mono`), réguas de 1px, sem cartões. Hoje destacado pelo dia no fuso de Brasília (reusar a ideia de `js/home/agora.js`).
- Celular (375 px): uma linha por dia, com os horários em mono. Sem rolagem horizontal.
- Natação e hidroginástica: seletor "Criança e idoso · 45 min" / "Adulto · 60 min" (padrão adulto) filtra por `duration_min`, a mesma regra do `available_slots`. A linha do tempo da aula troca junto. Seleção marcada por inversão (texto escuro sobre claro), não por pílula vermelha.
- Estados: carregando, erro (texto + WhatsApp) e vazio (astronauta `espiando` + "Horários em breve" + WhatsApp). Nunca tabela vazia.
- Lógica pura (agrupar, filtrar por faixa, dia de hoje) em `js/modalidade-grade-calculo.js`, com `module.exports` para teste, no padrão de `relatorios-calculo.js`.

## SEO
- Título: `{Modalidade} em {bairro} — Academia Marte` (máx. ~60). Descrição até ~155.
- Canonical e `og:*` absolutos no domínio hoje publicado (`academia-marte-site-projeto.web.app`), igual ao sitemap. Trocar nos seis arquivos quando houver domínio próprio.
- JSON-LD (`Service` + `BreadcrumbList`) montado por `js/modalidade.js` com o endereço de `dados-site.js`, como na home.
- `sitemap.xml` ganha as seis URLs. `modalidades.html`, os cartões da home ("Ver detalhes" em `js/home/resumos.js`) e o rodapé passam a apontar para as páginas novas. `rotas.js`: mapa id → arquivo (`PAGINAS_MODALIDADE`) e a regex de `ehHome`.

| Página | Título | Descrição |
|---|---|---|
| natacao | Natação em {bairro} — Academia Marte | Natação em {bairro} para criança, adulto e idoso: aulas de 45 ou 60 min em turmas com limite de vagas. Agende sua aula experimental na Academia Marte. |
| musculacao | Musculação em {bairro} — Academia Marte | Musculação em {bairro} com ficha montada pelo instrutor e acompanhamento no salão. Faça uma aula experimental na Academia Marte e conheça os aparelhos. |
| aerobico | Aeróbico em {bairro} — Academia Marte | Aeróbico em {bairro}: esteiras, bicicletas e transports para treinar do leve ao intenso. Marque uma aula experimental na Academia Marte. |
| danca | Dança em {bairro} — Academia Marte | Aula de dança em {bairro}: coreografias em turma, sem exigir experiência. Faça uma aula experimental na Academia Marte. |
| pilates | Pilates em {bairro} — Academia Marte | Pilates em {bairro} com aulas guiadas de respiração, controle e alongamento, em turmas com limite de vagas. Agende uma aula experimental na Academia Marte. |
| hidro | Hidroginástica em {bairro} — Academia Marte | Hidroginástica em {bairro}: aulas na piscina, 45 min para criança e idoso e 60 min para adulto. Agende uma aula experimental na Academia Marte. |

## Textos (rascunho; só usam o que o site já afirma)
- **Musculação.** Manchete: "O salão é seu. A ficha é do instrutor." Para quem é: "Para quem entra pela primeira vez e para quem já sabe o que quer. O salão tem máquinas e pesos livres; o instrutor monta a sua ficha e acompanha a execução. Depois da aula experimental, assinando, a ficha fica na sua Área do aluno e você edita a sua." Aula (60): `00–10 mobilidade · 10–50 ficha do dia · 50–60 alongamento`.
- **Aeróbico.** Manchete: "Esteira, bicicleta, transport. Você escolhe a pressa." Para quem é: "Para treinar coração e pulmão do leve ao intenso, sozinho ou depois da musculação, no mesmo endereço." Aula (45): `00–05 aquecimento · 05–40 intervalos · 40–45 volta à calma`.
- **Natação.** Manchete: "Uma turma para cada idade." Para quem é: "Criança, adulto e idoso têm turmas separadas. Criança e idoso nadam 45 minutos; adulto, 60. Escolha a faixa na grade e veja só os horários que valem para você." Aula (60): `00–10 aquecimento · 10–50 técnica e séries · 50–60 solto e alongamento`; (45): `00–08 · 08–38 · 38–45`.
- **Dança.** Manchete: "Ninguém chega sabendo a coreografia." Para quem é: "Aula em turma, com coreografias leves. Não precisa saber dançar nem ter feito outra aula antes." Aula (60): `00–10 aquecimento · 10–50 coreografia · 50–60 alongamento`.
- **Pilates.** Manchete: "Devagar de propósito." Para quem é: "Aulas guiadas de controle, respiração e alongamento, adaptadas ao seu nível, em turmas com limite de vagas." Aula (50): `00–05 respiração · 05–40 sequência guiada · 40–50 alongamento`.
- **Hidroginástica.** Manchete: "Na água, o impacto fica na borda." Para quem é: "Exercícios na piscina, pensados para quem quer treinar sem sobrecarregar as articulações. Criança e idoso: 45 minutos. Adulto: 60." Aula (60): `00–10 aquecimento · 10–50 circuito na água · 50–60 alongamento`.
- Todas as linhas do tempo levam o selo "modelo, a confirmar".

## Mockups e entrega
As duas primeiras páginas reais são `natacao.html` e `musculacao.html`: servem de mockup. Capturas em 1366 px e 375 px, lado a lado. Depois, as outras quatro a partir do mesmo esqueleto.

## Testes
`node --test testes/*.test.js`: novo `testes/modalidade-grade.test.js` (agrupar, filtro 45/60, hoje) e verificação dos seis HTML (title ≤ 60 com bairro de 20 caracteres, description ≤ 160, link do botão, nenhum horário `\d{2}:\d{2}` escrito na grade).

## Revisão antes de entregar (segue a do `DESIGN.md`)
- **Técnica:** 375 px e 1366 px, nos dois temas; console sem erro; contraste AA (inclusive mono pequeno e legenda sobre foto); teclado (seletor de faixa e botões); horários do banco; botão para `?modalidade=`; duração certa por faixa; limites de título e descrição.
- **Anti-IA:** lista de anti-padrões do `DESIGN.md` item por item; sem ícone em círculo, sem lista de benefícios, sem check por linha. Limite honesto: "nenhuma frase que serviria para outra academia" só fica 100% quando os campos "A PREENCHER" tiverem dado real.
- **Beleza:** existe um momento vermelho forte e o resto do vermelho é só ação, "agora" ou alerta? Sobrou vermelho salpicado? Seções com ritmos diferentes? Tapando o logo, dá para saber que é a Marte? Natação e musculação lado a lado: se parecerem iguais com a foto trocada, falta personalidade e volta para o desenho.
- **Texto:** teste "serve para qualquer academia?" em cada frase; nada inventado.

## Decisões minhas (para você corrigir)
- Nomes de arquivo com `.html`, seguindo o site; hidroginástica em `hidroginastica.html`.
- Matriz hora × dia no desktop, lista por dia no celular.
- Tokens novos em `tokens.css`: cinco `--luz-*` (só tinta sobre foto, nunca texto), `--fonte-mono` (JetBrains Mono, escolhida entre as três que o `DESIGN.md` listava) e `--raio-fino`.
- Momento vermelho de cada página escolhido por mim (tabela acima).
- Barra fixa do celular com `?modalidade=` e botão da abertura em contorno no celular, para cumprir "um botão vermelho por vez".
- Limpar `modalidades.html` (check, gradiente do `.pagina-topo`) junto, como o `DESIGN.md` exige.
- JSON-LD por JS; canonical absoluto no domínio web.app.
- Seletor de faixa etária só em natação e hidroginástica; o resto mostra a duração de cada horário.
- "A PREENCHER" visível por padrão; some com uma chave.
