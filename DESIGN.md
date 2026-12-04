# Direção de arte — Academia Marte

Vale para **toda mudança visual** do projeto: site público, área do aluno, área do assinante e painel da equipe.
As regras técnicas (tokens, arquivos, sem framework) estão no `CLAUDE.md`. Este arquivo diz **como o site deve parecer**.

---

## Ideia central

**Revista de esporte impressa encontra diário de bordo de missão espacial.**
É o contrário de um site montado com blocos prontos. Cada tela tem que parecer desenhada para a Marte, e para nenhuma outra academia.

## As 8 regras

1. **Fotografia documental, não de banco.** Pessoas reais suando, luz dura de academia, granulado leve, cor um pouco lavada (`--filtro-foto`). Quando couber, a foto ganha legenda curta em fonte mono, como numa revista: `FIG. 03 — Piscina, 7h12`.

2. **Tipografia como imagem.** Três vozes, cada uma com seu papel:
   - Bebas Neue gigante e apertada nos títulos de impacto. Pode ser cortada pela borda da tela ou passar por trás de uma foto.
   - Inter em todo o texto corrido.
   - Uma fonte mono (ainda a escolher: JetBrains Mono, IBM Plex Mono ou Space Mono) para números, horários, preços e rótulos pequenos em caixa alta com espaçamento largo.
   Bebas não deve ser usada em texto pequeno nem em tudo.

3. **Vermelho é a marca: forte em poucos lugares, nunca espalhado.** O que dá cara de IA não é ter muito vermelho, é ter vermelho salpicado igual em tudo (selos, bordas, ícones, brilhos). A Marte usa o vermelho de dois jeitos, e só esses:
   - **Vermelho de marca (grande e corajoso):** um "momento vermelho" por página. Pode ser uma faixa ou seção inteira em vermelho cheio com tipografia gigante, uma foto com luz vermelha de ambiente (como uma sala de aula escura iluminada de vermelho), o número mais importante da tela ou o logo. É ali que a marca grita.
   - **Vermelho de interface (pouco e preciso):** a ação principal, o "agora" (aberta, hora atual, item ativo) e o alerta. No máximo um botão vermelho visível por vez no celular.
   Fora desses dois usos, o vermelho não entra: nada de borda vermelha decorativa, selo vermelho, ícone vermelho em lista ou brilho vermelho atrás de elementos. Quanto menos vermelho espalhado, mais forte fica o momento vermelho.

4. **Grade assimétrica e ritmo variado.** Seções de alturas e larguras diferentes. Texto alinhado à esquerda, não centralizado. Uma seção apertada e densa seguida de uma aberta. Pelo menos um elemento por página que "quebra" a grade de propósito (uma foto que sangra, um número que invade a margem).

5. **Linhas finas em vez de caixas.** Réguas de 1px, marcas de canto, numeração `01 / 06`, horários e marcações de tempo, como num painel de missão. Pouco raio nos elementos estruturais (0 a 4px). Raio maior só em botões e campos, sempre o mesmo.

6. **Movimento com motivo.** Só se move o que informa algo: o "agora", um passo concluído, um número que mudou, a troca de tema. Nada de tudo aparecendo com fade ao rolar. Sempre respeitar `prefers-reduced-motion`.

7. **Texto com voz de academia de bairro.** Frases curtas, concretas e verificáveis ("Turmas de até 8 na natação", "O professor corrige a sua postura"). Teste: se a frase serve para qualquer academia do Brasil, reescreva com um dado da Marte.

8. **O astronauta é personagem, não enfeite.** O mascote (`js/astronautas.js`) tem uma pose por lugar, e nenhuma se repete:
   - acenando: rodapé
   - celular: área do aluno na home
   - flutuando: página 404
   - cadeado: área do assinante bloqueada
   - espiando: listas vazias
   - embarque: reserva confirmada (só em `reserva-confirmada.html`): uma mão levantada e o bilhete na outra; em `meus-bilhetes.html` só o primeiro bilhete (a próxima aula) leva a pose
   Pose nova só entra para um momento de emoção (ex.: reserva confirmada, primeiro check-in, plano renovado) e deve ser registrada nesta lista e no comentário de `astronautas.js`. Nunca usar o astronauta só para preencher uma seção. O logo do topo é outro desenho (`#logo` em `icones.js`).

