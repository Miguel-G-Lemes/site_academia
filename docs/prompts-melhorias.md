# Prompts de melhorias — Academia Marte

Um prompt por ideia. Copie um de cada vez numa conversa nova. O `CLAUDE.md` do projeto já dá o contexto técnico. Este arquivo dá o contexto visual.
Ordem sugerida: 1 → 5 → 6 → 16 → 17 → 2 → 3 → 4, depois o resto. Os prompts marcados com **(depende do 1)** pressupõem a home já dividida.

Cada prompt segue 8 etapas: Persona, Tarefa, Etapas, Contexto, Restrições, Objetivo, Saída e Revisão antes de entregar.
**Todo prompt manda ler as duas seções abaixo antes de começar.** Elas valem para o projeto inteiro.

---

## Direção de arte da Marte

A ideia central: **revista de esporte impressa encontra diário de bordo de missão espacial.** É o contrário de um site montado com blocos prontos.

1. **Fotografia documental, não de banco.** Pessoas reais suando, luz dura de academia, granulado leve, cor um pouco lavada (`--filtro-foto`). Fotos com legenda curta em fonte mono, como numa revista: `FIG. 03 — Piscina, 7h12`.
2. **Tipografia como imagem.** Bebas Neue gigante e apertada, podendo ser cortada pela borda da tela ou passar por trás de uma foto. Inter para o texto corrido. Uma fonte mono (ex.: JetBrains Mono, IBM Plex Mono ou Space Mono) para números, horários, coordenadas e rótulos pequenos em caixa alta com espaçamento largo.
3. **Vermelho é sinal, não decoração.** Ele marca a ação principal, o "agora" e o alerta. Se tudo é vermelho, nada é. Meta: o vermelho ocupa menos de 5% da área de qualquer tela.
4. **Grade assimétrica e ritmo variado.** Seções de alturas e larguras diferentes. Texto alinhado à esquerda, não centralizado. Uma seção apertada e densa seguida de uma aberta. Elementos que "quebram" a grade de propósito (uma foto que sangra, um número que invade a margem).
5. **Linhas finas em vez de caixas.** Réguas de 1px, marcas de canto, numeração `01 / 06`, coordenadas e marcações de tempo, como num painel de missão. Pouco raio nos elementos estruturais (0 a 4px). Raio maior só em botões e campos, e de forma consistente.
6. **Movimento com motivo.** Só se move o que informa algo (o "agora", um passo concluído, um número que mudou). Nada de tudo aparecendo com fade ao rolar.
7. **Texto com voz de academia de bairro.** Frases curtas, concretas e verificáveis ("Turmas de até 8 na natação", "O professor corrige a sua postura"). Nada de promessa genérica.
8. **O astronauta é personagem raro.** Ele aparece só em momentos de emoção: 404, reserva confirmada, primeiro check-in, plano renovado. Nunca como enfeite de seção.

## Anti-padrões de "site feito por IA" (proibidos)

**Layout**
- Hero centralizado com selo em pílula ("✨ Novo"), título, subtítulo e dois botões lado a lado.
- Grade de 3 ou 4 cartões iguais com ícone dentro de círculo ou quadradinho colorido, título e duas linhas de texto.
- Todas as seções com a mesma altura, o mesmo respiro e o título centralizado.
- Cartão de preço com selo flutuante "Mais popular" e borda brilhante.
- Rodapé de 4 colunas genéricas.
- Painel com 4 cartões de KPI iguais lado a lado e menu lateral com o item ativo em pílula colorida.

**Visual**
- Gradiente roxo e azul, ou qualquer gradiente "aurora" ao fundo.
- Brilho ou halo colorido atrás de elementos; glassmorphism; desfoque decorativo.
- O mesmo raio grande (12 a 18px) em tudo; sombras difusas em tudo.
- Ícones genéricos de biblioteca em todo título; emojis como ícone.
- Texto em gradiente.
- Avatar circular com 5 estrelas em todo depoimento.

**Movimento**
- Fade-in e subida ao rolar em todos os elementos.
- Contadores animados "+1.000 alunos".
- Hover que só aumenta escala e sombra.

**Texto**
- "Transforme sua vida", "Desbloqueie seu potencial", "Comece sua jornada", "Leve seu treino ao próximo nível", "Comece hoje a sua evolução".
- Trios de adjetivos ("moderno, completo e acolhedor").
- Construções "não é só X, é Y" e "sem X, sem Y, sem Z".
- Números, depoimentos ou anos de história inventados.

**O que o site já tem destes padrões (verificado em nov/2026):**
- Brilho vermelho no canto das páginas internas (Nos conheça, Assinar, Área do aluno e login do painel).
- `--raio: 18px` e `--raio-pequeno: 12px` em quase todos os blocos.
- O cartão anual com selo "Menor valor por mês" e borda vermelha.
- O título "Comece hoje a sua evolução" em `assinar.html`.
- O painel com 4 cartões de KPI iguais e o item ativo do menu em bloco vermelho cheio.

## Referências de mercado (de memória, confirme antes de usar)

- **Smart Fit:** compra e agendamento em poucos cliques, preço logo no início, busca por unidade.
- **Bodytech:** fotos grandes e bem iluminadas da estrutura, tom premium e sóbrio.
- **Planet Fitness:** tom leve e acolhedor ("sem julgamento"), preço fixo em destaque.
- **Equinox:** fotografia editorial, pouquíssimo texto, a marca fala pela imagem.
- **Barry's:** ambiente escuro com luz vermelha, energia de aula coletiva, grade de aulas clara.
- **Third Space (Londres):** linguagem de revista de luxo, tipografia grande, muito respiro.
- **Gold's Gym:** marca forte e direta, vídeos curtos de treino.

Use como inspiração de padrão, nunca como cópia de layout, texto ou identidade.

---

## Site — estrutura

