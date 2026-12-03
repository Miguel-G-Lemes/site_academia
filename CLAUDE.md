# Academia Marte — contexto para o Claude

Site institucional + sistema de controle para uma academia de bairro (cliente real).
Detalhes de estrutura e configuração estão no `README.md`; este arquivo guarda o que não está nele.

## Stack e regras gerais
- HTML, CSS e JavaScript puros, **sem build, sem framework e sem npm**. Scripts carregados por `<script>` em ordem, variáveis globais (ex.: `sb` em `js/supabase-client.js`).
- Endereços das páginas e regras de navegação: `js/rotas.js` (`PAGINAS`, `ehHome`...). Página pública nova entra na regex de `ehHome`.
- Bibliotecas só por CDN: `@supabase/supabase-js@2.45.4` e `chart.js@4.4.1` (painel).
- Back-end: **Supabase** (Auth, Postgres com RLS, Storage, Realtime). `config.js` só pode ter a chave publicável (anon), nunca a service_role.
- Tudo em **português**: textos, nomes de arquivos, CSS e funções JS. Tabelas e funções SQL estão em inglês (`students`, `book_trial`...).
- Um arquivo por assunto: CSS em `css/site/`, `css/painel/`, `css/componentes/`; JS em `js/home/`, `js/assinante/`, `js/admin/`, `js/layout/`. Cores e medidas só via variáveis de `css/tokens.css`.
- Rodar localmente: o projeto fica em `C:\xampp\htdocs\projeto_academia` (XAMPP → `http://localhost/projeto_academia/`) ou `npx serve .`.
- Todos os relatórios (respostas e textos que eu escrever para você): usar sempre o mínimo de tokens e a skill `caveman`.

## Palavra-chave "modo marte"
- Sempre use a skill `caveman` neste projeto: respostas curtas, sem relatórios grandes.
- Quando o usuário escrever `modo marte` (ou `/modo-marte`), rode a skill `modo-marte` (`.claude/skills/modo-marte/SKILL.md`): ela chama caveman, frontend-design, ui-ux-pro-max, blueprint-studio:style-gym e blueprint-studio:asset-generator para a tarefa pedida.

## Páginas
| Página | Para quem | Scripts principais |
|---|---|---|
| `index.html` (vitrine) | público | hero, resumos (`js/home/resumos.js`), contato, JSON-LD (`js/home/dados-estruturados.js`); links antigos `#agendar` etc. redirecionam (`js/home/links-antigos.js`) |
| `aula-experimental.html`, `modalidades.html`, `planos.html` | público | `js/agendamento.js` (aceita `?modalidade=`), `js/modalidades.js` (âncora `#id` abre a modalidade), cartões de planos; perguntas por página (`paginas` em `PERGUNTAS`) |
| `nos-conheca.html` (com "Como é treinar" em `#estrutura`), `404.html` | público | layout comum |
| `musculacao.html`, `aerobico.html`, `natacao.html`, `danca.html`, `pilates.html`, `hidroginastica.html` | público | uma página por modalidade (SEO local); texto e ordem dos blocos no HTML; `js/modalidade.js` lê a grade de `class_slots` e monta faixa etária (natação e hidro), limite da turma, JSON-LD e esconde os blocos `data-preencher`; regras puras em `js/modalidade-grade-calculo.js`; CSS em `css/site/modalidade.css`; arquivos em `PAGINAS_MODALIDADE` (`rotas.js`) |
| `reserva-confirmada.html` | quem acabou de reservar a aula experimental | `js/reserva.js` monta o bilhete (código, astronauta `embarque`, o que levar, como chegar, .ics, WhatsApp) com o que `js/agendamento.js` guarda no `sessionStorage`; regras em `js/reserva-calculo.js`; `noindex`, fora do sitemap; `OQUE_LEVAR` e `CONTATO.referencia` em `dados-site.js` são provisórios |
| `meus-bilhetes.html` | quem já reservou aula experimental neste aparelho | botão "Meus bilhetes" no menu do cabeçalho (`js/layout/cabecalho.js`); `js/meus-bilhetes.js` lista as reservas do `localStorage` (`marte.reservas`, até 10, aulas passadas por 30 dias); sem reserva mostra o estado vazio de `js/bilhete.js`; o desenho do bilhete é compartilhado com `reserva-confirmada.html` (`js/bilhete.js`); `noindex`, fora do sitemap |
| `quiz.html` | público (em dúvida) | `js/quiz.js` (as 4 perguntas numa página só (radios, todas obrigatórias) e painel de sugestão que muda sozinho, com aviso de que é só uma sugestão) + `js/quiz-calculo.js` (pontos, desempate por aula mais cedo, frase do motivo, testado em `testes/quiz.test.js`); resultado chama `available_slots` (faixa adulto, 7 dias) e leva a `aula-experimental.html?modalidade=`; não grava resposta; links "Em dúvida?" na home e em `modalidades.html`; barra vermelha do celular escondida; `docs/mockups/quiz.html` mostra o layout atual (estado vazio e com sugestão), design em `docs/superpowers/specs/` |
| `assinar.html` | público | `js/assinatura.js` — **pagamento SIMULADO**, cria o aluno e o plano |
| `aluno.html` | qualquer pessoa com conta | `js/aluno.js` — cria conta, vê o próprio plano |
| `assinante.html` | aluno com plano ativo | `js/assinante/*`: acesso, presença (check-in/out), tempo, timer, exercícios, ficha de treino, avaliação |
| `admin.html` | equipe (`staff`) | `js/admin/*`: Hoje (`dashboard.js`), experimentais, alunos, Relatórios em duas abas: Frequência (`relatorios.js` + `relatorios-calculo.js`, Chart.js) e Alunos e planos (`relatorios-alunos.js` + `relatorios-alunos-calculo.js`: filtros, indicadores, tabela ordenável e paginada, CSV), Avaliações (`avaliacoes.js`), exercícios |
| `redefinir-senha.html` | todos | `js/redefinir-senha.js` |

