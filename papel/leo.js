// Muñeco articulado de papel. Origen: centro de los pies. Alto ~1010 a escala 1.
import {PI,S,C,cl,mix,K,rc,ci,es,H,en,pon,pieza,az,traza} from './nucleo.js';
const mano=()=>[[-34,-30],[-10,-42],[20,-40],[38,-18],[40,14],[22,38],[-8,42],[-34,30],[-44,8],[-62,-8],[-58,-26],[-44,-24]];
const cabeza=()=>{const p=[];for(let i=0;i<30;i++){const a=i/30*2*PI,c=C(a),s=S(a);p.push([168*Math.sign(c)*Math.abs(c)**.8*(s>0?1-.13*s*s:1),182*Math.sign(s)*Math.abs(s)**.86])}return p};
const rizo=(r,n)=>()=>[...Array(n*4)].map((_,i)=>{const a=i/(n*4)*2*PI,q=r*(1+.09*S(i*PI/2+.4));return[C(a)*q,S(a)*q]});
function brazo(g,x,y,a,b,lado,manga,inv,h=1){en(g,x,y,1,a,()=>{en(g,0,150,1,b,()=>{en(g,0,150,1,0,()=>{H(g,'mano',mano,K.piel,0,20,{ex:-lado*h,z:.7})});H(g,'ante'+manga,()=>[[-37,-24],[37,-24],[33,140],[-33,140]],manga,0,0,{z:.7});H(g,'puno'+manga,rc(76,30,7),inv,0,132,{z:.3})});H(g,'braz'+manga,()=>[[-34,-34],[0,-48],[34,-34],[41,150],[20,178],[-20,178],[-41,150]],manga,0,0,{z:.9});H(g,'broche',ci(9),K.ama,0,146,{z:.3})})}
export function leo(g,x,y,e,o={}){const {t=0,bi=[.35,.3],bd=[-.35,-.3],cab=0,boca=0,feliz=.7,ceja=0,mx=0,my=0,casco,mandil,partes=0,habla=0}=o;
 const cam=casco?K.azu:mandil?K.rojo:K.crema,inv=casco?'#2f62a8':mandil?'#c23e30':'#e6dac0',q=Math.floor(t*12),par=(Math.floor(t*12)%43<2)||(q%71<2),re=.012*S(t*2.6),P=partes;
 en(g,x,y,e,0,()=>{
  for(const l of[-1,1]){H(g,'zap',()=>[[-52,18],[-50,-14],[-14,-26],[34,-24],[44,18]],K.tinta,l*70+l*P*160,-16+P*60,{ex:-l,z:.8});H(g,'pier',()=>[[-46,-115],[46,-115],[38,110],[-38,110]],K.mar,l*64+l*P*120,-140,{z:.8,r:l*P*.3})}
  brazo(g,-150-P*150,-548-P*40,bi[0],bi[1],-1,cam,inv);if(!o.del)brazo(g,150+P*150,-548-P*40,bd[0],bd[1],1,cam,inv);
  en(g,0,-215,1+re*.4,0,()=>{H(g,'tor'+cam,()=>[[-58,-372],[58,-372],[150,-340],[176,-290],[160,0],[0,14],[-160,0],[-176,-290],[-150,-340]],cam,0,0,{z:1.2});
   if(casco){H(g,'chal',()=>[[-52,-352],[-20,-352],[-10,-60],[-150,-40],[-158,-290]],K.nar,0,0,{z:.6});H(g,'chal2',()=>[[52,-352],[20,-352],[10,-60],[150,-40],[158,-290]],K.nar,0,0,{z:.6});for(const l of[-1,1])H(g,'cinta',rc(134,30,3),K.ama,l*82,-150,{z:.2,r:l*-.04})}
   else if(mandil){H(g,'mand',()=>[[-88,-290],[88,-290],[104,-190],[140,10],[-140,10],[-104,-190]],K.crema,0,0,{z:.7});H(g,'bols',rc(120,74,12),'#eadfc4',0,-70,{z:.3})}
   else{H(g,'tapeta',rc(30,300,4),'#efe5cd',0,-170,{z:.25});for(let i=0;i<4;i++)H(g,'boton',ci(8),K.mar,0,-280+i*72,{z:.2})}
   H(g,'cuello',rc(92,110,20),K.piel2,0,-385-P*60,{z:.3});if(!mandil)for(const l of[-1,1])H(g,'solapa'+cam,()=>[[-62,-34],[20,-40],[56,22],[-8,54]],cam,l*46,-352,{ex:-l,z:.7})});
  if(o.del)brazo(g,150,-548,bd[0],bd[1],1,cam,inv);
  en(g,0,-640-P*70,1,cab+.012*S(t*3.1),()=>{en(g,0,-150,1,0,()=>{
   if(!casco)H(g,'pelo0',()=>rizo(196,11)(),'#1a141d',0,-52,{z:1,ey:.92});
   for(const l of[-1,1]){H(g,'oreja',ci(34,44),K.piel2,l*172+l*P*70,14,{z:.6});H(g,'oreja2',ci(17,25),'#c07f52',l*172+l*P*70,16,{z:0})}
   H(g,'cabeza',cabeza,K.piel,0,0,{z:1.2,amp:1.2});
   for(const l of[-1,1])H(g,'chapa',ci(30,21),'#f0967c',l*104+mx*8,72,{z:0,a:.75});
   for(const l of[-1,1]){const X=l*68+mx*12,Y=2+my*8;H(g,'ojo',ci(39,45),'#fffdf6',X,Y,{z:.25,ey:par?.12:1});if(!par){H(g,'pupila',ci(21,24),K.pelo,X+mx*13+l*-3,Y+my*13+2,{z:0});H(g,'brillo',ci(6.5),'#fff',X+mx*13+l*-3+8,Y+my*13-7,{z:0})}
    H(g,'ceja',()=>[[-44,8],[-30,-13],[14,-17],[46,-4],[42,9],[8,3],[-26,10]],K.pelo,X,-62-ceja*18+my*4+habla*-5,{ex:-l,r:l*(feliz<.3?.2:-.05),z:.3})}
   H(g,'nariz',()=>[[-8,-34],[10,-34],[25,14],[14,27],[-15,27],[-25,14]],K.piel2,mx*20,48+my*6,{z:.35});
   const B=[mx*14,112+my*5];
   if(boca<.14){feliz<.3?H(g,'btriste',()=>[[-46,14],[-24,-6],[24,-6],[46,14],[22,6],[-22,6]],'#7c2a2a',...B,{z:0}):H(g,'bson',()=>[[-60,-13],[-34,6],[0,13],[34,6],[60,-13],[40,18],[0,31],[-40,18]],'#7c2a2a',...B,{z:0})}
   else{const w=boca<.38?0:boca<.68?1:2,f=[[40,15],[50,26],[56,39]][w];H(g,'boca'+w,()=>{const p=ci(f[0],f[1]);return p.map(([x,y])=>[x,y<0?y*.55:y])},'#6b1f2a',...B,{z:0,den:(c)=>{c.fillStyle='#fffaf0';c.fillRect(-60,-60,120,60-f[1]*.12);c.fillStyle='#e8697a';c.beginPath();c.ellipse(0,f[1]*.95,f[0]*.62,f[1]*.52,0,0,7);c.fill()}})}
   if(casco){H(g,'patL',()=>[[-14,-60],[20,-60],[12,40],[-10,30]],K.pelo,-160,-36,{z:.3});H(g,'patR',()=>[[14,-60],[-20,-60],[-12,40],[10,30]],K.pelo,160,-36,{z:.3});H(g,'casco',()=>{const p=[];for(let i=0;i<=20;i++)p.push([C(PI+i/20*PI)*190,S(PI+i/20*PI)*166]);return p},K.ama,0,-86,{z:1});H(g,'cascoN',()=>[[-26,-176],[26,-176],[34,0],[-34,0]],'#fbd76b',0,-86,{z:.5});H(g,'visera',rc(452,42,20),'#eeb02c',0,-84,{z:1})}
   else{// flequillo de rizos: tres tonos de papel
    en(g,0,-P*110,1,0,()=>{[[-150,-66,54,0],[150,-66,54,1],[-128,-128,66,1],[130,-128,66,0],[-62,-172,72,0],[14,-186,76,1],[82,-166,68,0],[-98,-88,50,2],[-34,-112,58,1],[36,-120,60,2],[100,-94,50,1],[2,-150,50,2],[-70,-140,44,2],[72,-146,44,2]].forEach(([X,Y,r,k],i)=>{H(g,'riz'+i,rizo(r,5+i%3),['#241c26','#30252f','#43333d'][k],X,Y,{z:.45,r:.03*S(t*2.2+i),den:c=>{c.strokeStyle='rgba(255,235,220,.13)';c.lineWidth=5;c.beginPath();for(let a=0;a<9;a+=.3){const q=r*(.16+a*.075);c.lineTo(C(a+i)*q,S(a+i)*q)}c.stroke()}})})})}
  })})})}