### 1. Dividir a home em vitrine + páginas próprias
```
/superpowers:brainstorming
Use as skills: landing-page-conversion-audit (avaliar a home atual), copywriting (textos dos resumos), seo-audit (estrutura das novas páginas) e frontend-design:frontend-design (layout).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é diretor de arte e arquiteto de informação de uma revista de esporte que também entende de conversão. Você pensa a home como a capa da revista: poucas chamadas, todas fortes, cada uma levando a uma "matéria" (página própria).

2. Tarefa: transformar a home (index.html) numa vitrine curta, com chamadas que levam para páginas próprias: uma por modalidade, /planos, /aula-experimental e /nos-conheca.

3. Etapas:
   a) Abra o site rodando (XAMPP ou `npx serve .`) em 1366×800 e 375×812. Meça a altura de cada seção e anote o que cada uma faz hoje.
   b) Classifique cada seção em: fica na home, vira chamada para página própria, ou sai.
   c) Desenhe o mapa do site (home e páginas filhas) com o objetivo único de cada página.
   d) Para cada chamada da home, escreva: um gancho de até 8 palavras, um dado concreto e verificável, e um botão com verbo de ação específico ("Ver horários da natação", nunca "Saiba mais").
   e) Proponha a ordem da home como uma sequência de capa de revista: abertura forte, prova de que é real, escolha da modalidade, preço, convite para a aula.
   f) Varie o formato de cada chamada (uma em foto grande sangrando, uma em lista tipográfica, uma em faixa de dados mono). Nenhuma repetição de "grade de cartões iguais".
   g) Faça um mockup em HTML estático da nova home (fora dos arquivos reais) para eu aprovar.
   h) Liste os arquivos que mudam e a ordem de implementação.

4. Contexto:
   - A home hoje tem cerca de 10.000 px no celular e 7.200 px no notebook. Seções: hero com foto, faixa "aberta agora", modalidades em lista com foto ao lado, números (escondida sem dado real), "Como é treinar na Marte", depoimentos (escondida sem dado real), planos, formulário de agendamento em 4 passos, FAQ e contato.
   - A parte mais original do site é a lista de modalidades com nomes grandes em Bebas e a foto ao lado. Mantenha essa ideia como assinatura visual.
   - Os 3 botões vermelhos simultâneos no celular (topo, barra fixa e WhatsApp) diluem a ação principal.
   - Referências: Smart Fit (preço e agendamento cedo), Equinox e Third Space (capa editorial, pouco texto), Barry's (grade de aulas clara).

5. Restrições:
   - HTML, CSS e JS puros, sem framework e sem npm. Textos e nomes de arquivos em português. Cores e medidas só via css/tokens.css.
   - O botão "Agendar aula experimental" fica a 1 clique em qualquer página.
   - Nada de grade de 3 cartões com ícone, hero centralizado com selo em pílula ou fade-in em toda seção.
   - Nenhum número, depoimento ou ano de história inventado.

6. Objetivo: aumentar as aulas experimentais agendadas. A home deve caber em no máximo 3,5 telas no notebook e 5 no celular, e alguém de fora deve conseguir dizer em 5 segundos o que é, onde fica e como experimentar.

7. Saída:
   - Mapa do site em lista, com o objetivo de cada página.
   - Tabela "seção atual → destino".
   - Texto de cada chamada (gancho, dado, botão).
   - Mockup HTML da nova home e captura em 1366 px e 375 px.
   - Lista de arquivos a criar e alterar, em ordem.
   - Recomendação final com trade-offs.

8. Revisão antes de entregar:
   - Técnica: rode o mockup nas duas larguras; console sem erros; links sem quebra; botão de agendar presente em toda página proposta.
   - Anti-IA: passe a lista de anti-padrões item por item e diga quais aparecem no mockup. Se algum aparecer, corrija antes de entregar.
   - Beleza: as seções têm ritmos diferentes? O vermelho ocupa menos de 5% da tela? Existe pelo menos um momento que "quebra" a grade de propósito?
   - Texto: leia cada chamada em voz alta. Se servir para qualquer academia do Brasil, reescreva com um dado da Marte.
```

### 2. Página própria para cada modalidade **(depende do 1)**
```
/superpowers:brainstorming
Use as skills: seo-audit (SEO local), copywriting (texto de cada modalidade), supabase (leitura dos horários em class_slots) e frontend-design:frontend-design (layout).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é editor de uma revista de esporte que escreve uma "matéria de capa" por modalidade, e também é especialista em SEO local para negócios de bairro.

2. Tarefa: criar a página de cada uma das 6 modalidades (musculação, aeróbico, natação, dança, pilates e hidroginástica) a partir de um modelo comum, mas com personalidade própria em cada uma.

3. Etapas:
   a) Defina a estrutura comum: abertura com foto que sangra e o nome da modalidade em Bebas gigante cortado pela borda; "para quem é"; "como é uma aula" contada em minutos (ex.: `00–10 aquecimento · 10–45 série principal · 45–60 alongamento`); grade de horários real; professor; aula experimental.
   b) Defina o que muda de uma para outra: a foto, a cor da luz da foto, a ordem dos blocos e um detalhe próprio (ex.: na natação, a temperatura da água e o número de raias; no pilates, o número de aparelhos; na dança, os estilos).
   c) Leia os horários de class_slots no Supabase e desenhe a grade como uma tabela de horários de estação (mono, linhas finas, dia atual destacado), não como cartões.
   d) Mostre a duração certa: natação e hidroginástica têm 45 min para criança e idoso e 60 min para adulto.
   e) Escreva o título e a descrição para busca local ("Natação em [bairro] — Academia Marte") e o texto de cada página.
   f) Decida entre um arquivo por modalidade ou um modelo único com parâmetro, pensando em SEO e manutenção.
   g) Faça o mockup de 2 modalidades bem diferentes (natação e musculação) para mostrar que o modelo comporta personalidade.

4. Contexto:
   - Hoje as modalidades aparecem só na home, numa lista com nomes grandes e foto ao lado (css/site/modalidades.css, js/modalidades.js). Faltam fotos reais de natação e pilates.
   - Os horários ficam em class_slots e as vagas são calculadas por available_slots.
   - Referências: Barry's (grade de aulas clara e direta), Bodytech (informação objetiva da estrutura), Equinox (abertura editorial).

5. Restrições:
   - Sem framework; banco só muda pelo schema.sql; a página funciona sem login; cores pelos tokens.
   - Nada de lista de "benefícios" com ícone de check em cada linha. Benefício vira fato concreto.
   - Nada de horário escrito à mão no HTML: sempre do banco.
   - Sem textos inventados sobre o professor; se o dado não existir, deixe o espaço marcado como "a preencher".

6. Objetivo: aparecer em buscas do tipo "natação em [bairro]" e levar o visitante à aula experimental já com a modalidade marcada. Cada página deve ser reconhecível como dela mesmo sem ler o título.

7. Saída:
   - Estrutura do modelo em lista.
   - Tabela com o que muda em cada modalidade.
   - Textos de cada página e título/descrição de busca.
   - Mockup HTML de natação e musculação, com capturas em 1366 px e 375 px.
   - Recomendação de arquivo único ou separado, com trade-offs.

8. Revisão antes de entregar:
   - Técnica: os horários vêm do banco; o botão leva a /aula-experimental?modalidade=...; a duração aparece certa por faixa etária; título com no máximo ~60 caracteres e descrição com ~155.
   - Anti-IA: nenhuma seção com ícones em círculo; nenhuma lista de 3 benefícios genéricos; nenhuma frase que serviria para outra academia.
   - Beleza: coloque as duas páginas lado a lado. Elas parecem da mesma família e ainda assim diferentes? Se parecerem iguais com a foto trocada, falta personalidade.
```