## Banco (`supabase/schema.sql`)
- O arquivo é **idempotente** (pode ser rodado de novo inteiro). Toda mudança de banco deve ir para ele, nunca só no painel do Supabase.
- Tabelas: `modalities`, `staff`, `class_slots`, `blocked_dates`, `students`, `student_plans`, `trial_bookings`, `attendance`, `absences`, `profiles`, `exercises`, `workout_sheets`, `workout_items`, `reviews` (avaliação do assinante, 1 por aluno).
- Helpers em schema `private`: `is_staff()`, `my_student_id()`, `is_subscriber()`, `my_modalities()`.
- RPCs públicas: `available_slots`, `book_trial`, `convert_to_student`, `link_student`, `subscribe_plan`, `student_checkin`, `student_checkout`, `cancel_my_plan`.
- RLS: equipe tem acesso total (`staff_all`); aluno só lê os próprios dados; assinante lê todos os exercícios ativos (filtra por modalidade na tela) e edita a própria ficha.
- Storage: bucket privado `exercicios` (50 MB). Realtime ligado em `trial_bookings` (avisos de reserva no painel).

## Decisões de produto e marca
- **Direção de arte: `DESIGN.md` (raiz) é a base de toda mudança visual.** Ler antes de mexer em qualquer tela e passar a "Revisão antes de entregar". Itens listados lá como "ainda tem destes padrões" devem ser corrigidos ao tocar na tela.
- Marca: Academia Marte, logo de astronauta, visual escuro premium (preto, grafite e vermelho), fontes Bebas Neue (títulos) e Inter (texto).
- Cabeçalho fixo, controlado por `--topo-posicao` em `css/tokens.css`.
- Tema claro opcional: botão sol/lua no topo (`js/tema.js` no `<head>` de toda página pública, cores em `css/site/tema.css`). Escuro é o padrão; topo, hero, faixa de diferenciais e rodapé ficam escuros nos dois temas. Página pública nova precisa carregar `js/tema.js`.
- Astronauta mascote: SVG em linha de `js/astronautas.js` (`astronautaHtml(pose)`; poses acenando/rodapé, celular/home, flutuando/404, cadeado/área bloqueada, espiando/listas vazias). Roupa pelas variáveis `--astro-*`: branca no escuro, preta no claro. O logo do topo é outro desenho (`#logo` em `icones.js`).
- 6 modalidades, todas com aula experimental. Natação e hidroginástica: 45 min para criança e idoso, 60 min para adulto. As outras têm duração livre.
- Plano mensal ou anual, sempre com pelo menos 1 modalidade (garantido no banco por `private.exigir_modalidade`).
- Níveis de acesso: visitante → aluno (conta sem matrícula obrigatória) → assinante (plano ativo) → equipe (`staff`).

