/* Mundo 2D ilustrado. Coordenadas referentes à arte de 1536 × 1024. */
(()=>{
'use strict';
const W=1536,H=1024;
const SITES={
  ubsR:{label:[352,132],box:[230,85,494,270],node:'ubsR'},
  school:{label:[970,106],box:[595,25,1330,265],node:'school'},
  home:{label:[165,400],box:[24,355,285,590],node:'home'},
  ubs:{label:[466,391],box:[351,340,594,595],node:'ubs'},
  caps:{label:[780,365],box:[650,322,952,596],node:'caps'},
  hospital:{label:[1241,320],box:[1006,267,1520,598],node:'hospital'},
  pharmacy:{label:[279,702],box:[150,668,398,882],node:'pharmacy'},
  regulation:{label:[955,657],box:[776,605,1155,884],node:'regulation'},
  samu:{label:[1365,681],box:[1198,623,1515,881],node:'samu'}
};
// Eixos de circulação desenhados sobre as ruas visíveis na ilustração.
// Cada conexão corresponde a um trecho de rua, sem atravessar os prédios.
const N={
  tL:[332,296],ubsR:[360,296],tC:[619,296],school:[944,296],tR:[966,297],
  vL:[331,419],vC:[618,451],vR:[952,422],
  home:[166,622],mL:[315,622],mBL:[397,622],ubs:[468,622],mC:[616,622],mBC:[735,622],caps:[781,622],mR:[995,622],mBR:[1157,622],hospital:[1253,622],
  bVL:[432,770],bVC:[744,769],bVR:[1174,770],
  pharmacy:[276,912],bL:[414,912],bC:[744,912],regulation:[958,912],bR:[1195,912],samu:[1392,912]
};
const groups=[
 ['tL','ubsR','tC','school','tR'],
 ['tL','vL','mL'],['tC','vC','mC'],['tR','vR','mR'],
 ['home','mL','mBL','ubs','mC','mBC','caps','mR','mBR','hospital'],
 ['mBL','bVL','bL'],['mBC','bVC','bC'],['mBR','bVR','bR'],
 ['pharmacy','bL','bC','regulation','bR','samu']
];
const adj={};for(const n of Object.keys(N))adj[n]=[];
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
for(const row of groups)for(let i=1;i<row.length;i++){let a=row[i-1],b=row[i],d=dist(N[a],N[b]);adj[a].push([b,d]);adj[b].push([a,d])}
function route(from,to){if(!SITES[from]||!SITES[to])throw Error('Local inválido');const start=SITES[from].node,goal=SITES[to].node,score={[start]:0},prev={},open=new Set(Object.keys(N));while(open.size){let a=[...open].sort((x,y)=>(score[x]??Infinity)-(score[y]??Infinity))[0];if(!Number.isFinite(score[a]))break;open.delete(a);if(a===goal)break;for(const [b,cost] of adj[a]){if(open.has(b)&&(score[b]??Infinity)>score[a]+cost){score[b]=score[a]+cost;prev[b]=a}}}if(!Number.isFinite(score[goal]))throw Error('Caminho indisponível');let nodes=[goal];while(nodes[0]!==start)nodes.unshift(prev[nodes[0]]);return nodes.map(n=>N[n].slice())}
function pathMeasure(path){let distances=[0];for(let i=1;i<path.length;i++)distances.push(distances[i-1]+dist(path[i-1],path[i]));return {distances,total:distances.at(-1)}}
function pointAt(path,measure,len){if(path.length===1)return path[0].slice();let i=1;while(i<measure.distances.length-1&&measure.distances[i]<len)i++;const a=path[i-1],b=path[i],d=measure.distances[i]-measure.distances[i-1],t=d?(len-measure.distances[i-1])/d:0;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function attach(viewport,places,{start='home',role='citizen',allowHome=false,onSelect=()=>{},onPosition=()=>{}}={}){
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;let current=start,position=N[SITES[start].node].slice(),busy=false,locked=false,disposed=false,frame=0,level=1,follows=true,base=1080,zoomWidth=1080,drag=null,dragging=false,selected=null;
 viewport.innerHTML='<div class="world-map" id="world-map"><img class="city-img" src="assets/cidade.webp" alt="Cidade virtual ilustrada com unidades de saúde, hospital, escola e residências" draggable="false"><canvas class="route-canvas" width="'+W+'" height="'+H+'" aria-hidden="true"></canvas><div class="ambient-layer" aria-hidden="true"><span class="river-shimmer"></span><span class="bird bird-a"></span><span class="bird bird-b"></span><span class="traffic red-car car-a"></span><span class="traffic blue-car car-b"></span><span class="traffic ambulance car-c"></span><span class="traffic blue-car car-d"></span></div><div class="avatar-map" aria-label="Personagem"><span class="avatar-sprite '+(role==='agent'?'agent':'citizen')+'" aria-hidden="true"></span></div>'+places.map(p=>{const s=SITES[p.id];return '<button class="map-pin '+(p.id==='home'?'home-pin':'')+'" data-site="'+p.id+'" style="left:'+s.label[0]/W*100+'%;top:'+s.label[1]/H*100+'%" title="'+p.name+'" aria-label="'+p.name+'" '+(p.id==='home'&&!allowHome?'disabled':'')+'><span class="pin-dot" aria-hidden="true"></span>'+p.name+'</button>'}).join('')+'</div>';
 const world=viewport.querySelector('.world-map'),canvas=viewport.querySelector('.route-canvas'),ctx=canvas.getContext('2d'),avatar=viewport.querySelector('.avatar-map'),pins=[...viewport.querySelectorAll('.map-pin')];
 function paintAvatar(){avatar.style.left=position[0]/W*100+'%';avatar.style.top=position[1]/H*100+'%';onPosition(position.slice())}
 function center(pos=position){if(disposed||level===0)return;viewport.scrollLeft=Math.max(0,pos[0]/W*world.clientWidth-viewport.clientWidth/2);viewport.scrollTop=Math.max(0,pos[1]/H*world.clientHeight-viewport.clientHeight*.55)}
 function widthFor(l){let vw=viewport.clientWidth||390,vh=viewport.clientHeight||400;const tablet=window.matchMedia?.("(min-width:600px) and (max-width:1199px), (min-width:1200px) and (max-width:1400px) and (pointer:coarse)")?.matches??false;base=Math.max(tablet?1240:1080,Math.round(vw*(tablet?1.18:1.12)),Math.round(vh*1.45));return l===0?Math.min(vw,vh*W/H):base*(1+(l-1)*.32)}
 function setZoom(next,focus=false){if(disposed)return;const oldW=world.clientWidth||zoomWidth,oldH=world.clientHeight||oldW*H/W,relative=[(viewport.scrollLeft+viewport.clientWidth/2-world.offsetLeft)/oldW,(viewport.scrollTop+viewport.clientHeight/2-world.offsetTop)/oldH];level=Math.max(0,Math.min(3,next));zoomWidth=Math.round(widthFor(level));world.style.width=zoomWidth+'px';world.style.marginLeft=Math.max(0,(viewport.clientWidth-zoomWidth)/2)+'px';world.style.marginTop=Math.max(0,(viewport.clientHeight-zoomWidth*H/W)/2)+'px';world.classList.toggle('overview-small',level===0&&zoomWidth<660);const tablet=window.matchMedia?.("(min-width:600px) and (max-width:1199px), (min-width:1200px) and (max-width:1400px) and (pointer:coarse)")?.matches??false;const size=Math.max(26,Math.min(tablet?152:110,zoomWidth*(tablet?.092:.072)));avatar.style.height=size+'px';avatar.style.width=(size*.75)+'px';if(level===0){viewport.scrollLeft=0;viewport.scrollTop=0}else if(focus){center()}else{viewport.scrollLeft=Math.max(0,relative[0]*world.clientWidth-viewport.clientWidth/2);viewport.scrollTop=Math.max(0,relative[1]*world.clientHeight-viewport.clientHeight/2)}}
 function highlight(site){selected=site;pins.forEach(p=>p.classList.toggle('selected',p.dataset.site===site))}
 function drawPath(path,offset=0){ctx.clearRect(0,0,W,H);if(path.length<2)return;ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='rgba(6,36,94,.9)';ctx.lineWidth=12;ctx.stroke();ctx.setLineDash([17,11]);ctx.lineDashOffset=offset;ctx.strokeStyle='#ffcf35';ctx.lineWidth=7;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0}
 function choose(id){if(disposed||busy||locked||(!allowHome&&id==='home')||!SITES[id])return;onSelect(id)}
 function onClick(e){if(dragging){e.preventDefault();e.stopImmediatePropagation();dragging=false;return}const pin=e.target.closest?.('[data-site]');if(pin){choose(pin.dataset.site);return}const r=world.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;const hit=Object.entries(SITES).find(([id,s])=>(allowHome||id!=='home')&&x>=s.box[0]&&x<=s.box[2]&&y>=s.box[1]&&y<=s.box[3]);if(hit)choose(hit[0])}
 function down(e){if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};dragging=false}
 function move(e){if(!drag)return;if(!e.buttons){drag=null;viewport.classList.remove('dragging');return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>7){dragging=true;follows=false;viewport.classList.add('dragging');viewport.scrollLeft=drag.left-dx;viewport.scrollTop=drag.top-dy;e.preventDefault()}}
 function up(){drag=null;viewport.classList.remove('dragging')}
 function cancelFollow(){if(!busy)follows=false}
 world.addEventListener('click',onClick);viewport.addEventListener('pointerdown',down);viewport.addEventListener('pointermove',move);viewport.addEventListener('pointerup',up);viewport.addEventListener('pointerleave',up);viewport.addEventListener('touchstart',cancelFollow,{passive:true});viewport.addEventListener('wheel',cancelFollow,{passive:true});
 function resize(){setZoom(level,true)}window.addEventListener('resize',resize);
 paintAvatar();setZoom(1,true);
 return {
   select:choose,
   move(id,done){if(disposed||busy||locked||!SITES[id])return;busy=true;follows=true;highlight(id);pins.forEach(p=>p.disabled=true);const path=route(current,id),measure=pathMeasure(path);drawPath(path);avatar.classList.add('walking');const when=performance.now(),duration=reduced?200:Math.max(700,Math.min(5600,measure.total*3.8));let lastPaint=0;
     if(level===0)setZoom(1,true);function tick(now){if(disposed)return;const t=Math.max(0,Math.min(1,(now-when)/duration));const next=pointAt(path,measure,measure.total*t);if(Math.abs(next[0]-position[0])>.25)avatar.classList.toggle('facing-left',next[0]<position[0]);position=next;paintAvatar();if(follows)center();if(!reduced&&now-lastPaint>80){drawPath(path,-(now-when)/35);lastPaint=now;}if(t<1)frame=requestAnimationFrame(tick);else{current=id;busy=false;avatar.classList.remove('walking');drawPath(path,0);pins.forEach(p=>p.disabled=(!allowHome&&p.dataset.site==='home')||locked);done?.()}}frame=requestAnimationFrame(tick)},
   lock(){locked=true;pins.forEach(p=>p.disabled=true)},
   zoom(delta){setZoom(level+delta,true)},overview(){setZoom(0)},focus(){setZoom(Math.max(1,level),true);follows=true},getPosition(){return position.slice()},
   dispose(){disposed=true;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);world.removeEventListener('click',onClick);viewport.removeEventListener('pointerdown',down);viewport.removeEventListener('pointermove',move);viewport.removeEventListener('pointerup',up);viewport.removeEventListener('pointerleave',up);viewport.removeEventListener('touchstart',cancelFollow);viewport.removeEventListener('wheel',cancelFollow)}
 }
}
window.MapGame={attach,route,pathMeasure,pointAt,SITES,N};
})();