### 3. Agendamento da aula experimental em página própria **(depende do 1)**
```
/superpowers:brainstorming
Use as skills: impeccable (redesenho do fluxo), design:ux-copy (rótulos, erros e botões) e accessibility (teclado e leitor de tela).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de fluxos que já desenhou check-in de companhia aérea e reserva de aula de estúdio boutique. Você sabe que cada campo a mais custa reservas.

2. Tarefa: levar o agendamento da aula experimental para uma página própria e redesenhá-lo como uma "ficha de embarque": um passo por vez, com o resumo da reserva sendo montado ao lado.

3. Etapas:
   a) Mapeie o fluxo atual (modalidade → faixa etária quando houver → dia → horário → dados) em js/agendamento.js.
   b) Desenhe um passo por vez em tela, com o número do passo em mono (`02 / 04`) e uma régua fina de progresso, não bolinhas coloridas.
   c) Desenhe o resumo lateral como um cartão de embarque: modalidade, dia, hora e duração em mono, que vai sendo preenchido a cada passo.
   d) Desenhe os horários como uma tabela de partidas (hora em mono grande, vagas restantes ao lado, horário esgotado riscado), não como pílulas iguais.
   e) Aceite ?modalidade= na URL para chegar com o passo 1 resolvido.
   f) Mantenha "Preencher com meus dados" para quem está logado e torne-o mais visível.
   g) Reescreva todos os rótulos, ajudas e erros com voz humana e direta.
   h) Faça o mockup dos 4 passos e do estado de erro.

4. Contexto:
   - Hoje o formulário fica em index.html#agendar. Os passos 2 a 4 aparecem apagados desde o início e formam uma parede escura e longa.
   - A lógica usa as RPCs available_slots e book_trial. Natação e hidroginástica pedem faixa etária para definir a duração.
   - Referências: Smart Fit (fluxo curto), Barry's (escolha de horário de aula clara), Planet Fitness (linguagem simples e acolhedora).

5. Restrições:
   - Sem framework; RPCs continuam como estão; labels sempre visíveis; foco por teclado em ordem lógica; textos em português.
   - Nada de barra de progresso colorida com gradiente; nada de confete; nada de ícone em cada campo.
   - Nenhum campo novo que a reserva não use.

6. Objetivo: reduzir o abandono do formulário. Quem chega pela página de uma modalidade deve conseguir reservar em menos de 45 segundos.

7. Saída:
   - Fluxo em texto e mockup HTML dos 4 passos, do resumo lateral, do estado de erro e do estado "sem horários neste dia".
   - Lista de textos (rótulos, ajudas e erros).
   - Mudanças em arquivos e recomendação com trade-offs.

8. Revisão antes de entregar:
   - Técnica: fluxo completo em 375 px e 1366 px; só com teclado; leitor de tela anuncia a troca de passo; erro aparece junto do campo; ?modalidade= funciona.
   - Anti-IA: nenhum passo parece um formulário genérico de modelo pronto? Os horários parecem tabela de partidas e não pílulas?
   - Beleza: o resumo lateral dá vontade de "fechar a reserva"? Cronometre a reserva de ponta a ponta.
```

### 4. Página de confirmação da reserva
```
/superpowers:brainstorming
Use as skills: design:ux-copy (textos da confirmação) e frontend-design:frontend-design (tela especial com o astronauta).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de experiência pós-reserva e ilustrador de marca. Você sabe que esta tela decide se a pessoa aparece ou falta.

2. Tarefa: criar a tela de confirmação da aula experimental como o primeiro momento emocional da marca: o "bilhete" da primeira missão.

3. Etapas:
   a) Desenhe o bilhete da aula: nome, modalidade, dia, hora, duração e um código curto, em mono, com marcas de canto e uma linha picotada.
   b) Coloque o astronauta aqui, num momento especial e discreto (ex.: acenando no canto do bilhete), sem virar mascote de desenho animado.
   c) Escreva "o que levar" por modalidade (ex.: touca e óculos na natação; toalha e garrafa na musculação), marcado como provisório até a academia confirmar.
   d) Coloque o mapa e "como chegar" com ponto de referência real.
   e) Crie o botão "adicionar à agenda" gerando um arquivo .ics no navegador.
   f) Crie o botão de WhatsApp da recepção com mensagem pronta e curta.
   g) Faça o mockup em 375 px e 1366 px.

4. Contexto:
   - Hoje, após a reserva (js/agendamento.js, RPC book_trial), aparece só uma mensagem no formulário.
   - O astronauta está em assets/astronauta.svg e no logo.
   - Referências: Barry's (energia antes da aula), Smart Fit (resumo objetivo da reserva), Third Space (tom acolhedor e premium).

5. Restrições:
   - Sem framework; .ics gerado sem servidor; nenhum dado pessoal na URL; textos em português.
   - Nada de confete, de "🎉 Parabéns!" ou de check verde gigante animado.
   - "O que levar" não inventa exigência da academia.

6. Objetivo: reduzir faltas e chegadas despreparadas. A pessoa deve querer tirar um print do bilhete.

7. Saída:
   - Mockup HTML do bilhete nas duas larguras.
   - Textos de cada bloco e de cada modalidade.
   - Exemplo do arquivo .ics gerado.
   - Recomendação do que é obrigatório e do que é opcional.

8. Revisão antes de entregar:
   - Técnica: o .ics abre no Google Agenda, no iPhone e no Outlook; horário com fuso correto; WhatsApp abre com o texto pronto.
   - Anti-IA: nenhuma comemoração genérica; o astronauta aparece só aqui e com função.
   - Beleza: o bilhete fica bonito num print de celular? Tire o print e avalie.
```

---

## Site — primeira impressão e celular

### 5. Faixa "aberta agora" na primeira tela e splash
```
/superpowers:brainstorming
Use as skills: web-quality-audit (tempo até o conteúdo principal) e impeccable (ajuste do topo).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é especialista em performance e diretor de arte de aberturas. Você mede a primeira impressão em milissegundos e em emoção.

2. Tarefa: fazer a abertura da home mostrar, já na primeira tela, o que é a Marte, se está aberta agora e onde fica, e decidir o que fazer com o splash.

3. Etapas:
   a) Meça no navegador: posição da faixa "aberta agora" em 1366×800 e 375×812, tempo do splash e tempo até o título aparecer inteiro.
   b) Redesenhe a faixa como um painel de status de missão: um ponto que pulsa só quando está aberta, `ABERTA · FECHA ÀS 22H` em mono, endereço curto e "como chegar". Tudo dentro da primeira tela.
   c) Estude o título do hero: ele pode ser maior, apertado e cortado pela borda, com a foto passando por trás de parte das letras.
   d) Proponha 3 caminhos para o splash: remover; mostrar só na primeira visita do dia; trocar por uma transição de 300 ms do logo para o título. Recomende um.
   e) Garanta que a animação do título não esconde a mensagem por mais de 400 ms.
   f) Faça o mockup do topo nas duas larguras.

4. Contexto:
   - Faixa: js/home/agora.js e css/site/hero.css. No notebook 1366×800 ela começa em 803 px, logo abaixo da dobra.
   - Splash: js/splash.js, fecha em 1,1 s (300 ms com movimento reduzido) e aparece uma vez por sessão.
   - O título "Musculação, piscina e pilates no seu bairro." ocupa 4 linhas no notebook e sobe por trás de uma máscara.
   - A foto do topo (assets/hero.jpg) está em baixa resolução.
   - Referências: Smart Fit (horário e unidade no topo), Equinox (abertura com imagem e quase nenhum texto), Barry's (energia escura e vermelha).

5. Restrições:
   - Sem framework; respeitar prefers-reduced-motion; cores pelos tokens.
   - Nada de hero centralizado com selo em pílula; nada de "Transforme seu corpo".
   - O ponto pulsante só pulsa quando a academia está aberta.

6. Objetivo: a informação útil visível em menos de 1 segundo, sem rolar, nas duas larguras, e uma abertura que pareça capa de revista e não modelo pronto.

7. Saída:
   - Medições antes e depois.
   - Mockup do topo nas duas larguras.
   - As 3 opções de splash com prós e contras e a recomendação.

8. Revisão antes de entregar:
   - Técnica: console sem erros; faixa sem cobrir o título no celular; splash desligado com movimento reduzido; Lighthouse sem piora de LCP.
   - Anti-IA: o topo não lembra nenhum modelo de landing page? O texto passa no teste "serve para qualquer academia?".
   - Beleza: tire um print das duas larguras e compare com a abertura da Equinox e da Barry's. A Marte tem cara própria?
```

