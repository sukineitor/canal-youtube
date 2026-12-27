import * as R from './reglas.js';import {tablero,ficha,dadoP,XY,Q,COL} from './papel/tablero.js';import {capa,H,ci,K} from './papel/nucleo.js';
const $=s=>document.querySelector(s),es=ms=>new Promise(r=>setTimeout(r,ms)),NOM=['Rojo','Azul','Amarillo','Verde'],poco=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('h1').innerHTML='LUDO DE PAPEL'.split(' ').map(w=>`<b aria-hidden="true">${[...w].map(c=>`<span>${c}</span>`).join('')}</b>`).join('');
let cfg={j:'1,2,0,0',f:'2',s:1};try{Object.assign(cfg,JSON.parse(localStorage.ludo||'{}'))}catch{}
const guarda=()=>{try{localStorage.ludo=JSON.stringify(cfg)}catch{}};
for(const[id,k]of[['#oj','j'],['#of','f']]){const p=()=>document.querySelectorAll(id+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==cfg[k]));$(id).onclick=e=>{const v=e.target.dataset.v;if(v){cfg[k]=v;guarda();p()}};p()}
let ac;const tono=(f,d=.09,t=0,v=.12,ty='triangle')=>{if(!cfg.s||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+d)};
const son={paso:i=>tono(420+i*35,.06),dado:()=>{for(let i=0;i<6;i++)tono(150+i%2*70,.04,i*.07,.1,'square')},come:()=>[600,430,300,190].forEach((f,i)=>tono(f,.14,i*.09)),meta:()=>[523,659,784,1047].forEach((f,i)=>tono(f,.2,i*.1))};
const m=$('#mesa'),g=m.getContext('2d'),gd=$('#d canvas').getContext('2d');let e,P=0,anim=null,activas=[],elige=null,lanza=null,cara=1,giro=0;
const sitio=(c,i)=>{if(anim&&anim.c==c&&anim.i==i)return[anim.x,anim.y,anim.h];return[...XY(...R.celda(c,e.f[c][i],i)),0]};
function pinta(t=0){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1000,1000);const s=capa('mesa',1000,1000,h=>{h.translate(500,500);tablero(h)});g.drawImage(s.c,0,0);g.translate(500,500);
 const L=[];e.f.forEach((f,c)=>e.jug[c]&&f.forEach((p,i)=>L.push({c,i,p,...Object.fromEntries(sitio(c,i).map((v,k)=>['xyh'[k],v]))})));
 for(const a of L){if(a.h)continue;const v=L.filter(b=>!b.h&&Math.abs(b.x-a.x)<2&&Math.abs(b.y-a.y)<2);if(v.length>1&&a.e==null)v.forEach((b,k)=>{b.e=.78;b.dx=(k%2-.5)*Q*.42;b.dy=v.length>2?((k>>1)-.5)*Q*.4:0})}
 L.sort((a,b)=>a.y+(a.dy||0)-b.y-(b.dy||0)+(a.h?900:0)-(b.h?900:0));for(const a of L){const on=elige&&a.c==e.turno&&activas.includes(a.i),x=a.x+(a.dx||0),y=a.y+(a.dy||0);if(on)H(g,'aro',ci(Q*.5),'#fff',x,y,{b:5,z:1.2,e:1+.12*Math.sin(t/160),a:.95});ficha(g,a.c,x,y,a.e||1.05,a.h||(on&&!poco?.16+.16*Math.abs(Math.sin(t/220)):0));a.X=x;a.Y=y}pinta.L=L;
 gd.setTransform(1.12,0,0,1.12,88,88);gd.clearRect(-90,-90,180,180);dadoP(gd,cara,0,0,1,giro,COL[e.turno]==K.ama?'#fbe3a0':K.crema)}