## Já pronto
- Site: hero, modalidades em grade, números, depoimentos, planos, agendamento em passos, FAQ, contato, "Nos conheça", 404, WhatsApp flutuante e barra do celular.
- Agendamento da aula experimental com horários e vagas, e botão para preencher os dados de quem já está logado.
- Assinatura com valores de exemplo; plano repetido é apagado; o aluno pode cancelar o próprio plano.
- Contas: login do aluno, "Esqueci minha senha", menu com o nome e pop-up de saída.
- Área do assinante: presença (chegada/saída), tempo na academia, timer, exercícios das modalidades do plano, ficha montada pelo aluno e avaliação da academia (0 a 5 estrelas, meia em meia, com comentário).
- Painel da equipe: tela Hoje (quem está na academia, chegadas por hora, experimentais, planos vencendo, alunos ativos por modalidade com clique para ver a lista — `modalidades-ativas.js`), alunos, planos, experimentais, Relatórios por dia/mês (pico, mapa de calor, captação por modalidade, planilha CSV; aba "Alunos e planos" com filtros de período, modalidades, situação e mensalidade), avaliações dos assinantes (média, notas, comentários), exercícios e aviso em tempo real de novas reservas.
- Home redesenhada (nov/2026): faixa "aberta agora", modalidades em lista com foto, "Como é treinar na Marte", depoimentos e números só aparecem quando reais.
- Home vitrine (nov/2026): agenda rápida sob o hero, modalidades em cartões (foto + "Ver detalhes" e "Agendar aula"), faixa de diferenciais, área do aluno e chamada de planos (~5.300 px no celular, era 10.134); aula experimental, modalidades e planos em páginas próprias; sitemap.xml e robots.txt.
- Tela Alunos do painel: filtro por várias modalidades: mostra só quem faz todas as marcadas ao mesmo tempo, regras em `js/admin/alunos-filtro.js`; considera todos os planos em vigor do aluno.
- Lista "Meus bilhetes" (dez/2026): reservas guardadas no aparelho (`js/agendamento.js` grava com `adicionarReserva`), sem banco; só a próxima aula leva o astronauta `embarque` e o botão vermelho.
- Celular (dez/2026): topo de uma linha (55 px: logo "MARTE", conta, menu); menu em tela cheia só com texto em Bebas (foco preso, Esc fecha, resto da página `inert`); barra de baixo com "Aula experimental" (único vermelho) + WhatsApp escuro, some ao rolar para baixo (`ligarBarraRolagem` em `js/layout/flutuantes.js`). O WhatsApp flutuante só existe na tela larga (>860 px).
- Testes: `node --test testes/*.test.js` (relatórios, rotas, filtro de alunos, grade e HTML das páginas de modalidade, reserva e .ics, pose do astronauta). Node instalado em `C:/Program Files/nodejs`.

## Pendências (situação em nov/2026, ao migrar de conta)
- **Testar o banco de verdade**: o último erro de SQL foi corrigido, mas o `schema.sql` ainda precisa ser rodado de novo no Supabase e o fluxo todo testado.
- Não há tabela de pagamentos nem "funcionário responsável": no relatório, "mensalidade em dia/pendente" sai dos planos (`relatorios-alunos-calculo.js`).
- Pagamento só simulado: falta gateway real com confirmação no servidor (webhook / Edge Function — nunca confiar no navegador).
- Conteúdo de exemplo a trocar: preços dos planos, depoimentos, FAQ, história, contatos, redes sociais (`js/dados-site.js`, `js/planos.js`) e fotos de natação e pilates.
- A foto do topo (`assets/hero.jpg`) está em baixa resolução.
- Falta tela no painel para cadastrar horários (hoje é direto no Supabase / `horarios_exemplo.sql`).
- Faltam telas de justificativa de faltas, perfil individual do aluno e edição de aluno/plano.
- Bug relatado de sobreposição no bloco "Aula experimental": não reproduzido; pedir print ao usuário se voltar.
- Páginas de modalidade: trocar `{bairro}` no `<title>` e na descrição das seis páginas; preencher professor, temperatura da água, raias, aparelhos e estilos (blocos `data-preencher`) e depois pôr `PREENCHER_VISIVEL = false` em `dados-site.js`; confirmar com a academia a "linha do tempo" de cada aula (marcada como modelo).
- `sitemap.xml` e `robots.txt` usam `https://SEU-DOMINIO`; o JSON-LD da home usa o endereço de exemplo de `dados-site.js`. Trocar ao publicar.
- Confirmação de reserva por e-mail, domínio e publicação em hospedagem ainda não feitos.