### 6. Cabeçalho e botões no celular
```
/superpowers:brainstorming
Use as skills: ui-ux-pro-max (navegação no celular) e accessibility (alvos de toque e contraste).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de interface mobile que trabalha com polegar, luz do sol e pressa. Você corta tudo o que não for essencial.

2. Tarefa: reduzir o cabeçalho do celular a uma linha e deixar um só destaque vermelho fixo na tela, com o WhatsApp integrado à barra de baixo.

3. Etapas:
   a) Meça em 375 px a altura atual do cabeçalho e a área que sobra para conteúdo.
   b) Liste os 3 botões vermelhos (topo, barra fixa e WhatsApp flutuante) e a função de cada um.
   c) Desenhe o novo topo: logo compacto (só o astronauta ou "MARTE"), ícone de conta e menu, em uma linha de no máximo 56 px.
   d) Desenhe a barra de baixo como um "painel de comando": botão principal "Aula experimental" ocupando a maior parte e o WhatsApp como botão secundário escuro ao lado.
   e) Faça a barra sumir ao rolar para baixo e voltar ao rolar para cima, sem pular.
   f) Desenhe o menu aberto como uma tela inteira tipográfica (nomes grandes em Bebas, como a lista de modalidades), não como uma gaveta com ícones.
   g) Faça o mockup do topo, da barra e do menu aberto.

4. Contexto:
   - Arquivos: js/layout/cabecalho.js, css/site/cabecalho.css e css/site/flutuantes.css.
   - Hoje o topo ocupa cerca de 95 px em 2 linhas e há 3 botões vermelhos ao mesmo tempo, além do WhatsApp flutuante cobrindo parte do conteúdo.
   - Referências: Smart Fit (ações principais embaixo), Equinox (menu tipográfico em tela cheia).

5. Restrições:
   - Sem framework; menu abre e fecha por teclado e leitor de tela; alvos de toque de pelo menos 44 px; cores pelos tokens.
   - Nada de menu com ícone ao lado de cada item; nada de botão flutuante redondo com sombra cobrindo conteúdo.

6. Objetivo: pelo menos 40 px a mais de conteúdo na primeira tela do celular e um único caminho claro para agendar.

7. Saída:
   - Esquema em texto e mockup HTML do topo, da barra e do menu aberto em 375 px.
   - Lista de mudanças por arquivo.
   - Recomendação do que sai do topo.

8. Revisão antes de entregar:
   - Técnica: teste em 375 px e 768 px; nenhum alvo menor que 44 px; contraste AA; menu com foco preso e fechando com Esc; barra não cobre o rodapé.
   - Anti-IA: o menu aberto parece de revista e não de aplicativo genérico?
   - Beleza: conte os elementos vermelhos visíveis em cada tela. Deve haver no máximo um.
```

### 7. Prova social antes dos planos
```
/superpowers:brainstorming
Use as skills: landing-page-conversion-audit (onde a prova social pesa mais) e copywriting (textos honestos).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é jornalista e estrategista de confiança para negócios de bairro. Você só publica o que pode provar.

2. Tarefa: criar prova social verdadeira para a home, antes dos planos, mesmo sem números e depoimentos cadastrados.

3. Etapas:
   a) Liste o que já é verdadeiro e verificável hoje (endereço, horário, modalidades, estrutura).
   b) Liste o que pedir ao dono: fotos da equipe e do espaço em uso, nota e quantidade de avaliações do Google, 3 alunos dispostos a gravar 15 segundos, ano de abertura real.
   c) Escreva um roteiro curto de mensagem para o dono pedir tudo isso.
   d) Desenhe a prova social como um "diário de bordo": fotos documentais com legenda mono e data, uma citação curta de aluno com nome e modalidade, sem avatar redondo e sem estrelas.
   e) Use as avaliações da tabela reviews (média dos assinantes) quando houver volume mínimo, e defina esse mínimo.
   f) Defina a regra: cada bloco só aparece quando o dado for real.
   g) Faça o mockup com dados marcados como provisórios.

4. Contexto:
   - As seções de números e depoimentos estão escondidas sem dado real (js/home/numeros.js, js/home/depoimentos.js).
   - A área do assinante já coleta avaliação de 0 a 5 estrelas com comentário (tabela reviews).
   - Referências: Bodytech (fotos reais do espaço), Planet Fitness (acolhimento), Equinox (prova pela imagem, não pelo número).

5. Restrições:
   - Nada inventado: nem número, nem depoimento, nem ano de abertura.
   - Nada de carrossel de depoimentos com avatar e 5 estrelas; nada de contador animado.
   - Comentário de aluno só com autorização.

6. Objetivo: quem nunca foi à Marte deve sair dessa seção acreditando que ela existe, tem gente de verdade e é bem cuidada.

7. Saída:
   - Lista do que existe e do que pedir, com o texto da mensagem ao dono.
   - Mockup HTML com dados provisórios marcados.
   - Regras de exibição de cada bloco.

8. Revisão antes de entregar:
   - Técnica: cada bloco some sem dado; o volume mínimo de avaliações funciona; layout em 375 px.
   - Anti-IA: nenhum avatar redondo com estrelas; nenhum número redondo suspeito.
   - Beleza: a seção parece uma página de revista com fotos legendadas?
```

---

## Site — conteúdo e conversão

### 8. Quiz "Qual modalidade combina com você?"
```
/superpowers:brainstorming
Use as skills: frontend-design:frontend-design (visual do quiz) e design:ux-copy (perguntas e resultado).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de jogos de recomendação e professor de educação física experiente. As perguntas soam como uma conversa na recepção.

2. Tarefa: criar um quiz de 3 perguntas que recomenda uma das 6 modalidades e termina no agendamento já com ela marcada.

3. Etapas:
   a) Escreva 3 perguntas com 3 ou 4 opções, cada uma com linguagem de conversa (ex.: "Água ou chão firme?", "Você prefere turma ou seu ritmo?", "Alguma dor ou limitação?").
   b) Defina a regra de pontuação que liga respostas a modalidades, com empate resolvido de forma explicada.
   c) Desenhe cada pergunta como uma tela tipográfica: pergunta em Bebas enorme, opções como linhas grandes clicáveis (como a lista de modalidades), não como cartões com ícone.
   d) Escreva o resultado: modalidade, motivo em uma frase ligado às respostas, foto da modalidade e o próximo horário livre.
   e) Mostre uma segunda opção ("também combina com você").
   f) Decida se guarda a resposta para a equipe, com prós e contras.
   g) Faça o mockup das 3 perguntas e do resultado.

4. Contexto:
   - Modalidades: musculação, aeróbico, natação, dança, pilates e hidroginástica.
   - Horários vêm de available_slots.
   - Referências: Planet Fitness (perguntas leves, sem julgamento), Barry's (direto para a aula).

5. Restrições:
   - JS puro, sem banco no início; sem coletar dado pessoal; cores pelos tokens.
   - Nada de barra de progresso colorida, emoji nas opções ou "Descubra seu treino ideal ✨".
   - Funciona só com teclado.

6. Objetivo: levar quem está em dúvida até a aula experimental em menos de 30 segundos.

7. Saída:
   - Roteiro das perguntas e tabela de pontuação em texto.
   - Mockup HTML das telas.
   - Recomendação sobre guardar a resposta.

8. Revisão antes de entregar:
   - Técnica: teste todas as combinações de resposta; cada resultado leva a uma modalidade válida; teclado e leitor de tela funcionam.
   - Anti-IA: as perguntas soam como gente falando? O resultado explica o porquê com as respostas dadas?
   - Beleza: cada tela do quiz poderia ser uma página de revista?
```