let vivo=0;const bucle=t=>{if(!vivo)return;pinta(t);requestAnimationFrame(bucle)};
const di=(s)=>{$('#a').textContent=s},quien=c=>e.jug[c]==2?`Robot ${NOM[c].toLowerCase()}`:e.jug.filter(x=>x==1).length==1?'Tu turno':`Turno: ${NOM[c]}`;
async function va(c,i,xs,dur){for(const[n,[x,y]]of xs.entries()){const x0=anim.x,y0=anim.y,t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/dur);anim.x=x0+(x-x0)*k;anim.y=y0+(y-y0)*k;anim.h=poco?.01:.01+.5*Math.sin(k*Math.PI);if(k>=1)break;await new Promise(requestAnimationFrame)}son.paso(n)}}
async function tira(){son.dado();for(let i=0;i<(poco?1:9);i++){cara=1+(cara+Math.floor(Math.random()*5))%6;giro=(i-4)*.35;await es(55)}giro=0;cara=R.dado();return cara}
async function partida(){const id=++P;e=R.nueva(cfg.j.split(',').map(Number),+cfg.f);const orden=e.jug.map(Boolean);if(orden[1]&&!orden[2]){e.jug=[e.jug[0],0,e.jug[1],0]}
 $('#ini').style.display='none';$('#j').style.display='flex';di('¡Empieza!');if(!vivo){vivo=1;requestAnimationFrame(bucle)}
 while(id==P&&!R.acabo(e)){const c=e.turno,bot=e.jug[c]==2;$('#q').innerHTML=`<b style="background:${COL[c]}"></b>${quien(c)}`;
  if(bot)await es(420);else{di(e.seis?'¡Otra vez! Toca el dado.':'Toca el dado para lanzar.');$('#d').classList.add('ya');await new Promise(r=>lanza=r);lanza=null;$('#d').classList.remove('ya')}if(id!=P)return;
  const d=await tira();if(id!=P)return;e.seis=d==6?e.seis+1:0;if(e.seis==3){di('Tres 6 seguidos: pierde el turno.');await es(1100);if(id!=P)return;R.sigue(e);continue}
  const o=R.puede(e,c,d);if(!o.length){di(e.f[c].every(p=>p<0||p==56)?`Salió ${d}. Necesita un 6 para sacar ficha.`:`Salió ${d}. No puede mover.`);await es(bot?800:1000);if(id!=P)return;if(d!=6)R.sigue(e);continue}
  let i;if(bot){di(`Sacó ${d}.`);await es(350);i=R.robot(e,c,d)}else if(o.length==1||new Set(o.map(k=>e.f[c][k])).size==1)i=o[0];else{di(`Salió ${d}. Elige qué ficha mover.`);activas=o;$('#el').replaceChildren(...o.map(k=>{const b=document.createElement('button'),p=e.f[c][k];b.textContent=p<0?'Sacar ficha':p+d==56?'Llegar a la meta':`Ficha en ${p+1} → ${p+d+1}`;b.onclick=()=>elige?.(k);return b}));i=await new Promise(r=>elige=r);elige=null;$('#el').replaceChildren()}if(id!=P)return;
  const a=e.f[c][i],[x,y]=XY(...R.celda(c,a,i)),ps=[];for(let p=a<0?0:a+1;p<=(a<0?0:a+d);p++)ps.push(XY(...R.celda(c,p,i)));anim={c,i,x,y,h:.01};await va(c,i,ps,poco?40:a<0?260:135);if(id!=P){anim=null;return}
  const res=R.mueve(e,c,i,d);anim=null;if(res.come.length){son.come();di(`¡${NOM[c]} mandó a casa a ${NOM[res.come[0][0]].toLowerCase()}!`);await es(800)}else if(res.meta){son.meta();di('¡Ficha en la meta!');await es(700)}if(id!=P)return;
  if(R.acabo(e)||(res.fin&&e.jug.filter(x=>x==1).length==1&&e.jug[c]==1))break;if(!res.otra)R.sigue(e)}
 if(id!=P)return;const w=e.gana[0],solo=e.jug.filter(x=>x==1).length==1,yo=e.jug[w]==1;son.meta();$('#f h2').textContent=solo?(yo?'¡Ganaste! 🎉':'Esta vez ganó el robot'):`¡Ganó ${NOM[w]}! 🎉`;$('#f p').textContent=solo&&!yo?'Fue solo un juego. ¿Revancha?':'Buena partida. ¿Otra más?';$('#f').showModal()}
const inicio=()=>{P++;lanza?.();elige?.(0);lanza=elige=anim=null;vivo=0;$('#el').replaceChildren();$('#d').classList.remove('ya');$('#j').style.display='none';$('#ini').style.display=''};
$('#go').onclick=()=>{ac||=new(window.AudioContext||webkitAudioContext)();ac.resume();partida()};$('#d').onclick=()=>lanza?.();
m.onclick=ev=>{if(!elige){lanza?.();return}const b=m.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width*1000-500,y=(ev.clientY-b.top)/b.height*1000-500;let n=null,dm=Q*.95;for(const a of pinta.L)if(a.c==e.turno&&activas.includes(a.i)){const q=Math.hypot(a.X-x,a.Y-y-10);if(q<dm){dm=q;n=a.i}}if(n!=null)elige(n)};
const ps=()=>$('#so').textContent='Sonido: '+(cfg.s?'sí':'no');ps();$('#so').onclick=()=>{cfg.s=cfg.s?0:1;guarda();ps()};$('#re').onclick=()=>$('#r').showModal();$('#r button').onclick=()=>$('#r').close();$('#sa').onclick=inicio;
$('#f').oncancel=v=>v.preventDefault();$('#ot').onclick=()=>{$('#f').close();partida()};$('#vo').onclick=()=>{$('#f').close();inicio()};
$('#co').onclick=async()=>{const u=location.origin+'/',t='Juega Ludo de Papel gratis, sin registro:';try{if(navigator.share)await navigator.share({title:'Ludo de Papel',text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);$('#co').textContent='¡Enlace copiado!'}}catch{}};
window.__ludo={get e(){return e},set cara(v){cara=v}};
