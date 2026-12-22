/* Histórias interativas — protótipo. Todas as imagens e falas são fictícias.
   Os caminhos de diálogo se encontram na missão do mapa, sem pontuação extra.
   Fontes: Ministério da Saúde, Saúde Bucal na APS e Programa Saúde na Escola.
   Validar os fluxos reais e a oferta dos serviços com a gestão municipal. */
(() => {
   'use strict';
   const scenes = {
      casa: { asset: 'assets/historias/casa.webp', alt: 'Cidadão conversa com a mãe em casa' },
      visita: { asset: 'assets/historias/visita.webp', alt: 'Cidadão conversa com agente de saúde de camisa branca e colete azul' },
      escola: { asset: 'assets/historias/escola.webp', alt: 'Dois estudantes encontram-se na entrada da escola' },
      acao: { asset: 'assets/historias/acao-escola.webp', alt: 'Educadora, agente e estudantes participam de atividade educativa na escola' }
   };
   const stories = {
      bucal: {
         title: 'Um sorriso bem cuidado', cover: 'casa', summary: 'Descubra como buscar orientação odontológica pelo SUS.',
         nodes: {
            inicio: { scene: 'casa', speaker: 'Você', speech: 'Mãe, quero cuidar melhor dos meus dentes. Como descubro se posso fazer uma consulta de rotina pelo SUS?', choices: [{ label: 'Conversar com a mãe', next: 'familia' }, { label: 'Pedir orientação ao agente', next: 'agente' }] },
            familia: { scene: 'casa', speaker: 'Mãe', speech: 'Ótima ideia! Vamos procurar a equipe de referência. O agente está passando pela nossa rua e pode ajudar a entender o caminho.', choices: [{ label: 'Conversar com o agente', next: 'apoio' }, { label: 'Procurar a unidade de referência', next: 'mapa' }] },
            agente: { scene: 'visita', speaker: 'Agente de saúde', speech: 'Que bom que você quer cuidar da saúde bucal! A equipe da Atenção Primária orienta sobre a disponibilidade e o fluxo de atendimento.', choices: [{ label: 'Perguntar onde começar', next: 'apoio' }, { label: 'Ir até o serviço de referência', next: 'mapa' }] },
            apoio: { scene: 'visita', speaker: 'Agente de saúde', speech: 'Procure a UBS de referência. Lá você pode perguntar como funciona o atendimento odontológico de rotina nesta comunidade.', choices: [{ label: 'Vamos até a unidade!', next: 'mapa' }] }
         }
      },
      escola: {
         title: 'Saúde também se aprende', cover: 'escola', summary: 'Explore uma atividade do Programa Saúde na Escola.',
         nodes: {
            inicio: { scene: 'escola', speaker: 'Você', speech: 'Na saída da escola, recebi um convite para uma atividade de promoção da saúde amanhã. Quero entender o que vai acontecer!', choices: [{ label: 'Conversar com um colega', next: 'colega' }, { label: 'Pedir informações à professora', next: 'professora' }] },
            colega: { scene: 'escola', speaker: 'Colega', speech: 'Recebi o convite também! Podemos participar juntos. A escola combinou a atividade com a equipe de saúde.', choices: [{ label: 'Vamos combinar de participar amanhã', next: 'mapa' }, { label: 'Perguntar o que será ensinado', next: 'professora' }] },
            professora: { scene: 'acao', speaker: 'Professora', speech: 'Amanhã teremos uma atividade educativa sobre cuidados com a saúde bucal, preparada em conjunto com a equipe de saúde. Todos podem fazer perguntas.', choices: [{ label: 'Quero participar e aprender', next: 'mapa' }, { label: 'Conhecer a equipe de saúde', next: 'equipe' }] },
            equipe: { scene: 'acao', speaker: 'Agente de saúde', speech: 'O Programa Saúde na Escola aproxima saúde e educação. As atividades são planejadas conforme as necessidades da comunidade escolar.', choices: [{ label: 'Ir até a atividade na escola', next: 'mapa' }] }
         }
      }
   };
   window.JORNADA_STORIES = { scenes, stories };
})();