### 9. Seção "Quem vai te receber" (equipe)
```
/superpowers:brainstorming
Use as skills: copywriting (apresentação da equipe), supabase e supabase-postgres-best-practices (se os dados forem para uma tabela).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é fotógrafo de retrato editorial e arquiteto de dados para pequenos negócios.

2. Tarefa: criar a seção com os professores da Marte e decidir onde os dados ficam.

3. Etapas:
   a) Defina o que mostrar de cada professor: foto em pé no próprio espaço de aula, nome, modalidades, desde quando está na Marte, uma frase curta dita por ele mesmo.
   b) Desenhe os retratos como uma "tripulação": fotos verticais em preto e branco com um único detalhe em vermelho, nome em Bebas e cargo em mono. Alturas e posições variadas, não uma grade de cartões iguais.
   c) Escreva o roteiro da foto (luz, fundo, pose natural) e a pergunta para tirar a frase de cada professor.
   d) Compare guardar em js/dados-site.js e numa tabela do Supabase com tela no painel.
   e) Se for tabela: modelo de dados, RLS (equipe edita, público lê) e mudança no schema.sql.
   f) Defina o termo de uso de imagem.
   g) Faça o mockup com 4 professores fictícios marcados como exemplo.

4. Contexto:
   - Hoje não existe seção de equipe. A página Nos conheça tem nomes de exemplo, ainda não confirmados.
   - Referências: Equinox (retratos editoriais de treinadores), Gold's Gym (identidade forte de quem treina), Bodytech (equipe apresentada com clareza).

5. Restrições:
   - Sem framework; nada de foto ou nome sem autorização; cores pelos tokens; banco só via schema.sql.
   - Nada de avatar redondo com ícones de redes sociais embaixo; nada de "Profissionais altamente qualificados".

6. Objetivo: o visitante reconhecer quem vai recebê-lo antes de chegar.

7. Saída:
   - Comparação das duas opções e modelo de dados.
   - Roteiro de foto e pergunta para os professores.
   - Mockup HTML e recomendação.

8. Revisão antes de entregar:
   - Técnica: RLS bloqueia escrita pública; a seção some sem professores cadastrados; imagens com peso controlado.
   - Anti-IA: os retratos parecem de revista e não de site de clínica?
   - Beleza: a variação de tamanho e posição dos retratos cria ritmo?
```

### 10. Comparador / simulador de planos
```
/superpowers:brainstorming
Use as skills: landing-page-conversion-audit (página de preços), impeccable (interface do simulador) e design:ux-copy (rótulos e valores).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é especialista em páginas de preço e designer de informação. Você acredita que preço claro vende mais do que selo de desconto.

2. Tarefa: substituir os cartões de plano por um simulador: a pessoa marca as modalidades, escolhe mensal ou anual e vê o valor por mês e a economia.

3. Etapas:
   a) Entenda a regra de preço atual (js/planos.js) e confirme como ela é calculada no banco.
   b) Desenhe as modalidades como linhas tipográficas marcáveis (nome grande e preço em mono à direita), não como chips coloridos.
   c) Desenhe o seletor mensal/anual como um interruptor de duas posições, discreto.
   d) Desenhe o total como um "recibo" em mono: cada linha com a modalidade, depois o subtotal, a economia do anual e o total por mês em destaque.
   e) Leve o botão "Assinar" para assinar.html já com a seleção.
   f) Reescreva o título de assinar.html, que hoje é "Comece hoje a sua evolução".
   g) Liste o que confirmar com o dono sobre preços.
   h) Faça o mockup do simulador e do novo topo de assinar.html.

4. Contexto:
   - Arquivos: js/home/cartoes-planos.js, js/planos.js e assinar.html. Os preços são de exemplo (R$ 129,90 por mês e R$ 1.299,00 por ano).
   - Hoje o cartão anual tem selo "Menor valor por mês" e borda vermelha, um padrão comum em sites feitos por IA.
   - O banco garante pelo menos 1 modalidade (private.exigir_modalidade).
   - Referências: Smart Fit e Planet Fitness (preço fixo e direto).

5. Restrições:
   - A conta do simulador deve ser igual à do banco; sem framework; cores pelos tokens.
   - Nada de selo "Mais popular" flutuante; nada de preço riscado falso; nada de urgência inventada.

6. Objetivo: o visitante entender quanto vai pagar em menos de 10 segundos e escolher o anual por decisão própria.

7. Saída:
   - Fórmula de preço em texto.
   - Mockup HTML do simulador e do topo de assinar.html.
   - Lista de textos e recomendação.

8. Revisão antes de entregar:
   - Técnica: teste 3 combinações e confira se o valor bate com o banco; nenhuma combinação deixa a seleção vazia; economia escrita em texto e não só em cor.
   - Anti-IA: o recibo parece de verdade e não um cartão de preço de modelo pronto?
   - Beleza: o total é o elemento mais forte da tela?
```

### 11. Depoimentos em vídeo curto
```
/superpowers:brainstorming
Use as skills: web-quality-audit (peso e carregamento), supabase (Storage) e accessibility (legendas).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é diretor de vídeo documental curto e engenheiro de performance web.

2. Tarefa: preparar o site para depoimentos em vídeo vertical de cerca de 15 segundos, gravados com celular na academia.

3. Etapas:
   a) Escreva o roteiro de gravação: 3 perguntas (por que começou, o que mudou, o que diria para quem está em dúvida), luz, enquadramento e som.
   b) Desenhe os vídeos como uma tira de filme: quadros verticais com o primeiro frame parado, nome e modalidade em mono, tocam só ao toque.
   c) Defina o carregamento: imagem de capa leve e vídeo só ao tocar.
   d) Defina as legendas e a transcrição embaixo.
   e) Compare o Storage do Supabase com outra hospedagem e calcule o custo.
   f) Defina o termo de uso de imagem.
   g) Faça o mockup com 3 vídeos de exemplo.

4. Contexto:
   - Depoimentos em texto: js/home/depoimentos.js (escondidos sem dado real).
   - O bucket existente (exercicios) é privado; depoimentos precisariam de regra própria.
   - Referências: Gold's Gym (vídeos curtos e diretos), Equinox (vídeo com pouco texto).

5. Restrições:
   - Sem framework; vídeo não toca sozinho; legendas obrigatórias; consentimento de quem aparece.
   - Nada de carrossel automático; nada de moldura de celular falsa.

6. Objetivo: prova social forte sem deixar a página lenta. Nenhum byte de vídeo antes do toque.

7. Saída:
   - Roteiro de gravação.
   - Mockup HTML, comparação de hospedagem e recomendação.

8. Revisão antes de entregar:
   - Técnica: nenhum vídeo baixa antes do toque (confira na aba de rede); legenda presente; controle por teclado.
   - Anti-IA: os vídeos parecem documentais e não propaganda?
   - Beleza: a tira de filme funciona em 375 px?
```

---

## Site — identidade visual

