# Página de confirmação da reserva — design

Data: 2026-12-02 · Tamanho: projeto médio (1 página nova, 3 JS, 1 CSS, 1 pose nova do astronauta).

## Intenção
Depois de reservar a aula experimental, a pessoa vê o "bilhete da primeira missão". Ele é o primeiro momento emocional da marca. O bilhete deve reduzir faltas e chegadas despreparadas, e deve dar vontade de tirar print.

## Objetivos
- Bilhete com nome, modalidade, dia, hora, duração e código curto em mono, com marcas de canto e linha picotada.
- Astronauta numa pose nova, pequena, no canto do bilhete.
- "O que levar" por modalidade, marcado como provisório.
- Como chegar, com mapa e ponto de referência, provisórios.
- Botão "Adicionar à agenda" (.ics gerado no navegador).
- Botão de WhatsApp da recepção com mensagem pronta e curta.
- Mockup em 375 px e 1366 px, nos dois temas.

## Fora do escopo
- E-mail de confirmação, cancelamento e remarcação.
- Reabrir o bilhete por link depois.
- Função nova no banco.
- Mapa interativo ou embutido.

## Anti-objetivos (falha mesmo que "funcione")
- Confete, "🎉 Parabéns!", check verde gigante animado.
- Texto que serve para qualquer academia.
- "O que levar" que pareça exigência da academia.
- Dado pessoal na URL.
- Astronauta em mais de um lugar da página, ou só como enfeite.

## Abordagem (escolhida pelo usuário: A)
Página própria `reserva-confirmada.html`. Depois do `book_trial`, `js/agendamento.js` grava a reserva no `sessionStorage` e redireciona. A modal `mostrarBilhete()` e o CSS `bilhete__*` antigo são removidos.
Descartadas:
- **B** (manter a modal): estreita, pouco espaço, ruim para print.
- **C** (ler do Supabase pelo `id` na URL): exige função nova no banco, e o `id` na URL funciona como link de acesso.

## Decisões
**Dados.** `book_trial` devolve `id`, `modality`, `date`, `time`, `duration`. O nome vem do formulário (o RPC não devolve). O `sessionStorage` guarda: `id`, `modality`, `modalityId`, `date`, `time`, `duration`, `nome`. Código do bilhete = `MRT-` + 6 primeiros caracteres hexadecimais do `id`, em caixa alta (ex.: `MRT-A3F9K2`). Sem reserva no `sessionStorage`: tela "Não achamos sua reserva" com WhatsApp e link para a aula experimental, sem astronauta.

**Bilhete (mobile e desktop).**
- Corpo: rótulo mono `AULA EXPERIMENTAL · MISSÃO 01`, modalidade em Bebas grande, depois Dia / Hora / Duração em mono.
- Marcas de canto de 1 px nas quatro pontas. Raio 0 a 4 px.
- Linha picotada (tracejada) separa o corpo do canhoto.
- Canhoto: o "momento vermelho" da página, em vermelho cheio, com o código em mono grande e `GUARDE ESTE CÓDIGO`.
- Astronauta no canto superior direito do corpo, perto de 88 px.
- Mobile: bilhete em coluna, canhoto embaixo. Desktop: bilhete horizontal, canhoto à direita, com a coluna "o que levar" e "como chegar" ao lado, em grade assimétrica.
- Nome da pessoa em linha mono pequena (`PASSAGEIRO: ...`) para o print ter identidade.

**Astronauta.** Pose nova `embarque` em `js/astronautas.js`: uma mão levantada e a outra segurando um canhoto. Usada só nesta página. Registrar em `DESIGN.md` (lista de poses) e no comentário de `astronautas.js`, como o próprio `DESIGN.md` manda.

**Botões.** "Adicionar à agenda" é o único botão vermelho. WhatsApp fica em contorno. Máximo de um botão vermelho visível por vez no celular.

**.ics.** Gerado no navegador (`Blob` + download), arquivo `aula-experimental-marte.ics`. Quebras de linha `CRLF`. Contém um `VTIMEZONE` de `America/Sao_Paulo` (sem horário de verão, UTC−03:00), `DTSTART` e `DTEND` com `TZID`, `UID` = `id` da reserva + `@academiamarte`, `DTSTAMP` em UTC, `SUMMARY`, `LOCATION` (de `CONTATO.endereco`), `DESCRIPTION` curta com o código, e até três `VALARM`: 1 semana antes, 1 dia antes e 1 hora antes (`TRIGGER:-P7D`, `-P1D`, `-PT1H`). Só entra o lembrete que ainda está no futuro quando a pessoa baixa o arquivo: aula daqui a 3 dias sem o de 1 semana; aula daqui a 5 horas só com o de 1 hora. Decisão minha: a conta usa a hora do navegador contra o horário da aula em `America/Sao_Paulo`, e fica em `js/reserva-calculo.js` com teste. Linhas com mais de 75 octetos são dobradas. Regras puras em `js/reserva-calculo.js`, com teste em `testes/`.

