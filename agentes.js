/* Trilha educativa de agentes públicos — cenários fictícios, não protocolos clínicos.
   Referências oficiais no módulo de regras. */
window.AGENT_CONTENT = {
  places: window.CONTENT.places.map(p => p.id === 'home' ? { ...p, name: 'Residência da família' } : p),
  rules: window.CONTENT.rules,
  missions: [
    { title: 'Visita domiciliar', zone: 'ACS · Território', start: 'ubs', question: 'A equipe programou uma visita de acompanhamento a uma família do território. Como ACS, para onde você vai agora?', target: 'home', explanation: 'As visitas programadas aproximam a equipe das famílias. O agente deve atuar conforme o planejamento e suas atribuições.' },
    { title: 'Conversa com a equipe', zone: 'ACS · Atenção Primária', start: 'home', question: 'Durante uma visita na sede, uma família relata dificuldades para acessar os serviços. Onde você se reúne com sua equipe de referência para discutir a situação?', target: 'ubs', explanation: 'A UBS da equipe de referência é um ponto de articulação e continuidade do cuidado. Compartilhe apenas as informações necessárias conforme os fluxos institucionais.' },
    { title: 'Ação na escola', zone: 'Saúde e educação', start: 'ubs', question: 'A equipe de saúde e a escola combinaram uma atividade educativa no Programa Saúde na Escola. Qual é o local da ação planejada?', target: 'school', explanation: 'O PSE integra saúde e educação. As ações são planejadas em conjunto e respeitam as necessidades e rotinas do território escolar.' },
    { title: 'Orientação de acesso', zone: 'Agente público · Regulação', start: 'ubs', question: 'Um cidadão apresenta dúvida sobre um encaminhamento já solicitado. No cenário do jogo, a equipe orienta buscar o setor responsável por organizar o acesso especializado. Qual é o destino?', target: 'regulation', explanation: 'A regulação organiza o acesso conforme critérios e fluxos pactuados. O agente informa e orienta sem prometer vagas ou prazos não confirmados.' },
    { title: 'Trabalho em rede', zone: 'Equipe · Atenção psicossocial', start: 'ubs', question: 'A equipe da UBS pactuou uma reunião com o centro de atenção psicossocial para discutir a articulação do cuidado. Onde ocorre o encontro combinado?', target: 'caps', explanation: 'O trabalho articulado entre os pontos da rede favorece a continuidade do cuidado. Cada profissional atua dentro das suas competências.' }
  ],
  quiz: [
    { q: 'Qual é uma função importante do agente comunitário de saúde (ACS)?', a: ['Substituir a equipe clínica', 'Conectar a comunidade à equipe de saúde', 'Definir sozinho todos os encaminhamentos', 'Gerenciar o hospital'], correct: 1, why: 'O ACS aproxima as famílias da equipe, realiza visitas e participa de ações educativas e de prevenção.' },
    { q: 'Como devem ser planejadas as ações do Programa Saúde na Escola?', a: ['Apenas pela escola', 'Apenas pelo agente', 'Em articulação entre saúde e educação', 'Sem considerar o território'], correct: 2, why: 'O PSE pressupõe planejamento compartilhado entre as redes de saúde e educação.' },
    { q: 'Ao lidar com uma informação pessoal de saúde, qual atitude é adequada?', a: ['Publicá-la em grupo aberto', 'Preservar a confidencialidade e seguir os fluxos autorizados', 'Contar a vizinhos', 'Usar a informação para comentários pessoais'], correct: 1, why: 'A privacidade é um direito da pessoa usuária da saúde. Use informações apenas para finalidades institucionais autorizadas.' },
    { q: 'Um cidadão chega ao serviço com dificuldade de compreender as orientações. Como acolhê-lo?', a: ['Explicar de modo claro e respeitoso', 'Ignorar a dúvida', 'Exigir que saiba todo o funcionamento do SUS', 'Recusar atendimento sem orientação'], correct: 0, why: 'Uma comunicação acessível e respeitosa ajuda a pessoa a compreender e utilizar a rede.' },
    { q: 'O princípio da equidade orienta o agente a:', a: ['Oferecer sempre a mesma resposta', 'Atender somente quem conhece o serviço', 'Considerar necessidades e barreiras de acesso diferentes', 'Priorizar quem tem maior influência'], correct: 2, why: 'A equidade busca reduzir desigualdades e barreiras de acesso, considerando necessidades distintas.' },
    { q: 'Quando uma situação ultrapassa suas atribuições, o agente deve:', a: ['Assumir sozinho a decisão clínica', 'Articular-se com a equipe responsável conforme o fluxo local', 'Prometer uma vaga imediata', 'Deixar o cidadão sem orientação'], correct: 1, why: 'O trabalho em equipe e o respeito às competências ajudam a manter o cuidado coordenado e seguro.' },
    { q: 'Que atitude fortalece a continuidade do cuidado?', a: ['Isolar cada unidade', 'Ocultar encaminhamentos da equipe responsável', 'Articular os serviços e a equipe de referência', 'Encerrar o acompanhamento sempre que há encaminhamento'], correct: 2, why: 'A rede e a equipe de referência podem atuar de forma integrada, mantendo a continuidade do cuidado.' },
    { q: 'O que a participação social representa no SUS?', a: ['A possibilidade de a população contribuir com a gestão', 'Uma responsabilidade exclusiva dos gestores', 'Uma etapa da classificação de risco', 'Uma atividade apenas hospitalar'], correct: 0, why: 'Conselhos e conferências permitem a participação da sociedade na formulação e avaliação das políticas.' }
  ],
  cases: [
    {
      id: 'visit', name: 'A visita de acompanhamento', place: 'Residência', theme: 'home', desc: 'Pratique vínculo, orientação e trabalho em equipe no território.', steps: [
        { q: 'Uma família tem dúvidas sobre os serviços do território. Qual é uma ação adequada do ACS?', a: ['Orientar a família conforme o fluxo e as informações da equipe', 'Prometer atendimento especializado sem confirmação', 'Definir uma conduta clínica por conta própria'], correct: 0, why: 'O ACS atua como elo entre comunidade e equipe. As orientações devem respeitar suas atribuições e o fluxo local.' },
        { q: 'A família relata uma dificuldade que exige avaliação de outro profissional. Qual é o próximo passo?', a: ['Ignorar a dificuldade', 'Compartilhar apenas o necessário com a equipe responsável, pelo fluxo autorizado', 'Divulgar os dados em uma rede social'], correct: 1, why: 'A equipe deve ser articulada quando a situação ultrapassar as atribuições do agente, preservando a privacidade.' }
      ]
    },
    {
      id: 'respect', name: 'Um atendimento acolhedor', place: 'Recepção da UBS', theme: 'clinic', desc: 'Exercite comunicação respeitosa e orientação de acesso.', steps: [
        { q: 'Uma pessoa não entendeu como seguir o encaminhamento. Que atitude o agente público deve adotar?', a: ['Recusar-se a explicar', 'Orientar com linguagem clara e verificar o fluxo institucional', 'Garantir vaga sem consultar o serviço'], correct: 1, why: 'O acolhimento inclui oferecer informação compreensível e evitar promessas que não estejam confirmadas.' },
        { q: 'A pessoa precisa de ajuda que não pertence à função do agente. O que fazer?', a: ['Encerrar a conversa sem orientação', 'Tomar a decisão clínica em nome da equipe', 'Identificar o profissional ou setor responsável e orientar de acordo com o fluxo'], correct: 2, why: 'Atuar dentro das competências e articular a rede protege a continuidade do atendimento.' }
      ]
    },
    {
      id: 'school', name: 'Planejamento na escola', place: 'Escola', theme: 'school', desc: 'Coordene uma atividade educativa com a comunidade escolar.', steps: [
        { q: 'A escola e a UBS querem realizar uma ação educativa. Como começar?', a: ['Planejar juntos considerando as necessidades e rotinas do território', 'Realizar sem avisar a escola', 'Delegar tudo para uma única pessoa'], correct: 0, why: 'O planejamento intersetorial é parte essencial das ações do PSE.' },
        { q: 'Ao concluir a atividade, o que ajuda as próximas ações?', a: ['Desconsiderar o retorno da escola', 'Avaliar a experiência em conjunto com as equipes', 'Registrar dados pessoais desnecessários'], correct: 1, why: 'A avaliação e a troca entre saúde e educação contribuem com o planejamento contínuo.' }
      ]
    }
  ]
};