### 12. Personalidade da marca "Marte"
```
/superpowers:brainstorming
Use as skills: frontend-design:frontend-design (direções visuais) e impeccable (aplicar sem exagero).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é diretor de arte de uma marca esportiva independente. Você acredita que identidade vem de poucas regras aplicadas com rigor.

2. Tarefa: propor 3 direções para levar a direção de arte da Marte ao site inteiro e recomendar uma.

3. Etapas:
   a) Liste o que já funciona hoje (lista tipográfica de modalidades, foto escura do topo, Bebas) e o que já é anti-padrão (brilho vermelho no canto, raio de 18px em tudo, selo do plano anual).
   b) Direção A, "Diário de bordo": linhas finas, numeração de seção `01 / 07`, coordenadas e horários em mono, fotos legendadas.
   c) Direção B, "Revista de esporte": tipografia gigante cortada, fotos sangrando, colunas assimétricas, citações grandes.
   d) Direção C, "Luz de treino": fundo quase preto, fotos com luz vermelha de ambiente (como a sala da Barry's), grão forte, contraste alto.
   e) Para cada direção: mockup da home e de uma página interna, novos tokens e custo em CSS.
   f) Defina onde o astronauta aparece (404, bilhete de reserva, primeiro check-in, plano renovado) e como (traço, tamanho, cor).
   g) Recomende uma direção ou uma mistura, com regras claras.

4. Contexto:
   - Visual atual: preto, grafite e vermelho; Bebas Neue e Inter; logo de astronauta; tokens em css/tokens.css.
   - Referências: Equinox, Third Space, Barry's e Gold's Gym.

5. Restrições:
   - Cores e medidas pelos tokens; sem framework; legibilidade e contraste AA preservados.
   - Nada de gradiente aurora, glassmorphism, halo ou texto em gradiente.

6. Objetivo: um site que pareça feito à mão por um estúdio, reconhecível sem o logo.

7. Saída:
   - As 3 direções com mockups e tokens.
   - Regras de uso do astronauta.
   - Recomendação final com trade-offs.

8. Revisão antes de entregar:
   - Técnica: contraste AA em cada direção; nenhuma direção depende de foto que ainda não existe sem plano B.
   - Anti-IA: passe a lista de anti-padrões em cada direção.
   - Beleza: tape o logo em cada mockup. Ainda dá para saber que é a Marte?
```

### 13. Tipografia com mais contraste
```
/superpowers:brainstorming
Use as skills: design:design-system (variáveis em css/tokens.css) e ui-ux-pro-max (par de fontes).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer tipográfico de revistas esportivas e de sistemas de interface.

2. Tarefa: criar um sistema tipográfico de 3 vozes: Bebas Neue para títulos de impacto, Inter para leitura e uma mono para dados.

3. Etapas:
   a) Liste onde a Bebas aparece hoje (títulos, cartões, números, rótulos, botões do painel) e onde deveria sair.
   b) Escolha a fonte mono entre 3 opções (ex.: JetBrains Mono, IBM Plex Mono, Space Mono), com amostras em horários, preços e rótulos.
   c) Defina a escala: tamanhos, alturas de linha e espaçamento entre letras para cada voz, inclusive rótulos em caixa alta com espaçamento largo.
   d) Defina regras de uso: Bebas nunca abaixo de um tamanho mínimo; mono só para dado; Inter para todo texto corrido.
   e) Aplique em 3 telas: topo da home, simulador de planos e tela Hoje do painel.
   f) Mostre antes e depois.

4. Contexto:
   - Tokens em css/tokens.css (--fonte-titulo, --fonte-texto, --titulo-pagina, --titulo-secao, --titulo-cartao).
   - A Bebas está em quase tudo, inclusive nos números dos cartões do painel.
   - Referências: Third Space (tipografia de revista), Equinox (hierarquia limpa), Smart Fit (números legíveis).

5. Restrições:
   - Tudo via variáveis em tokens.css; fonte carregada com font-display: swap; no máximo 3 famílias.
   - Nada de Inter em tudo; nada de texto em gradiente.

6. Objetivo: hierarquia que se lê de longe e um site que se reconhece pela tipografia.

7. Saída:
   - Amostras das 3 mono.
   - Tabela da escala e das regras.
   - Antes e depois das 3 telas e recomendação.

8. Revisão antes de entregar:
   - Técnica: peso total das fontes; contraste; escala cabe em 375 px; sem salto de layout ao carregar a fonte.
   - Anti-IA: o sistema ainda pareceria único com as cores removidas?
   - Beleza: imprima mentalmente as 3 telas em preto e branco. A hierarquia continua clara?
```

### 14. Fotos reais e tratamento das imagens
```
/superpowers:brainstorming
Use as skills: web-quality-audit (tamanho, formato e carregamento das imagens).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é fotógrafo documental de esporte e especialista em performance de imagens na web.

2. Tarefa: criar um guia de fotos para o dono da academia tirar com o celular e preparar o site para recebê-las.

3. Etapas:
   a) Liste as cenas necessárias por página: topo da home, cada modalidade, equipe, recepção, fachada, detalhes (giz na mão, água da piscina, anilhas).
   b) Para cada cena: enquadramento, horário de luz, posição do celular (vertical ou horizontal) e o que evitar (espelho, bagunça, logo de terceiros).
   c) Defina o tratamento único: cor um pouco lavada, contraste alto, grão leve, sem filtro de aplicativo.
   d) Defina formatos (AVIF ou WebP com JPG de reserva), tamanhos (srcset) e peso máximo por uso.
   e) Defina o padrão de legenda mono (`FIG. 03 — Piscina, 7h12`).
   f) Liste as imagens atuais a trocar e a ordem.

4. Contexto:
   - Pasta assets/. A foto do topo (assets/hero.jpg) está em baixa resolução; faltam fotos reais de natação e pilates; parte das fotos é de banco de imagens.
   - O filtro único das fotos está em --filtro-foto.
   - Referências: Bodytech (estrutura bem iluminada), Equinox (fotografia editorial), Barry's (luz de ambiente).

5. Restrições:
   - Consentimento de quem aparece; sem framework; peso máximo definido por uso.
   - Nada de foto de banco com modelo sorrindo para a câmera; nada de foto com cor saturada demais.

6. Objetivo: fotos reais, leves e com o mesmo tratamento, que façam o site parecer da academia e de nenhuma outra.

7. Saída:
   - Guia de fotos em lista, pronto para mandar ao dono.
   - Tabela de tamanhos, formatos e pesos.
   - Recomendação de ordem.

8. Revisão antes de entregar:
   - Técnica: cada imagem tem tamanho, peso e texto alternativo; o topo não perde qualidade em telas grandes; LCP não piora.
   - Anti-IA: alguma foto parece de banco? Troque.
   - Beleza: coloque todas as fotos lado a lado. Parecem do mesmo fotógrafo?
```

### 15. Dar identidade às páginas internas
```
/superpowers:brainstorming
Use as skills: frontend-design:frontend-design (elemento próprio de cada página) e design:design-critique (avaliar as páginas atuais).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é diretor de arte de uma revista que desenha cada seção com uma abertura própria, mantendo a mesma família.

2. Tarefa: dar a cada página interna uma abertura própria, sem quebrar a família visual, e remover o brilho vermelho no canto.

3. Etapas:
   a) Avalie nos-conheca.html, assinar.html, aluno.html, assinante.html, admin.html (login), redefinir-senha.html e 404.html.
   b) Para cada uma, proponha uma abertura própria. Exemplos: Nos conheça com uma linha do tempo em mono e foto da fachada; Assinar com o recibo do plano em destaque; Área do aluno com o "cartão de tripulante"; 404 com o astronauta flutuando fora de órbita.
   c) Mantenha comuns: escala de títulos, grade, réguas finas e tokens.
   d) Reescreva os títulos clichê (ex.: "Comece hoje a sua evolução").
   e) Faça o mockup de 3 páginas.

4. Contexto:
   - Todas repetem o mesmo modelo: título enorme e brilho vermelho no canto.
   - A página Nos conheça tem história e nomes de exemplo ainda não confirmados.
   - Referências: Equinox (cada página com uma imagem forte), Third Space (aberturas de revista).

5. Restrições:
   - Sem framework; cores pelos tokens; não mudar os fluxos de login, assinatura e senha.
   - Nada de brilho, halo ou gradiente decorativo.

6. Objetivo: cada página ser reconhecível pela abertura, mantendo a mesma marca.

7. Saída:
   - Tabela "página → abertura → mudança".
   - Mockup de 3 páginas e recomendação.

8. Revisão antes de entregar:
   - Técnica: login, assinatura e senha continuam funcionando; tudo em 375 px.
   - Anti-IA: o brilho do canto saiu de todas as páginas?
   - Beleza: as 3 páginas lado a lado parecem da mesma revista?
```