**WhatsApp.** Link `https://wa.me/{CONTATO.whatsapp}?text=...`, texto codificado. Mensagem: `Olá! Tenho aula experimental de {modalidade} em {dd/mm} às {hh:mm}. Código {MRT-XXXXXX}.` Sem telefone nem e-mail da pessoa na mensagem.

**Como chegar.** Endereço e ponto de referência vêm de `CONTATO` em `js/dados-site.js` (campo novo `referencia`), com valor de exemplo e a etiqueta `PROVISÓRIO`. Mapa esquemático em SVG de linhas finas, com a etiqueta `ENDEREÇO PROVISÓRIO`. Link "Abrir no mapa" para `https://www.google.com/maps/search/?api=1&query={endereço}` (escape feito no navegador).

**O que levar.** Bloco por modalidade, com a etiqueta `PROVISÓRIO · A ACADEMIA CONFIRMA`. Tom: sugestão, não regra. Todo item vem com "se tiver" ou "costuma ajudar". Textos:
- Musculação: toalha pequena, garrafa de água, tênis fechado.
- Aeróbico: garrafa de água, tênis com amortecimento, toalha pequena.
- Natação: touca, óculos, roupa de banho, toalha. Chinelo para o vestiário.
- Hidroginástica: roupa de banho, toalha, chinelo. Touca, se tiver.
- Dança: roupa que deixa mexer, garrafa de água, tênis ou meia, conforme o estilo.
- Pilates: roupa confortável, meia (se tiver), garrafa de água.
- Linha comum a todas, fora da etiqueta provisória: `Chegue 10 minutos antes.` (já existe no site).

**Textos dos blocos (pt-BR).**
- Título: modalidade em Bebas. Linha mono acima: `AULA EXPERIMENTAL · MISSÃO 01`.
- Acima do canhoto: `Sua vaga está reservada.`
- Sob o bilhete: `Tire um print. O código é o que você diz na recepção.`
- Antes de "O que levar": `Sugestão por modalidade. A recepção confirma.`
- Estado vazio: `Não achamos sua reserva neste aparelho.` + `Se você acabou de reservar, chame a recepção com o seu nome e o horário.`
- Nada de "Parabéns", "Transforme", "jornada" ou trio de adjetivos.

**Obrigatório × opcional.**
- Obrigatório: bilhete (dados + código), .ics, WhatsApp, aviso "Chegue 10 minutos antes", estado sem reserva, `noindex`.
- Opcional (já incluídos, mas cortáveis): astronauta, mapa esquemático, "o que levar", lembrete de 1 semana no .ics.

## Arquivos
- Novo: `reserva-confirmada.html`, `js/reserva.js`, `js/reserva-calculo.js`, `css/site/reserva.css`, `testes/reserva-calculo.test.js`.
- Editados: `js/agendamento.js` (grava e redireciona; remove `mostrarBilhete`), `css/site/experimental.css` (remove `bilhete__*`), `js/astronautas.js` (pose `embarque`), `js/dados-site.js` (`CONTATO.referencia`), `js/rotas.js` (`PAGINAS`, `ehHome`), `DESIGN.md` (lista de poses), `CLAUDE.md` (tabela de páginas).
- A página carrega `js/tema.js` no `<head>`, cabeçalho e rodapé comuns, `<meta name="robots" content="noindex">`, e fica fora do `sitemap.xml`.

## O que fica para quem constrói
Desenho exato da pose `embarque`, medidas e espaçamentos, SVG do mapa esquemático, nomes de classes CSS, ordem dos blocos no desktop, alvo de toque e foco por teclado. Contraste AA nos dois temas.

## Revisão antes de entregar
1. Técnica: 375 px e 1366 px, claro e escuro, console sem erros. Testes do `.ics` (CRLF, dobra de linha, fuso, escape de vírgula e ponto e vírgula) passam. Abre no Google Agenda, iPhone e Outlook: conferir à mão se possível, senão avisar que não foi testado.
2. Anti-IA: lista do `DESIGN.md` item por item. Um só momento vermelho (o canhoto) e um só botão vermelho.
3. Beleza: tirar print do bilhete em 375 px e avaliar.
4. Texto: cada frase passa no teste "serve para qualquer academia?".