## Os dois temas

- **Escuro é o padrão** e é onde a marca nasce: preto, grafite e vermelho.
- **O tema claro é opcional** (`js/tema.js`, cores em `css/site/tema.css`). Topo, hero, faixa de diferenciais e rodapé ficam escuros nos dois temas.
- Toda regra acima vale nos dois temas. No claro, o vermelho continua sendo só sinal e as réguas finas continuam no lugar das caixas.
- Toda tela nova é conferida nos dois temas antes de entregar.

## Cartões: quando pode

Cartões são permitidos quando cada um tem **foto e uma ação própria** (ex.: os cartões de modalidade da home, com foto, "Ver detalhes" e "Agendar aula"). Mesmo assim, varie: tamanhos diferentes, um destaque, foto que sangra.
Proibido é o cartão genérico de "ícone + título + duas linhas", repetido em grade.

---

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
  - **Exceção aprovada:** o painel da sugestão do quiz (`css/site/quiz.css`, `.quiz-painel__corpo`) usa vidro (desfoque sobre a foto da modalidade, vermelho translúcido). Não vale para mais nenhum lugar sem nova aprovação.
- O mesmo raio grande (12 a 18px) em tudo; sombras difusas em tudo.
- Ícones genéricos de biblioteca em todo título; emojis como ícone.
- Texto em gradiente.
- Avatar circular com 5 estrelas em todo depoimento.

**Movimento**
- Fade-in e subida ao rolar em todos os elementos.
- Contadores animados ("+1.000 alunos").
- Hover que só aumenta escala e sombra.

**Texto**
- "Transforme sua vida", "Desbloqueie seu potencial", "Comece sua jornada", "Leve seu treino ao próximo nível", "Comece hoje a sua evolução".
- Trios de adjetivos ("moderno, completo e acolhedor").
- Construções "não é só X, é Y" e "sem X, sem Y, sem Z".
- Números, depoimentos ou anos de história inventados.

## O que o site ainda tem destes padrões (verificado em 26/nov/2026)

- `--raio: 18px` e `--raio-pequeno: 12px` em `css/tokens.css`, usados em quase todos os blocos.
- O token `--brilho` (sombra avermelhada) e fundos com `radial-gradient` em vários arquivos, entre eles `css/site/assinatura.css`, `css/painel/entrada.css` e `css/aluno.css`. Conferir caso a caso.
- O selo "Menor valor por mês" no cartão de plano (`js/home/cartoes-planos.js`).
- O título "Comece hoje a sua evolução" em `assinar.html`.
- O painel com cartões de KPI iguais na tela Hoje e o item ativo do menu em bloco vermelho cheio (`css/painel/estrutura.css`).

Ao mexer em uma dessas telas, corrija o padrão junto. Quando um item for resolvido, tire-o desta lista.

---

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

## Revisão antes de entregar qualquer mudança visual

1. **Técnica:** testar em 375 px e 1366 px, nos dois temas; console sem erros; contraste AA; navegação por teclado.
2. **Anti-IA:** passar a lista de anti-padrões item por item. Se algum aparecer, corrigir antes de entregar.
3. **Beleza:**
   - Existe um momento vermelho forte na página, e o resto do vermelho é só ação, "agora" ou alerta?
   - Sobrou vermelho salpicado (borda, selo, ícone, brilho)? Se sim, tire.
   - As seções têm ritmos diferentes?
   - Tapando o logo, ainda dá para saber que é a Marte?
4. **Texto:** cada frase passa no teste "serve para qualquer academia?". Nada inventado.
