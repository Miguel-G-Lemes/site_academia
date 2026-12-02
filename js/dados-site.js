/* Conteúdo do site: troque aqui os números, depoimentos, perguntas, horários e dados de contato.
   Itens com "exemplo: true" NÃO aparecem no site. Ao trocar por dados reais, apague o "exemplo: true". */

const CONTATO = {
  telefone: '(00) 00000-0000',
  telefoneLink: '+5500000000000',
  email: 'contato@academiamarte.com.br',
  whatsapp: '5500000000000',                       // só números, com código do país
  mensagemWhatsapp: 'Olá! Gostaria de saber mais sobre a Academia Marte.',
  endereco: 'Rua Exemplo, 123, Bairro, Cidade/UF',
  referencia: 'Em frente à praça (exemplo, trocar pelo ponto de referência real)',
  horarios: ['Segunda a sexta, das 6h às 22h', 'Sábado, das 8h às 14h'],
  redes: { instagram: 'https://www.instagram.com/', facebook: 'https://www.facebook.com/' },
};

// Horário de funcionamento por dia da semana (0 = domingo ... 6 = sábado). null = fechado.
// Usado no aviso "Aberta agora" do topo da página. Mantenha igual ao texto de CONTATO.horarios.
const FUNCIONAMENTO = {
  0: null,
  1: ['06:00', '22:00'],
  2: ['06:00', '22:00'],
  3: ['06:00', '22:00'],
  4: ['06:00', '22:00'],
  5: ['06:00', '22:00'],
  6: ['08:00', '14:00'],
};

// Números da academia (valor, texto antes do número e legenda). Só aparecem os que não são exemplo.
const NUMEROS = [
  { valor: 1200, prefixo: '+', rotulo: 'alunos treinando com a gente', exemplo: true },
  { valor: 6, prefixo: '', rotulo: 'modalidades no mesmo endereço' },
  { valor: 15, prefixo: '', rotulo: 'anos no bairro', exemplo: true },
];

// Depoimentos. Para usar foto, informe o caminho em "foto" (ex.: 'assets/camila.jpg').
// Use só depoimentos reais, com autorização do aluno. Sem nenhum real, a seção fica escondida.
const DEPOIMENTOS = [
  { nome: 'Camila R.', foto: '', modalidade: 'Musculação', frase: 'Comecei pela aula experimental e, no mesmo mês, já tinha trocado a rotina inteira. A equipe acompanha de verdade.', exemplo: true },
  { nome: 'Roberto A.', foto: '', modalidade: 'Hidroginástica', frase: 'Faço hidroginástica e musculação. As turmas são pequenas e eu nunca fico perdido nos treinos.', exemplo: true },
  { nome: 'Juliana M.', foto: '', modalidade: 'Pilates', frase: 'O pilates mudou minha postura e meu humor. Ambiente limpo, climatizado e professores atentos.', exemplo: true },
];

// Páginas de modalidade: true mostra os espaços "A PREENCHER" (professor, água, aparelhos...). Troque para false ao publicar.
const PREENCHER_VISIVEL = true;

const PERGUNTAS = [
  { pergunta: 'Preciso ser aluno para fazer a aula experimental?', resposta: 'Não. Escolha a modalidade, o dia e o horário e preencha seus dados. Todas as seis modalidades têm aula experimental.', paginas: ['aula'] },
  { pergunta: 'Quanto tempo duram as aulas de natação e hidroginástica?', resposta: 'Adultos têm aula de 60 minutos. Crianças e idosos têm aulas de até 45 minutos. O site mostra só os horários da faixa etária escolhida.', paginas: ['aula'] },
  { pergunta: 'Posso treinar mais de uma modalidade?', resposta: 'Sim. Ao assinar, marque todas as modalidades que quiser praticar.', paginas: ['planos'] },
  { pergunta: 'Qual a diferença entre o plano mensal e o anual?', resposta: 'O mensal é pago mês a mês e pode ser cancelado quando você quiser. O anual tem o menor valor por mês, para quem já decidiu treinar o ano todo.', paginas: ['planos'] },
  { pergunta: 'Como acompanho meu plano e minhas presenças?', resposta: 'Crie sua conta na Área do aluno com o mesmo e-mail da assinatura. Lá você vê o plano, o vencimento e as presenças.', paginas: ['planos'] },
  { pergunta: 'Minha dúvida não está aqui. E agora?', resposta: 'Chame a gente no WhatsApp ou ligue. Os contatos estão no fim da página.', paginas: ['aula', 'planos'] },
];

// O que levar na aula experimental, por modalidade (id do banco). SUGESTÃO provisória: a academia confirma.
// Nunca escrever como exigência. A página mostra a etiqueta PROVISÓRIO enquanto isto não for confirmado.
const OQUE_LEVAR = {
  musculacao: { levar: ['Toalha pequena', 'Garrafa de água', 'Tênis fechado'] },
  aerobico: { levar: ['Garrafa de água', 'Tênis com amortecimento', 'Toalha pequena'] },
  natacao: { levar: ['Touca', 'Óculos de natação', 'Roupa de banho', 'Toalha', 'Chinelo para o vestiário'] },
  hidro: { levar: ['Roupa de banho', 'Toalha', 'Chinelo para o vestiário', 'Touca, se tiver'] },
  danca: { levar: ['Roupa que deixe você se mexer', 'Garrafa de água', 'Tênis ou meia, conforme o estilo'] },
  pilates: { levar: ['Roupa confortável', 'Meia, se tiver', 'Garrafa de água'] },
};

const reais = (lista) => lista.filter((item) => !item.exemplo);

if (typeof module !== 'undefined') module.exports = { CONTATO, OQUE_LEVAR };
