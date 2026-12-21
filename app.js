(()=>{
'use strict';
const view=document.getElementById('view'),app=document.getElementById('app'),ann=document.getElementById('announcement'),points=document.getElementById('points'),screenTitle=document.getElementById('screen-title'),dialog=document.getElementById('settings-dialog');
const KEY='jornada-sus-v0.6',PREVIOUS='jornada-sus-v0.4',LEGACY='jornada-sus-v0.1';
const profiles={citizen:{name:'Cidadão',content:window.CONTENT,description:'Aprenda a buscar atendimento e a compreender seus direitos.'},agent:{name:'Agente público',content:window.AGENT_CONTENT,description:'Pratique orientação, acolhimento, visitas domiciliares e trabalho em equipe.'}};
const empty=()=>({map:[],quiz:[],award:{}}),blank=()=>({role:'citizen',tutorial:{citizen:false,agent:false},profiles:{citizen:empty(),agent:empty()}});
const valid=p=>p&&Array.isArray(p.map)&&Array.isArray(p.quiz)&&p.award&&typeof p.award==='object';
const oldCaseCredits={citizen:['care','social','risk'],agent:['visit','respect','school']};
function normalize(p,r,migrate=false){
 const fresh=empty(),c=profiles[r].content;
 if(!valid(p))return fresh;
 fresh.map=Array.from({length:Math.min(p.map.length,c.missions.length)},(_,i)=>i);
 for(let i=0;i<Math.min(p.quiz.length,c.quiz.length);i++){const answer=p.quiz[i];if(!Number.isInteger(answer)||answer<0||answer>=c.quiz[i].a.length)break;fresh.quiz.push(answer)}
 for(const [k,v] of Object.entries(p.award)){
  if(Number(v)!==10)continue;
  const match=/^(map|quiz)(\d+)$/.exec(k);
  if(match&&Number(match[2])<(match[1]==='map'?c.missions.length:c.quiz.length))fresh.award[match[1]+Number(match[2])]=10;
 }
 // Mantém os pontos anteriormente obtidos nos seis casos, incorporados ao quiz.
 // O jogador continua podendo responder a essas perguntas, sem pontuação duplicada.
 if(migrate)oldCaseCredits[r].forEach((id,index)=>{for(let step=0;step<2;step++)if(Number(p.award['case'+id+step])===10)fresh.award['quiz'+(8+index*2+step)]=10});
 return fresh;
}
function load(){
 try{
  for(const key of [KEY,PREVIOUS]){
   const data=JSON.parse(localStorage.getItem(key)||'null');
   if(data&&profiles[data.role]&&valid(data.profiles?.citizen)&&valid(data.profiles?.agent)){
    const fresh=blank();fresh.role=data.role;
    for(const r of Object.keys(profiles)){fresh.profiles[r]=normalize(data.profiles[r],r,key!==KEY);fresh.tutorial[r]=Boolean(data.tutorial?.[r])}
    return fresh;
   }
  }
  const old=JSON.parse(localStorage.getItem(LEGACY)||'null');
  if(valid(old)){const fresh=blank();fresh.profiles.citizen=normalize(old,'citizen',true);return fresh}
 }catch{}
 return blank();
}
let DATA=load(),role=DATA.role,C=profiles[role].content,S=DATA.profiles[role],screen='home',engine=null,quizReview=null,activeRule=0,mapBusy=false,pendingMode='map',lesson=0,lessonChoice=null;
const titles={home:'Jornada do SUS',role:'Escolha seu perfil',tutorial:'Como jogar',map:'Jornada no mapa',quiz:'Quiz do SUS',rules:'Conheça o SUS'};
function changeRole(r){if(!profiles[r])return;role=r;DATA.role=r;C=profiles[r].content;S=DATA.profiles[r];activeRule=0;save()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DATA))}catch{}points.textContent=Object.values(S.award).reduce((a,b)=>a+Number(b||0),0);points.parentElement?.setAttribute('aria-label','Pontuação do perfil '+profiles[role].name)}
function reward(id,value){const earned=value>0&&S.award[id]!==value;if(earned)S.award[id]=value;save();return earned}
function announce(s){ann.textContent=s}
function dispose(){engine?.dispose();engine=null;mapBusy=false}
function go(p){if(!titles[p])return;dispose();screen=p;quizReview=null;app.dataset.screen=p;app.dataset.role=role;screenTitle.textContent=titles[p];render();window.scrollTo({top:0,behavior:'auto'});view.focus({preventScroll:true})}
function track(n,total){const label=' role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+n+'"';if(total>10)return '<div class="track track-long"'+label+'><span style="width:'+(n/total*100)+'%"></span></div>';return '<div class="track"'+label+'>'+Array.from({length:total},(_,i)=>'<span class="'+(i<n?'done':i===n?'current':'')+'"></span>').join('')+'</div>'}
function activity(body){return '<section class="activity-screen"><div class="activity-inner">'+body+'</div></section>'}
function result(title,msg,actions){return activity('<div class="result-card"><div class="medal" aria-hidden="true">★</div><h2>'+title+'</h2><p>'+msg+'</p><div class="result-buttons">'+actions+'</div></div>')}
function render(){save();if(screen==='home')home();if(screen==='role')rolePicker();if(screen==='tutorial')tutorial();if(screen==='map')map();if(screen==='quiz')quiz();if(screen==='rules')rules()}
function sprite(r=role,extra=''){return '<span class="avatar-sprite '+r+' '+extra+'" aria-hidden="true"></span>'}
function home(){
 view.innerHTML=`<section class="home-jornada">
  <div class="home-hero">
    <img class="home-art" src="assets/abertura.webp" alt="Cidadão de camisa amarela e agente de saúde de camisa branca e colete azul, em uma cidade ilustrada" width="1024" height="1536" fetchpriority="high">
    <div class="home-title">
      <h1>Jornada<span>do SUS</span></h1>
      <span class="home-ribbon" aria-hidden="true"><i></i><i></i></span>
    </div>
  </div>
  <div class="home-controls">
    <div class="home-main-actions">
      <button class="home-play" data-nav="map">Jogar <span class="home-triangle" aria-hidden="true"></span></button>
      <div class="home-secondary">
        <button class="home-mode" data-nav="quiz"><span class="home-mode-icon cap-icon" aria-hidden="true"></span><span>Quiz</span></button>
        <button class="home-mode" data-nav="rules"><span class="home-mode-icon cross-icon" aria-hidden="true"></span><span>Regras<br>do SUS</span></button>
      </div>
      <div class="home-utilities">
        <button class="home-link" data-action="manual"><span class="home-help-icon" aria-hidden="true">?</span>Como jogar</button>
        <button class="home-link" data-pwa="install"><span class="home-download-icon" aria-hidden="true">↓</span>Instalar jogo</button>
      </div>
      <div class="home-offline" data-pwa-status hidden role="status"></div>
      <button class="home-update" data-pwa="update" hidden>Atualizar jogo</button>
    </div>
  </div>
  <footer class="home-institutions" aria-label="Identidade institucional">
    <div class="home-brands"><img class="home-prefeitura" src="assets/logo-prefeitura.webp" width="289" height="174" alt="Prefeitura Municipal de Vitória do Mearim"><span class="home-brand-divider" aria-hidden="true"></span><img class="home-semus" src="assets/logo-semus.webp" width="1973" height="797" alt="SEMUS — Secretaria Municipal de Saúde de Vitória do Mearim"></div>
    <p>Cidade fictícia · Jogo educativo</p>
  </footer>
 </section>`
}
function rolePicker(){
 view.innerHTML=activity('<h1 class="activity-title">Quem você quer ser?</h1><div class="profile-grid">'+Object.entries(profiles).map(([id,p])=>'<button class="profile-card '+id+'" data-role="'+id+'"><div class="profile-art">'+sprite(id)+'</div><div class="profile-copy"><h2>'+p.name+'</h2><p>'+p.description+'</p><span class="profile-progress">'+DATA.profiles[id].map.length+' de '+p.content.missions.length+' missões · '+DATA.profiles[id].quiz.length+' de '+p.content.quiz.length+' perguntas</span><span class="profile-cta">Escolher →</span></div></button>').join('')+'</div><p class="role-note">Cada perfil tem suas próprias missões e perguntas. O progresso é individual e não exige cadastro.</p>')
}
function openTutorial(mode){pendingMode=mode;lesson=0;lessonChoice=null;go('tutorial')}
function finishTutorial(){DATA.tutorial[role]=true;save();go(pendingMode)}
function tutorial(){
 const training=role==='agent'?{q:'A equipe programou uma visita à família. Selecione a residência para praticar.',correct:'home',options:[['hospital','Hospital'],['home','Residência']]}:{q:'Para praticar, toque na UBS. Assim você aprende a selecionar um destino.',correct:'ubsR',options:[['ubsR','UBS'],['school','Escola']]};
 let body='';
 if(lesson===0){body='<div class="manual-art map-demo"><div class="demo-toolbar"><b>+</b><b>−</b><b>◎</b><b>⛶</b></div>'+sprite(role,'demo-avatar walking-preview')+'<span class="demo-pan">← Arraste o mapa →</span></div><h2>Explore a cidade</h2><p>Arraste para passear pelas ruas. Use o zoom para aproximar ou afastar, ◎ para voltar ao personagem e ⛶ para ver a cidade inteira.</p>'}
 if(lesson===1){const correct=lessonChoice===training.correct;body='<div class="manual-art choice-demo">'+sprite(role,'demo-avatar')+'<span class="demo-pin pin-a">'+training.options[0][1]+'</span><span class="demo-pin pin-b">'+training.options[1][1]+'</span></div><h2>Escolha um destino</h2><p>'+training.q+'</p><div class="tutorial-options">'+training.options.map(([value,label])=>'<button class="button '+(lessonChoice===value?(correct?'yellow':'red'):'neutral')+'" data-tutorial-answer="'+value+'">'+label+'</button>').join('')+'</div>'+(lessonChoice!==null?'<div class="feedback '+(correct?'':'error')+'"><strong>'+(correct?'Muito bem! Destino selecionado.':'Experimente o outro local.')+'</strong><p>'+(correct?'Durante a missão, o personagem caminhará pelas ruas até o destino.':'Este é um exercício de prática. Você pode tentar novamente.')+'</p></div>':'')}
 if(lesson===2){body='<div class="manual-art reward-demo"><div class="medal" aria-hidden="true">★</div>'+sprite(role,'reward-avatar')+'</div><h2>Aprenda a cada missão</h2><p>Cada resposta recebe uma explicação. Você ganha 10 pontos ao acertar pela primeira vez e pode tentar novamente. O progresso fica salvo neste navegador, separadamente por perfil.</p><p class="note">Os cenários são ilustrativos. O jogo não substitui avaliação clínica nem protocolos locais.</p>'}
 view.innerHTML=activity('<div class="manual-card"><div class="manual-meta"><span>'+profiles[role].name+'</span><span>'+ (lesson+1) +' / 3</span></div>'+track(lesson,3)+body+'<div class="manual-actions"><button class="button yellow" data-action="next-lesson" '+(lesson===1&&lessonChoice!==training.correct?'disabled':'')+'>'+(lesson===2?(pendingMode==='home'?'Concluir manual':'Começar jogo'):'Continuar →')+'</button><div class="manual-links">'+(lesson>0?'<button data-action="previous-lesson">Etapa anterior</button>':'<span></span>')+'<button data-action="skip-tutorial">Pular tutorial</button></div></div></div>')
}
function map(){
 const i=S.map.length;
 if(i>=C.missions.length){view.innerHTML=result('Jornada concluída!','Você completou as '+C.missions.length+' missões e explorou a rede de saúde da cidade.','<button class="button yellow" data-action="replay-map">Jogar novamente</button><button class="button" data-nav="quiz">Responder ao quiz</button><button class="button neutral" data-nav="home">Tela inicial</button>');return}
 const m=C.missions[i];
 view.innerHTML='<section class="world-screen"><div class="world-area"><div class="world-viewport" id="world-viewport" aria-label="Mapa interativo da cidade"></div><div class="world-top-fade"></div><span class="map-indicator">Arraste para explorar</span><div class="map-tools" aria-label="Controles do mapa"><button data-action="zoom-in" aria-label="Ampliar">+</button><button data-action="zoom-out" aria-label="Diminuir">−</button><button class="focus-player" data-action="focus" aria-label="Centralizar personagem" title="Centralizar personagem">◎</button><button class="overview" data-action="overview" aria-label="Ver toda a cidade" title="Ver toda a cidade">⛶</button></div></div><section class="mission-sheet" id="mission-sheet"><div class="mission-top"><span class="mission-count">MISSÃO '+(i+1)+' / '+C.missions.length+'</span><span class="zone">'+m.zone+'</span></div>'+track(i,C.missions.length)+'<h2>'+m.title+'</h2><p>'+m.question+'</p><div id="map-feedback" aria-live="polite"></div><div id="destination-actions"><button class="button select-dest" data-action="toggle-dest" aria-expanded="false" id="dest-toggle">Escolher um serviço <span aria-hidden="true">⌄</span></button><div id="dest-list" class="dest-list" hidden>'+C.places.filter(p=>p.id!=='ubsR'&&(role==='agent'||p.id!=='home')).map(p=>'<button class="destination" data-destination="'+p.id+'">'+p.name+'</button>').join('')+'</div></div><p class="mission-note">Toque em um prédio ou selecione um serviço. Os fluxos são ilustrativos.</p></section></section>';
 engine=MapGame.attach(document.getElementById('world-viewport'),C.places,{start:m.start,role,allowHome:role==='agent',onSelect:chooseDestination})
}
function chooseDestination(id){
 if(screen!=='map'||mapBusy||!engine||S.map.length>=C.missions.length||!C.places.some(p=>p.id===id&&(role==='agent'||id!=='home')))return;
 mapBusy=true;const index=S.map.length,m=C.missions[index],f=document.getElementById('map-feedback'),list=document.getElementById('dest-list'),toggle=document.getElementById('dest-toggle');
 list.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.disabled=true;document.querySelectorAll('.destination').forEach(b=>b.disabled=true);
 f.innerHTML='<div class="feedback info"><strong>A caminho!</strong><p>Acompanhe seu personagem pela cidade.</p></div>';announce('Personagem a caminho.');
 engine.move(id,()=>{if(screen!=='map')return;mapBusy=false;if((m.accepted||[m.target]).includes(id)){S.map.push(index);let earned=reward('map'+index,10);engine.lock();mapBusy=true;document.getElementById('destination-actions').hidden=true;f.innerHTML='<div class="feedback"><strong>Missão cumprida!'+(earned?' +10 pontos':'')+'</strong><p>'+m.explanation+'</p><button class="button yellow" data-action="next-map">'+(S.map.length>=C.missions.length?'Ver resultado':'Próxima missão →')+'</button></div>';announce('Destino adequado. '+m.explanation)}else{f.innerHTML='<div class="feedback error"><strong>Vamos tentar outra rota.</strong><p>Neste cenário, o destino correto é outro serviço. Releia a missão e tente novamente.</p></div>';toggle.disabled=false;document.querySelectorAll('.destination').forEach(b=>b.disabled=false);announce('Tente outro destino.')}f.scrollIntoView?.({block:'nearest',behavior:'smooth'})})
}
function questionOptions(q,selected,dataset){return '<div class="options">'+q.a.map((a,i)=>'<button class="option '+(selected===null?'':i===q.correct?'correct':i===selected?'wrong':'')+'" data-'+dataset+'="'+i+'" '+(selected!==null?'disabled':'')+'><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+a+'</span></button>').join('')+'</div>'}
function explanation(q,answer,next,label,good='Boa escolha!'){return answer!==null?'<div class="feedback '+(answer===q.correct?'':'error')+'"><strong>'+(answer===q.correct?good:'Resposta incorreta')+'</strong>'+(answer!==q.correct?'<p><b>Resposta correta:</b> '+q.a[q.correct]+'</p>':'')+'<p>'+q.why+'</p><button class="button yellow" data-action="'+next+'">'+label+'</button></div>':''}
function quiz(){
 const i=quizReview!==null?quizReview:S.quiz.length,total=C.quiz.length;
 if(i>=total){let n=S.quiz.filter((answer,k)=>answer===C.quiz[k].correct).length;view.innerHTML=result(n+' de '+total+' acertos','Você concluiu o quiz do SUS! Continue aprendendo com as missões e os princípios da rede de saúde.','<button class="button yellow" data-action="replay-quiz">Jogar novamente</button><button class="button" data-nav="rules">Rever os princípios</button><button class="button neutral" data-nav="home">Tela inicial</button>');return}
 const q=C.quiz[i],answer=S.quiz[i]??null;
 view.innerHTML=activity('<div class="quiz-mascot" aria-hidden="true">'+sprite(role)+'</div><div class="question-card"><div class="meta"><span>PERGUNTA '+(i+1)+' / '+total+'</span><span>10 pontos pelo primeiro acerto</span></div>'+track(i+(answer!==null?1:0),total)+'<p class="quiz-topic">'+q.topic+'</p>'+'<h2>'+q.q+'</h2>'+questionOptions(q,answer,'quiz-answer')+explanation(q,answer,'next-quiz',i+1===total?'Ver resultado':'Próxima pergunta →','Resposta correta!')+'</div>')
}
function rules(){
 const r=C.rules[activeRule],risk=[['red','Vermelho','Emergência'],['orange','Laranja','Muito urgente'],['yellow','Amarelo','Urgente'],['green','Verde','Pouco urgente'],['blue','Azul','Não urgente']];
 view.innerHTML=activity('<h1 class="activity-title">Princípios e funcionamento do SUS</h1><div class="learn-card"><h2>Princípios e diretrizes</h2><p class="sub">Escolha um conceito para descobrir seu significado.</p><div class="rule-buttons">'+C.rules.map((v,i)=>'<button class="rule-button '+(i===activeRule?'active':'')+'" data-rule="'+i+'" aria-pressed="'+(i===activeRule)+'">'+v.name+'</button>').join('')+'</div><div class="rule-desc"><h3>'+r.name+'</h3><p>'+r.desc+'</p><p><strong>Na prática:</strong> '+r.example+'</p></div></div><div class="learn-card"><h2>Classificação de risco</h2><p class="sub">Exemplo educativo do Protocolo de Manchester, utilizado em alguns serviços. A prioridade é definida pela avaliação dos profissionais e pelo protocolo adotado.</p>'+risk.map(([cls,title,meaning])=>'<div class="risk '+cls+'"><span>'+title+'</span><span>'+meaning+'</span></div>').join('')+'<p class="note">As cores não servem para avaliar sintomas por conta própria. Os protocolos locais devem ser confirmados com a equipe de saúde.</p></div><div class="learn-card"><h2>Atuação dos agentes públicos</h2><p class="sub">Acolher com respeito, preservar a privacidade, orientar sobre o acesso e articular os setores responsáveis. Cada profissional atua dentro de suas atribuições e do fluxo local.</p><p class="note">O agente comunitário de saúde (ACS) fortalece o vínculo entre a equipe e a comunidade. O Programa Saúde na Escola (PSE) articula saúde e educação.</p></div><div class="learn-card sources"><strong>Referências oficiais</strong><ul><li><a href="https://www.gov.br/saude/pt-br/sus/sus" target="_blank" rel="noopener noreferrer">Ministério da Saúde — Sistema Único de Saúde</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/saps/atencao-primaria" target="_blank" rel="noopener noreferrer">Atenção Primária à Saúde</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/saes/desmad/raps/caps" target="_blank" rel="noopener noreferrer">CAPS</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/saps/esf/equipe-saude-da-familia/faq/qual-e-o-papel-do-agente-comunitario-de-saude" target="_blank" rel="noopener noreferrer">MS — Papel do ACS</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/saps/pse/pse/" target="_blank" rel="noopener noreferrer">MS — Programa Saúde na Escola</a></li><li><a href="https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2017/resolucao-no-553.pdf/view" target="_blank" rel="noopener noreferrer">Carta dos Direitos e Deveres da Pessoa Usuária da Saúde</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/saes/samu-192/samu-192/" target="_blank" rel="noopener noreferrer">SAMU 192</a></li><li><a href="https://www.esp.ms.gov.br/wp-content/uploads/2023/10/ACCR-EBOOK-1.pdf#page=33" target="_blank" rel="noopener noreferrer">ESP/MS — Classificação de risco</a></li><li><a href="https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus" target="_blank" rel="noopener noreferrer">Ouvidoria-Geral do SUS</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/saps/brasil-sorridente/saude-bucal-na-aps" target="_blank" rel="noopener noreferrer">MS — Saúde bucal na Atenção Primária</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/svsa/saude-ambiental/ace" target="_blank" rel="noopener noreferrer">MS — Agentes de Combate às Endemias</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/saes/drac/regulacao-do-acesso" target="_blank" rel="noopener noreferrer">MS — Regulação do acesso</a></li><li><a href="https://www.gov.br/saude/pt-br/composicao/sectics/daf/daf" target="_blank" rel="noopener noreferrer">MS — Assistência Farmacêutica</a></li></ul><p>Material de demonstração. Requer validação pela gestão e profissionais de saúde antes da publicação.</p></div>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.nav){if(screen==='home'&&['map','quiz'].includes(b.dataset.nav)){pendingMode=b.dataset.nav;go('role')}else go(b.dataset.nav);return}
 if(b.dataset.role&&profiles[b.dataset.role]){changeRole(b.dataset.role);if(pendingMode!=='map'||DATA.tutorial[role])go(pendingMode);else openTutorial(pendingMode);return}
 if(b.dataset.tutorialAnswer!==undefined&&screen==='tutorial'&&lesson===1){lessonChoice=b.dataset.tutorialAnswer;tutorial();document.querySelector('.manual-actions')?.scrollIntoView?.({block:'nearest',behavior:'smooth'});return}
 if(b.dataset.destination){engine?.select(b.dataset.destination);return}
 if(b.dataset.quizAnswer!==undefined){let i=S.quiz.length,v=Number(b.dataset.quizAnswer);if(screen!=='quiz'||quizReview!==null||!C.quiz[i]||v<0||v>=C.quiz[i].a.length)return;S.quiz.push(v);quizReview=i;reward('quiz'+i,v===C.quiz[i].correct?10:0);quiz();document.querySelector('.feedback')?.scrollIntoView?.({block:'nearest',behavior:'smooth'});return}
 if(b.dataset.rule!==undefined){const i=Number(b.dataset.rule);if(C.rules[i]){activeRule=i;rules();document.querySelector('[data-rule="'+i+'"]')?.focus({preventScroll:true})}return}
 switch(b.dataset.action){
  case 'settings':dialog.showModal();break;
  case 'close-settings':dialog.close();break;
  case 'reset':DATA=blank();try{localStorage.removeItem(PREVIOUS);localStorage.removeItem(LEGACY)}catch{}changeRole('citizen');dialog.close();go('home');break;
  case 'manual':openTutorial('home');break;
  case 'next-lesson':if(lesson===1&&lessonChoice!==(role==='agent'?'home':'ubsR'))break;if(lesson<2){lesson++;lessonChoice=null;tutorial();window.scrollTo({top:0,behavior:'auto'})}else finishTutorial();break;
  case 'previous-lesson':if(lesson>0){lesson--;lessonChoice=null;tutorial();window.scrollTo({top:0,behavior:'auto'})}break;
  case 'skip-tutorial':finishTutorial();break;
  case 'back':if(screen==='tutorial'){go(pendingMode==='home'?'home':'role');break}go('home');break;
  case 'toggle-dest':{const list=document.getElementById('dest-list');list.hidden=!list.hidden;b.setAttribute('aria-expanded',String(!list.hidden));if(!list.hidden)list.scrollIntoView?.({block:'nearest',behavior:'smooth'});break}
  case 'zoom-in':engine?.zoom(1);break;
  case 'zoom-out':engine?.zoom(-1);break;
  case 'focus':engine?.focus();break;
  case 'overview':engine?.overview();break;
  case 'next-map':dispose();map();break;
  case 'replay-map':S.map=[];save();dispose();map();break;
  case 'next-quiz':quizReview=null;quiz();window.scrollTo({top:0,behavior:'smooth'});break;
  case 'replay-quiz':S.quiz=[];quizReview=null;save();quiz();break;
 }
});
go('home');
})();
