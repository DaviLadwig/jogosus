/* Conteúdo educativo fictício. Validar os fluxos com a SEMUS antes da publicação. */
(() => {
    'use strict';
    const MS = 'https://www.gov.br/saude/pt-br/';
    const guides = {
        ubs: {
            name: 'UBS', full: 'Unidade Básica de Saúde', person: 'Lucas', job: 'Agente Comunitário de Saúde', intro: 'Olá! Eu sou Lucas, agente comunitário de saúde. Seja bem-vindo à UBS! Aqui a equipe acompanha a saúde das famílias. Pode conversar comigo para conhecer os caminhos do SUS.', about: 'A Atenção Primária cuida das pessoas ao longo da vida, atua no território e coordena o cuidado com outros serviços.', services: ['Acolhimento e acompanhamento', 'Vacinação e prevenção', 'Saúde bucal e orientações'], sources: [['Atenção Primária', MS + 'composicao/saps/atencao-primaria'], ['Papel do ACS', MS + 'composicao/saps/esf/equipe-saude-da-familia/faq/qual-e-o-papel-do-agente-comunitario-de-saude']], qa: [
                ['Quando devo procurar a UBS?', 'A UBS é a principal porta de entrada do SUS para acompanhamento de rotina, prevenção, orientações e muitas necessidades de saúde. Em uma emergência, procure atendimento de urgência ou ligue para o SAMU, no número 192.'],
                ['O que faz o ACS?', 'O agente comunitário de saúde aproxima a comunidade da equipe, realiza visitas, identifica necessidades e orienta sobre os serviços. Ele não substitui uma consulta clínica nem prescreve medicamentos.'],
                ['Como posso atualizar as vacinas?', 'Procure a UBS de referência e leve a caderneta de vacinação, se tiver. A equipe verifica quais vacinas são indicadas e como acessá-las conforme o calendário e a organização local.'],
                ['Tem dentista na UBS?', 'O atendimento de saúde bucal faz parte da Atenção Primária. Informe-se na UBS de referência sobre a equipe de saúde bucal e o fluxo de atendimento do município.'],
                ['Como funciona o pré-natal?', 'A equipe da Atenção Primária pode iniciar o acompanhamento da gestação, orientar sobre os cuidados e encaminhar a pessoa para outros serviços quando necessário. Procure a UBS para conhecer o fluxo de atendimento.'],
                ['Preciso de especialista. Por onde começo?', 'A equipe da UBS pode avaliar sua necessidade, acompanhar sua saúde e solicitar encaminhamento quando indicado. O acesso especializado segue os critérios e os fluxos da rede local.']
            ]
        },
        hospital: {
            name: 'Hospital', full: 'Atendimento hospitalar', person: 'Mariana', job: 'Enfermeira do acolhimento', intro: 'Olá! Eu sou Mariana, enfermeira do acolhimento. Bem-vindo ao hospital! Vou explicar como acontece o acolhimento e por que cada pessoa tem uma prioridade de atendimento.', about: 'O hospital integra a rede de saúde e atende necessidades que exigem os recursos do serviço. O acesso depende do tipo de atendimento e da organização da rede.', services: ['Acolhimento e avaliação profissional', 'Atendimento de urgência conforme o serviço', 'Cuidado hospitalar e continuidade na rede'], sources: [['SAMU 192', MS + 'composicao/saes/samu-192/samu-192/'], ['Classificação de risco — Escola de Saúde Pública de MS', 'https://www.esp.ms.gov.br/wp-content/uploads/2023/10/ACCR-EBOOK-1.pdf#page=33']], qa: [
                ['Qual a diferença entre urgência e emergência?', 'Uma emergência envolve uma ameaça imediata à vida ou risco grave e exige atendimento imediato. Uma urgência também precisa de avaliação rápida. A classificação é feita por profissionais, não pelo jogo.'],
                ['Por que alguém que chegou depois pode ser atendido primeiro?', 'No acolhimento com classificação de risco, a prioridade considera a gravidade e a necessidade de cuidado, e não apenas a ordem de chegada. A equipe utiliza o protocolo adotado pelo serviço.'],
                ['O que significam as cores da classificação de risco?', 'As cores indicam níveis de prioridade no protocolo utilizado. Elas podem variar conforme o protocolo. Não tente definir a sua cor por conta própria; a avaliação é feita pela equipe.'],
                ['E se eu piorar enquanto espero atendimento?', 'Avise imediatamente a equipe do serviço. A classificação de risco pode ser reavaliada quando a condição da pessoa muda.'],
                ['O que fazer diante de dor forte no peito ou falta de ar intensa?', 'Esses podem ser sinais de uma emergência. Em uma situação real, ligue imediatamente para o SAMU, no número 192, e siga as orientações da equipe. O jogo não realiza triagem.'],
                ['Onde faço meu acompanhamento de rotina após a alta?', 'Siga as orientações recebidas na alta. A UBS de referência pode ajudar na continuidade do cuidado e na articulação com outros serviços da rede.']
            ]
        },
        caps: {
            name: 'CAPS', full: 'Centro de Atenção Psicossocial', person: 'Camila', job: 'Profissional da equipe psicossocial', intro: 'Oi! Meu nome é Camila e faço parte da equipe psicossocial. Seja bem-vindo ao CAPS! Aqui trabalhamos com acolhimento, respeito e saúde mental. Fique à vontade para conversar comigo.', about: 'Os CAPS são serviços comunitários da Rede de Atenção Psicossocial. O cuidado é construído de acordo com as necessidades de cada pessoa.', services: ['Acolhimento em saúde mental', 'Cuidado multiprofissional', 'Apoio à autonomia e vínculos'], sources: [['Centros de Atenção Psicossocial', MS + 'composicao/saes/desmad/raps/caps']], qa: [
                ['O que é o CAPS?', 'O Centro de Atenção Psicossocial é um serviço comunitário do SUS que oferece cuidado em saúde mental, com equipe multiprofissional e articulação com a rede de saúde.'],
                ['Quem pode receber acompanhamento?', 'Os CAPS atendem pessoas com necessidades de cuidado em saúde mental, inclusive relacionadas ao uso prejudicial de álcool e outras drogas, de acordo com a modalidade e a avaliação da equipe.'],
                ['Preciso de encaminhamento para ir ao CAPS?', 'O CAPS é um serviço de porta aberta para o primeiro acolhimento. A pessoa também pode chegar por encaminhamento da UBS ou de outros serviços. Informe-se sobre a modalidade e a organização local.'],
                ['O que acontece no primeiro acolhimento?', 'A equipe escuta a pessoa, compreende suas necessidades e avalia qual cuidado é adequado. O plano de cuidado é construído com a pessoa e pode envolver outros serviços.'],
                ['A família pode participar do cuidado?', 'Sim, quando adequado ao cuidado e respeitando a privacidade, a autonomia e os direitos da pessoa. A equipe pode orientar familiares e pessoas de apoio.'],
                ['E se houver uma crise com risco imediato?', 'Em uma situação real de risco imediato à vida ou à segurança, procure atendimento de urgência ou ligue para o SAMU, no número 192. A equipe avaliará o atendimento necessário.']
            ]
        },
        pharmacy: {
            name: 'Farmácia Municipal', full: 'Assistência Farmacêutica', person: 'Rafael', job: 'Farmacêutico', intro: 'Olá! Eu sou Rafael, farmacêutico. Bem-vindo à Farmácia Municipal! Meu trabalho é orientar você sobre o acesso e o uso seguro dos medicamentos no SUS.', about: 'A Assistência Farmacêutica integra o cuidado no SUS e organiza o acesso e a utilização adequada dos medicamentos conforme as regras da rede.', services: ['Orientação farmacêutica', 'Informações sobre dispensação', 'Uso seguro dos medicamentos'], sources: [['Assistência Farmacêutica', MS + 'composicao/sectics/daf/daf'], ['Cuidado farmacêutico no SUS', MS + 'composicao/sectics/daf/cuidado-farmaceutico-no-sus']], qa: [
                ['Como sei onde retirar um medicamento?', 'A UBS ou a equipe de Assistência Farmacêutica pode orientar sobre o local de dispensação, a relação de medicamentos e os documentos exigidos. Alguns medicamentos têm fluxos específicos.'],
                ['O que devo levar à farmácia?', 'Leve a prescrição quando exigida e os documentos solicitados pelo serviço. A equipe pode explicar os requisitos e a validade da receita conforme o medicamento e o fluxo local.'],
                ['Todos os medicamentos estão disponíveis?', 'A dispensação depende das relações oficiais, dos critérios de acesso e da disponibilidade. Consulte a equipe responsável sobre o medicamento e as orientações aplicáveis.'],
                ['Quem pode explicar como usar meu medicamento?', 'O farmacêutico e a equipe que acompanha você podem esclarecer dúvidas sobre a prescrição, os horários e os cuidados necessários. Não altere o tratamento por conta própria.'],
                ['Posso compartilhar medicamentos com outra pessoa?', 'Não é uma prática segura. O medicamento indicado para uma pessoa pode não ser adequado para outra. Busque orientação profissional antes de utilizar medicamentos.']
            ]
        },
        regulation: {
            name: 'Regulação', full: 'Regulação do acesso à saúde', person: 'Patrícia', job: 'Profissional da Regulação', intro: 'Olá! Eu sou Patrícia, profissional da Regulação. Aqui organizamos o acesso aos serviços especializados conforme as necessidades e os critérios da rede. Posso ajudar você a conhecer esse caminho.', about: 'A Regulação ajuda a organizar o acesso às consultas, exames e demais serviços conforme as necessidades de saúde, critérios e fluxos pactuados.', services: ['Orientação sobre encaminhamentos', 'Organização do acesso especializado', 'Articulação entre os serviços'], sources: [['Regulação do acesso', MS + 'composicao/saes/drac/regulacao-do-acesso']], qa: [
                ['O que é a Regulação do SUS?', 'É a organização do acesso aos serviços da rede, considerando as necessidades de saúde, os critérios de prioridade e a oferta disponível.'],
                ['Como entro na fila de uma consulta especializada?', 'Geralmente o encaminhamento começa por avaliação de uma equipe de saúde. Quando solicitado, o pedido segue o fluxo de regulação adotado. Confirme o procedimento na unidade de referência.'],
                ['Todo mundo é chamado por ordem de solicitação?', 'Não necessariamente. A organização do acesso pode considerar critérios clínicos, prioridades e protocolos, além da ordem de solicitação conforme o fluxo.'],
                ['Como acompanho meu encaminhamento?', 'Procure a unidade que solicitou o atendimento ou o canal indicado pela Regulação local. Mantenha seus contatos atualizados na rede de saúde.'],
                ['Existe prazo garantido para o meu exame?', 'Não posso prometer uma data. A equipe responsável pode explicar a situação do pedido, os critérios aplicados e os próximos passos. Se sua condição mudar, procure avaliação de saúde.']
            ]
        },
        school: {
            name: 'Escola', full: 'Programa Saúde na Escola', person: 'Beatriz', job: 'Professora da comunidade escolar', intro: 'Oi! Eu sou Beatriz, professora. Seja bem-vindo à escola! Aqui também aprendemos a cuidar da saúde. Vou contar como o Programa Saúde na Escola aproxima a educação e a saúde.', about: 'O PSE promove saúde e prevenção com ações planejadas entre a comunidade escolar e as equipes de saúde e educação.', services: ['Educação em saúde', 'Promoção da saúde e prevenção', 'Articulação com a equipe de saúde'], sources: [['Programa Saúde na Escola', MS + 'composicao/saps/pse/pse/']], qa: [
                ['O que é o Programa Saúde na Escola?', 'É uma iniciativa de articulação entre saúde e educação que contribui para a formação integral dos estudantes por meio de ações de promoção da saúde e prevenção.'],
                ['Quais atividades podem acontecer na escola?', 'Podem ocorrer ações de saúde bucal, alimentação adequada, prevenção de violências e outras atividades, conforme o planejamento conjunto das equipes de saúde e educação.'],
                ['A escola substitui a consulta na UBS?', 'Não. As atividades educativas e preventivas complementam o cuidado. Quando necessário, a equipe orienta o estudante e a família a buscar atendimento na unidade de referência.'],
                ['Como as famílias participam?', 'A escola e a equipe de saúde podem informar as famílias sobre as ações planejadas e orientar sobre os cuidados necessários, respeitando a participação e os consentimentos aplicáveis.'],
                ['Como são tratadas as informações de saúde dos estudantes?', 'A privacidade e o respeito são essenciais. Informações pessoais de saúde devem receber tratamento adequado, sem exposição desnecessária a colegas ou outras pessoas.']
            ]
        },
        samu: {
            name: 'SAMU', full: 'Serviço de Atendimento Móvel de Urgência', person: 'André', job: 'Profissional de enfermagem do SAMU', intro: 'Olá! Eu sou André, profissional de enfermagem do SAMU. Seja bem-vindo à nossa visita virtual! Vou explicar quando acionar o SAMU e como funciona o atendimento pelo telefone 192.', about: 'O SAMU 192 atende situações de urgência e emergência por meio de uma central que orienta e avalia a necessidade de enviar uma equipe.', services: ['Central de regulação médica', 'Orientação em situações de urgência', 'Atendimento móvel quando indicado'], sources: [['SAMU 192', MS + 'composicao/saes/samu-192/samu-192/']], qa: [
                ['Quando devo ligar para o SAMU?', 'Ligue para 192 em situações reais de urgência ou emergência, como acidentes graves, dificuldade intensa para respirar ou suspeita de infarto ou acidente vascular cerebral. A central orientará o atendimento.'],
                ['O que preciso informar na ligação?', 'Informe com calma onde a pessoa está, o que aconteceu e o estado dela. Responda às perguntas da central e siga as orientações fornecidas.'],
                ['Toda ligação recebe uma ambulância?', 'A central de regulação avalia cada solicitação e define a resposta adequada. Pode oferecer orientações ou indicar o envio de uma equipe, conforme a necessidade.'],
                ['O SAMU faz transporte para consultas de rotina?', 'O SAMU é destinado ao atendimento de urgências e emergências, não ao transporte de rotina. Consulte a equipe de saúde sobre os meios de acesso aos atendimentos agendados.'],
                ['Devo ir até a base do SAMU numa emergência?', 'Não use a base do jogo como destino real. Em uma emergência, ligue para 192 e siga as orientações da central. Esta visita é apenas educativa.']
            ]
        }
    };
    // Identidade vocal fixa: cada personagem possui uma voz exclusiva, não inferida pelo dispositivo.
    const voices = {
        ubs: ['Achird', 'MALE'], hospital: ['Kore', 'FEMALE'], caps: ['Leda', 'FEMALE'],
        pharmacy: ['Charon', 'MALE'], regulation: ['Aoede', 'FEMALE'],
        school: ['Despina', 'FEMALE'], samu: ['Puck', 'MALE']
    };
    for (const [id, g] of Object.entries(guides)) {
        g.id = id; g.image = 'assets/explorar/' + id + '.webp';
        g.voice = { id: voices[id][0], gender: voices[id][1] };
    }
    window.JORNADA_GUIDES = guides;
})();