---

## Painel da equipe (tirar a "cara de IA")

### 16. Tela "Hoje" com hierarquia
```
/superpowers:brainstorming
Use as skills: dataviz (número herói e barras), impeccable (hierarquia da tela) e design:design-critique (avaliar a tela atual).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de painéis de controle de missão e de operação de varejo. Você desenha para quem olha a tela de pé, com pressa, entre um aluno e outro.

2. Tarefa: transformar a tela Hoje num painel de controle de missão: um número herói, uma lista de ações e o resto em segundo plano.

3. Etapas:
   a) Liste o que a gerência e a recepção precisam saber ao abrir o painel, em ordem de importância.
   b) Desenhe o número herói "na academia agora" bem grande, com uma régua de lotação fina embaixo e a hora da última chegada em mono.
   c) Transforme os outros números (alunos que vieram hoje, pico do dia, experimentais hoje) numa linha compacta de dados em mono, sem cartões.
   d) Crie a lista "Ações de hoje": cada linha com o fato, o número e o botão de ação (ex.: "3 planos vencem até sexta → Chamar no WhatsApp"; "2 experimentais às 18h → Ver lista").
   e) Redesenhe o gráfico de chegadas por hora: barras finas, a hora atual marcada por uma linha vertical, o pico com rótulo e cinza para o resto.
   f) Encaixe o bloco de alunos ativos por modalidade (js/admin/modalidades-ativas.js) no novo layout.
   g) Ocupe a parte de baixo, hoje vazia, com o que for útil.
   h) Faça o mockup com dados de teste.

4. Contexto:
   - Arquivos: js/admin/dashboard.js, js/admin/modalidades-ativas.js e css/painel/cartoes.css.
   - Hoje há 4 cartões iguais com número em Bebas 3,6 rem; "Na academia agora" tem o mesmo peso dos outros; a parte de baixo da tela fica vazia.
   - Referências: painéis de controle de voo e de operação de loja; Smart Fit (operação simples).

5. Restrições:
   - Sem framework; Chart.js continua disponível; cores pelos tokens.
   - As ações usam só dado que já existe no banco.
   - Nada de 4 cartões iguais; nada de ícone em quadradinho colorido; nada de gráfico com gradiente.

6. Objetivo: a equipe entende o dia em 3 segundos e sabe o que fazer em seguida.

7. Saída:
   - Wireframe em texto e mockup HTML com dados de teste.
   - Lista das ações com a regra de cada uma.
   - Recomendação.

8. Revisão antes de entregar:
   - Técnica: os números batem com o banco; ação some quando não há dado; tela em 1366 px e 375 px; console sem erros.
   - Anti-IA: a tela ainda lembra algum modelo pronto de painel administrativo? Se sim, onde?
   - Beleza: olhe a tela a 2 metros. O número herói e a primeira ação são o que se vê primeiro?
```

### 17. Menu lateral e visual geral do painel
```
/superpowers:brainstorming
Use as skills: impeccable (visual sóbrio), design:design-system (padronizar cartões, tabelas e menu) e web-design-guidelines (revisão final).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de ferramentas profissionais (planilhas, terminais, sistemas de bilheteria). Você valoriza densidade, alinhamento e silêncio visual.

2. Tarefa: redesenhar o visual geral do painel para parecer uma ferramenta de trabalho feita sob medida, e não um modelo de painel administrativo.

3. Etapas:
   a) Faça o inventário: menu, barra do topo, cartões, tabelas, selos, botões, abas dos relatórios, formulários e avisos.
   b) Menu: itens em texto com uma linha vermelha fina à esquerda no ativo, sem bloco vermelho; marca no topo em mono; contadores ao lado dos itens (ex.: experimentais de hoje).
   c) Superfícies: troque caixas com borda e raio por separação com espaço e réguas de 1px; raio de 0 a 4px.
   d) Tabelas: densas, linhas zebradas muito sutis, números em mono alinhados à direita, cabeçalho fixo, ações aparecendo na linha ao passar o mouse.
   e) Selos de situação: texto em caixa alta mono com um ponto colorido, não pílulas cheias.
   f) Vermelho só para alerta e ação principal.
   g) Aplique em 3 telas (Hoje, Alunos e Relatórios) e mostre antes e depois.

4. Contexto:
   - Arquivos: admin.html, css/painel/estrutura.css, cartoes.css, tabelas.css, controles.css, relatorios.css e alunos.css.
   - Hoje: menu lateral de 250 px com o item ativo em bloco vermelho cheio; cartões com borda e raio; caixas dentro de caixas.
   - Referências: ferramentas como planilhas e sistemas de bilheteria; Equinox (silêncio visual).

5. Restrições:
   - Sem framework; cores pelos tokens; mesmo padrão em todas as telas; a lógica das telas não muda.
   - Nada de pílula colorida no menu; nada de sombra em tudo; nada de ícone em quadradinho.

6. Objetivo: um painel que a equipe use 8 horas por dia sem cansar e que não pareça gerado.

7. Saída:
   - Inventário e regras do novo sistema.
   - Antes e depois de 3 telas.
   - Lista de mudanças em CSS e recomendação.

8. Revisão antes de entregar:
   - Técnica: todas as telas do painel, inclusive Avaliações e Exercícios; contraste do item ativo; tabelas rolam em 375 px.
   - Anti-IA: conte as pílulas, os raios grandes e as sombras que sobraram.
   - Beleza: o painel parece da mesma marca do site, mas com o "uniforme de trabalho"?
```

### 18. Linha do tempo do dia no painel
```
/superpowers:brainstorming
Use as skills: dataviz (linha do tempo) e supabase (consultas de class_slots, trial_bookings e attendance).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de visualização de dados temporais, como quadros de partidas de aeroporto e trilhas de edição de vídeo.

2. Tarefa: criar uma linha do tempo do dia com aulas da grade, aulas experimentais e movimento de chegadas num só eixo.

3. Etapas:
   a) Liste as fontes: class_slots (aulas do dia), trial_bookings (experimentais), attendance (chegadas e saídas).
   b) Desenhe o eixo horizontal das 6h às 22h com marcas a cada hora em mono e uma linha vertical vermelha fina na hora atual.
   c) Desenhe uma faixa por modalidade com as aulas como blocos finos; as experimentais como marcas sobre a aula.
   d) Desenhe embaixo a curva de pessoas na academia ao longo do dia.
   e) Ao passar o mouse ou tocar, mostre detalhes sem abrir outra tela.
   f) Decida se substitui ou complementa o gráfico de chegadas por hora.
   g) Defina as consultas e o celular (rolagem horizontal ou lista).
   h) Faça o mockup com dados de teste.

4. Contexto:
   - js/admin/dashboard.js tem o gráfico "Chegadas de hoje" e já calcula pico e pessoas por hora.
   - Referências: quadros de partidas, trilhas de edição, Barry's (grade de aulas).

5. Restrições:
   - Sem framework; RLS da equipe continua; cores pelos tokens; sem tabela nova se não for necessário.
   - Nada de gráfico com gradiente ou sombra; nada de legenda com bolinhas coloridas para tudo.

6. Objetivo: ver o dia inteiro num só olhar e saber o que vem a seguir.

7. Saída:
   - Esboço em texto, consultas e mockup HTML.
   - Recomendação sobre substituir ou complementar.

8. Revisão antes de entregar:
   - Técnica: consultas filtradas por data; hora atual certa no fuso local; funciona no celular.
   - Anti-IA: a linha do tempo parece um quadro de partidas e não um gráfico de modelo?
   - Beleza: dá para entender o dia sem ler nenhuma legenda?
```

