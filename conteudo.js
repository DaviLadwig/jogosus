/* Conteúdo demonstrativo: substitua/expanda após validação pela equipe municipal. */
window.CONTENT = {
  places: [
    { id: 'ubsR', name: 'UBS rural', color: '#339b78', x: 2, y: 1, w: 2, d: 2, door: [3, 3], kind: 'clinic' },
    { id: 'ubs', name: 'UBS da sede', color: '#259b87', x: 5, y: 4, w: 2, d: 2, door: [5, 3], kind: 'clinic' },
    { id: 'school', name: 'Escola', color: '#d2a34e', x: 10, y: 1, w: 3, d: 2, door: [11, 3], kind: 'school' },
    { id: 'caps', name: 'CAPS', color: '#9277ad', x: 10, y: 5, w: 2, d: 2, door: [9, 6], kind: 'caps' },
    { id: 'hospital', name: 'Hospital', color: '#4386b0', x: 14, y: 4, w: 3, d: 3, door: [13, 5], kind: 'hospital' },
    { id: 'pharmacy', name: 'Farmácia municipal', color: '#d88f57', x: 5, y: 9, w: 2, d: 2, door: [5, 8], kind: 'pharmacy' },
    { id: 'regulation', name: 'Regulação', color: '#557e98', x: 10, y: 9, w: 2, d: 2, door: [9, 9], kind: 'office' },
    { id: 'samu', name: 'Base SAMU', color: '#d46c51', x: 14, y: 9, w: 3, d: 2, door: [13, 10], kind: 'samu' },
    { id: 'home', name: 'Sua casa', color: '#bf794b', x: 1, y: 5, w: 2, d: 2, door: [3, 6], kind: 'house' }
  ],
  missions: [
    { title: 'Carteira de vacinação', zone: 'Zona rural', start: 'home', question: 'A família de Ana mora no território da UBS rural e quer conferir a caderneta de vacinação da criança. Qual serviço de referência deve procurar para orientação?', target: 'ubsR', explanation: 'A equipe da atenção primária acompanha a vacinação e orienta sobre as doses indicadas e onde estão disponíveis.' },
    { title: 'Cuidado contínuo', zone: 'Zona urbana', start: 'home', question: 'Paulo mora na sede e foi orientado pela sua equipe de Saúde da Família a retornar para acompanhamento de uma condição crônica. Qual ponto da rede ele procura?', target: 'ubs', explanation: 'A UBS de referência acompanha a pessoa ao longo do tempo e ajuda a coordenar o cuidado com os demais serviços.' },
    { title: 'Apoio em saúde mental', zone: 'Rede psicossocial', start: 'ubs', question: 'A equipe da UBS orientou Rosa a procurar um serviço especializado da rede psicossocial. Qual equipamento representa esse cuidado na cidade?', target: 'caps', explanation: 'O CAPS integra a rede de atenção psicossocial, articula o cuidado e oferece acompanhamento especializado conforme as necessidades.' },
    { title: 'Assistência farmacêutica', zone: 'Rede municipal', start: 'ubs', question: 'Após consulta, o profissional orientou que um medicamento do programa municipal está disponível na farmácia municipal. Onde João deve se informar sobre a retirada?', target: 'pharmacy', explanation: 'A assistência farmacêutica apoia o acesso aos medicamentos, seguindo a lista, os documentos e os fluxos locais.' },
    { title: 'Acesso especializado', zone: 'Rede de atenção', start: 'ubs', question: 'A equipe solicitou uma consulta especializada e orientou consultar o setor responsável pelo encaminhamento. Qual destino representa esse setor?', target: 'regulation', explanation: 'A regulação organiza o acesso a serviços de acordo com critérios e fluxos definidos pela rede local.' }
  ],
  quiz: [
    { q: 'Qual princípio garante que todas as pessoas têm direito ao acesso à saúde?', a: ['Integralidade', 'Universalidade', 'Descentralização', 'Regionalização'], correct: 1, why: 'A universalidade reconhece o direito de toda pessoa à saúde, sem distinção.' },
    { q: 'O que significa equidade no SUS?', a: ['Oferecer exatamente o mesmo a todas as pessoas', 'Priorizar apenas quem chegou primeiro', 'Considerar necessidades diferentes para reduzir desigualdades', 'Atender apenas quem tem cadastro'], correct: 2, why: 'A equidade considera necessidades e barreiras diferentes para promover acesso mais justo.' },
    { q: 'Qual é a principal porta de entrada e coordenadora do cuidado no SUS?', a: ['Atenção Primária à Saúde', 'Regulação de consultas', 'Hospital de alta complexidade', 'Farmácia'], correct: 0, why: 'A atenção primária tem papel central na prevenção, acompanhamento e coordenação da rede.' },
    { q: 'Qual princípio integra ações de prevenção, tratamento e reabilitação?', a: ['Hierarquização', 'Integralidade', 'Participação social', 'Descentralização'], correct: 1, why: 'Integralidade considera o conjunto das necessidades de saúde da pessoa.' },
    { q: 'Como a população pode participar da gestão do SUS?', a: ['Somente pela internet', 'Apenas durante consultas', 'Somente por votação eleitoral', 'Por conselhos e conferências de saúde'], correct: 3, why: 'Conselhos e conferências são espaços institucionais de participação social.' },
    { q: 'Qual é o papel da classificação de risco em serviços de urgência?', a: ['Definir prioridade clínica pela avaliação profissional', 'Garantir atendimento pela ordem de chegada', 'Escolher o medicamento do paciente', 'Realizar agendamento preventivo'], correct: 0, why: 'A classificação de risco organiza a prioridade clínica conforme avaliação e protocolo adotado.' },
    { q: 'Qual serviço presta atendimento pré-hospitalar móvel de urgência?', a: ['Centro de regulação eletiva', 'SAMU 192', 'Farmácia municipal', 'Escola'], correct: 1, why: 'O SAMU 192 oferece orientação e assistência móvel de urgência por uma central de regulação.' },
    { q: 'O que a regionalização busca na organização da rede?', a: ['Isolar cada serviço', 'Concentrar todo cuidado em um hospital', 'Articular os serviços conforme as necessidades e o território', 'Substituir as UBS por consultas especializadas'], correct: 2, why: 'A regionalização articula serviços disponíveis em territórios e níveis de atenção.' }
  ],
  cases: [
    {
      id: 'care', name: 'O acompanhamento de Paulo', place: 'UBS', theme: 'home', desc: 'Entenda o cuidado longitudinal e a continuidade do acompanhamento.', steps: [
        { q: 'Paulo já é acompanhado pela equipe de Saúde da Família e recebeu orientação para uma consulta de revisão. Qual ação segue o plano combinado?', a: ['Buscar a UBS de referência', 'Solicitar atendimento de urgência para a revisão de rotina', 'Abandonar o acompanhamento'], correct: 0, why: 'O acompanhamento planejado com a equipe de referência favorece a continuidade do cuidado.' },
        { q: 'Durante a consulta, a equipe verifica que ele precisa de outro profissional da rede. Como deve continuar?', a: ['Escolher tratamentos por conta própria', 'Seguir o encaminhamento orientado pela equipe', 'Encerrar o cuidado na UBS'], correct: 1, why: 'O encaminhamento deve respeitar as orientações da equipe e os fluxos pactuados. A UBS pode continuar coordenando o cuidado.' }
      ]
    },
    {
      id: 'social', name: 'A participação de Maria', place: 'Conselho de saúde', theme: 'meeting', desc: 'Descubra como a comunidade participa da construção do SUS.', steps: [
        { q: 'Maria quer contribuir com propostas para melhorar os serviços do município. Qual espaço é apropriado para participação social?', a: ['Conselho ou conferência de saúde', 'Sala de classificação de risco', 'Farmácia'], correct: 0, why: 'Conselhos e conferências permitem participação da sociedade no acompanhamento e na formulação de políticas.' },
        { q: 'As contribuições devem considerar quais interesses?', a: ['Somente o interesse individual', 'As diferentes necessidades da comunidade', 'Apenas as preferências da equipe de gestão'], correct: 1, why: 'Participação social busca representar as necessidades coletivas e promover controle democrático.' }
      ]
    },
    {
      id: 'risk', name: 'A recepção do hospital', place: 'Acolhimento', theme: 'clinic', desc: 'Conheça a lógica da priorização clínica em um serviço de urgência.', steps: [
        { q: 'Na recepção, dois pacientes chegam em momentos diferentes. Quem define a prioridade clínica?', a: ['A pessoa que chegou primeiro', 'O profissional responsável pelo acolhimento e classificação', 'O próprio paciente pela cor que escolher'], correct: 1, why: 'A equipe avalia a condição clínica conforme o protocolo adotado. A ordem de chegada não é o único critério.' },
        { q: 'Se a condição de uma pessoa piorar enquanto espera, o que ela deve fazer?', a: ['Tentar definir sua própria classificação', 'Sair sem comunicar a equipe', 'Comunicar imediatamente à equipe para reavaliação'], correct: 2, why: 'A equipe deve ser informada sobre mudanças para poder reavaliar a prioridade. O jogo não realiza classificação clínica.' }
      ]
    }
  ],
  rules: [
    { name: 'Universalidade', desc: 'Toda pessoa tem direito à saúde. O acesso não deve depender da condição econômica, origem ou ocupação.', example: 'A rede deve acolher as pessoas sem discriminação.' },
    { name: 'Integralidade', desc: 'O cuidado considera as necessidades da pessoa e articula promoção, prevenção, tratamento e reabilitação.', example: 'As equipes podem integrar ações preventivas e acompanhamento clínico.' },
    { name: 'Equidade', desc: 'As necessidades são diferentes. A rede busca reduzir desigualdades e barreiras de acesso.', example: 'A organização do cuidado considera grupos e territórios em maior vulnerabilidade.' },
    { name: 'Descentralização', desc: 'União, estados e municípios dividem responsabilidades pela gestão do sistema.', example: 'A gestão municipal organiza ações e serviços sob suas competências.' },
    { name: 'Regionalização', desc: 'Os serviços se articulam por territórios e diferentes níveis de atenção.', example: 'Uma rede pode compartilhar serviços especializados entre municípios.' },
    { name: 'Hierarquização', desc: 'A rede organiza serviços segundo diferentes níveis de complexidade.', example: 'O acesso especializado pode ser articulado pela atenção primária e pela regulação.' },
    { name: 'Participação social', desc: 'A população participa do acompanhamento e da formulação das políticas de saúde.', example: 'Conselhos e conferências permitem contribuições da comunidade.' }
  ]
};
