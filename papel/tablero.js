import {PI,S,C,K,rc,ci,es,H,Tx,en,pieza,pon} from './nucleo.js';
import {RUTA,PAS,CASA,SEG} from '../juego/reglas.js';
export const Q=62,COL=[K.rojo,K.azu,K.ama,K.ver],OSC=['#b53629','#285a9c','#d49a1c','#2d7d4c'],XY=(x,y)=>[(x-7)*Q,(y-7)*Q];
export function tablero(g){H(g,'tb0',rc(Q*15+34,Q*15+34,26),K.tinta,0,0,{z:2.2});H(g,'tb1',rc(Q*15+8,Q*15+8,14),'#e8d9b5',0,0,{z:.3});
 CASA.forEach(([x,y],c)=>{const[a,b]=XY(x+2.5,y+2.5);H(g,'tc'+c,rc(Q*6-8,Q*6-8,30),COL[c],a,b,{z:1});H(g,'tcb',rc(Q*4.4,Q*4.4,40),K.crema,a,b,{z:.8});for(let i=0;i<4;i++)H(g,'tcp'+c,ci(Q*.55),OSC[c],a+(i%2-.5)*2*Q,b+((i>>1)-.5)*2*Q,{z:0,a:.28})});
 RUTA.forEach(([x,y],i)=>{const[a,b]=XY(x,y),c=i%13==0?i/13:-1;H(g,'tk'+(c<0?i%2:'c'+c),rc(Q-7,Q-7,7),c<0?['#fffaf0','#f8eed6'][i%2]:COL[c],a,b,{z:.35});if(SEG.has(i))H(g,'te'+(c<0),es(5,Q*.33,Q*.15),c<0?'#cdbb92':K.crema,a,b,{z:.25})});
 PAS.forEach((p,c)=>p.slice(0,5).forEach(([x,y])=>H(g,'tk c'+c,rc(Q-7,Q-7,7),COL[c],...XY(x,y),{z:.35})));
 for(let c=0;c<4;c++)H(g,'tm'+c,()=>[[-Q*1.5+3,-Q*1.5+8],[-6,0],[-Q*1.5+3,Q*1.5-8]],COL[c],0,0,{r:c*PI/2,z:.6});H(g,'tm5',es(8,Q*.52,Q*.36),K.crema,0,0,{z:.8})}
export function ficha(g,c,x,y,e=1,alto=0){H(g,'fichS',ci(Q*.34,Q*.2),'rgba(40,20,50,.35)',x,y+Q*.24,{z:0,e:e*(1-alto*.3)});en(g,x,y-alto*Q*.9,e,0,()=>{H(g,'ficha'+c,()=>{const p=[];for(let i=0;i<=16;i++){const a=PI*.86+i/16*PI*1.28;p.push([C(a)*Q*.36,-Q*.22+S(a)*Q*.36])}p.push([Q*.1,Q*.34],[0,Q*.4],[-Q*.1,Q*.34]);return p},COL[c],0,0,{b:4,z:.8,amp:.6});H(g,'fichB',ci(Q*.17),K.crema,0,-Q*.22,{z:.2});H(g,'fichO'+c,ci(Q*.09),OSC[c],0,-Q*.22,{z:0})})}
const PT={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
export const dadoP=(g,n,x,y,e,r=0,col=K.crema)=>en(g,x,y,e,r,()=>{H(g,'dd'+col,rc(130,130,26),col,0,0,{z:1.5});(PT[n]||[]).forEach(([a,b])=>H(g,'ddp',ci(13),K.tinta,a*34,b*34,{z:.15}))});