### 19. Ficha do aluno em painel lateral
```
/superpowers:brainstorming
Use as skills: ui-ux-pro-max (padrão de painel lateral), accessibility (foco e teclado) e supabase-postgres-best-practices (RLS da edição).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de interação de sistemas de atendimento, onde a ficha do cliente abre sem tirar o atendente da fila.

2. Tarefa: abrir a ficha do aluno num painel lateral ao clicar no nome, em qualquer lista, sem trocar de tela.

3. Etapas:
   a) Defina o conteúdo como uma "ficha de tripulante": nome em Bebas, situação do plano em mono, modalidades, data de vencimento, presenças das últimas 8 semanas em uma tira de quadradinhos, avaliação dada.
   b) Defina as ações: renovar, editar dados, editar plano, chamar no WhatsApp com mensagem pronta.
   c) Defina o comportamento: abre pela direita, foco vai para o título, Esc fecha, o foco volta para o nome clicado.
   d) Defina a edição: o que pode ser editado e por quem, com mudança no schema.sql se precisar.
   e) Liste as telas que abrem a ficha (Hoje, Alunos, Relatórios, Experimentais).
   f) Faça o mockup com dados de teste.

4. Contexto:
   - Pendências do CLAUDE.md: perfil individual do aluno e edição de aluno e plano.
   - Tabelas: students, student_plans, attendance, reviews.
   - Referências: sistemas de atendimento e CRMs leves.

5. Restrições:
   - Sem framework; só a equipe edita (RLS); banco só via schema.sql; cores pelos tokens.
   - Nada de avatar genérico com iniciais em círculo colorido; nada de abas com ícones.

6. Objetivo: resolver qualquer dúvida sobre um aluno em menos de 10 segundos sem perder a lista.

7. Saída:
   - Wireframe em texto, regras de edição, mudanças no banco e mockup HTML.
   - Recomendação.

8. Revisão antes de entregar:
   - Técnica: teclado (abre, navega, Esc fecha, foco volta); edição bloqueada para não equipe; funciona em 375 px.
   - Anti-IA: a ficha parece documento e não cartão de perfil de rede social?
   - Beleza: a tira de presenças conta a história do aluno de relance?
```

### 20. Modo recepção
```
/superpowers:brainstorming
Use as skills: ui-ux-pro-max (interface de balcão e tablet), accessibility (letras e alvos grandes) e supabase (check-in/out).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é designer de totens de autoatendimento e de sistemas de bilheteria. Você desenha para dedos apressados e luz forte.

2. Tarefa: criar um modo recepção em tela cheia para o balcão: busca, check-in e check-out com um toque, e a lista de quem está na academia.

3. Etapas:
   a) Liste as ações do balcão em ordem de frequência.
   b) Desenhe a busca como um campo enorme no topo, por nome ou final do telefone, com resultados em linhas grandes.
   c) Desenhe o check-in: um toque, confirmação por 2 segundos com nome e hora em mono, e desfazer.
   d) Desenhe a lista "na academia agora" como um quadro de chegadas: nome, modalidade e hora de entrada.
   e) Mostre avisos discretos na linha do aluno (plano vencido, aniversário).
   f) Defina como entrar e sair do modo sem expor dados.
   g) Faça o mockup para tablet deitado e monitor.

4. Contexto:
   - RPCs student_checkin e student_checkout e tabela attendance já existem.
   - Referências: catracas e totens (Smart Fit), check-in simples (Planet Fitness), quadros de chegada de aeroporto.

5. Restrições:
   - Sem framework; só equipe (RLS); nenhum dado de aluno visível sem login de equipe; alvos de pelo menos 56 px; cores pelos tokens.
   - Nada de botões coloridos diferentes para cada ação; nada de animação longa.

6. Objetivo: check-in em menos de 5 segundos por aluno, sem fila.

7. Saída:
   - Fluxo em texto, mockup HTML e recomendação de tablet fixo ou monitor.

8. Revisão antes de entregar:
   - Técnica: check-in, check-out e desfazer com dados de teste; nada de aluno visível sem login; letras legíveis a 1 metro.
   - Anti-IA: a tela parece um quadro de chegadas e não um aplicativo genérico?
   - Beleza: cronometre 5 check-ins seguidos.
```

### 21. Tela de horários no painel
```
/superpowers:brainstorming
Use as skills: supabase e supabase-postgres-best-practices (schema.sql e RLS) e impeccable (grade semanal).
Antes de começar, leia em docs/prompts-melhorias.md as seções "Direção de arte da Marte" e "Anti-padrões de site feito por IA".

1. Persona: você é arquiteto de banco Postgres e designer de grades de programação, como a de uma emissora de TV ou um quadro de aulas de estúdio.

2. Tarefa: criar uma tela no painel para cadastrar, editar e pausar horários de aula e marcar feriados.

3. Etapas:
   a) Leia class_slots e blocked_dates no schema.sql e liste os campos.
   b) Desenhe a grade semanal: dias em colunas, horas em linhas finas, aulas como blocos estreitos com a modalidade em mono e as vagas.
   c) Desenhe a criação e a edição por clique na grade, com formulário curto ao lado.
   d) Defina a pausa de um horário e o bloqueio de um dia, com aviso de quantas reservas são afetadas.
   e) Defina o que acontece com reservas já feitas (avisar, manter, cancelar com aviso) e registre a decisão.
   f) Liste as mudanças no schema.sql, idempotentes.
   g) Faça o mockup com a grade de exemplo de horarios_exemplo.sql.

4. Contexto:
   - Hoje os horários são cadastrados direto no Supabase ou por horarios_exemplo.sql.
   - Natação e hidroginástica têm duração por faixa etária.
   - Referências: Barry's (grade de aulas), grades de programação de TV.

5. Restrições:
   - Toda mudança de banco vai para supabase/schema.sql, idempotente; só equipe escreve (RLS); sem framework; cores pelos tokens.
   - Nada de calendário genérico com blocos coloridos e cantos redondos.
   - Nunca apagar reserva sem aviso.

6. Objetivo: a equipe mudar a grade em menos de 1 minuto, sem abrir o Supabase.

7. Saída:
   - Grade em texto e mockup HTML.
   - Regras de negócio, mudanças do schema e recomendação sobre reservas.

8. Revisão antes de entregar:
   - Técnica: rode o schema.sql duas vezes; horário pausado some de available_slots; mudar horário avisa as reservas afetadas.
   - Anti-IA: a grade parece programação de TV e não um calendário de modelo pronto?
   - Beleza: a semana inteira cabe em uma tela de 1366 px sem rolagem?
```
