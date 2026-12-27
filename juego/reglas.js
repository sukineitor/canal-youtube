// Reglas del Ludo, sin dibujo. Avance: -1 en casa, 0..50 vuelta, 51..55 pasillo, 56 meta.
export const RUTA=[];const r=(a,b,f)=>{for(let i=a;a<b?i<=b:i>=b;i+=a<b?1:-1)RUTA.push(f(i))};
r(1,5,i=>[i,6]);r(5,0,i=>[6,i]);RUTA.push([7,0]);r(0,5,i=>[8,i]);r(9,14,i=>[i,6]);RUTA.push([14,7]);r(14,9,i=>[i,8]);r(9,14,i=>[8,i]);RUTA.push([7,14]);r(14,9,i=>[6,i]);r(5,0,i=>[i,8]);RUTA.push([0,7],[0,6]);
export const PAS=[0,1,2,3].map(c=>[1,2,3,4,5,6].map(i=>[[i,7],[7,i],[14-i,7],[7,14-i]][c]));
export const CASA=[[0,0],[9,0],[9,9],[0,9]],SEG=new Set([0,8,13,21,26,34,39,47]);
export const anillo=(c,p)=>p>=0&&p<=50?(c*13+p)%52:-1;
export const celda=(c,p,i)=>p<0?[CASA[c][0]+1.5+(i%2)*2,CASA[c][1]+1.5+(i>>1)*2]:p<=50?RUTA[anillo(c,p)]:PAS[c][p-51];
export const nueva=(jug,n=4)=>({jug,f:[0,1,2,3].map(()=>Array(n).fill(-1)),turno:jug.findIndex(Boolean),dado:0,seis:0,gana:[]});
export const puede=(e,c,d)=>e.f[c].map((p,i)=>(p<0?d==6:p+d<=56)?i:-1).filter(i=>i>=0);
export function mueve(e,c,i,d){const a=e.f[c][i],p=a<0?0:a+d;e.f[c][i]=p;const come=[],n=anillo(c,p);if(n>=0&&!SEG.has(n))e.f.forEach((g,k)=>k!=c&&g.forEach((q,j)=>{if(anillo(k,q)==n){g[j]=-1;come.push([k,j])}}));const meta=p==56,fin=e.f[c].every(x=>x==56);if(fin&&!e.gana.includes(c))e.gana.push(c);return{a,p,come,meta,fin,otra:!fin&&(d==6||come.length>0||meta)}}
export function sigue(e){e.seis=0;do e.turno=(e.turno+1)%4;while(!e.jug[e.turno]||e.gana.includes(e.turno));return e.turno}
export const acabo=e=>e.jug.filter(Boolean).length-e.gana.length<=1;
const riesgo=(e,c,p)=>{const n=anillo(c,p);if(n<0||SEG.has(n))return 0;let k=0;e.f.forEach((g,o)=>o!=c&&e.jug[o]&&g.forEach(q=>{const m=anillo(o,q);if(m>=0){const d=(n-m+52)%52;if(d>0&&d<=6&&q+d<=50)k++}}));return k};
export function robot(e,c,d){const op=puede(e,c,d);let m=op[0],v=-1e9;for(const i of op){const a=e.f[c][i],p=a<0?0:a+d,n=anillo(c,p);let s=p*.1;if(a<0)s+=14;if(p==56)s+=20;if(p>50&&a<=50)s+=9;if(n>=0&&SEG.has(n))s+=5;if(n>=0&&!SEG.has(n))e.f.forEach((g,o)=>o!=c&&g.forEach(q=>{if(anillo(o,q)==n)s+=18+q*.25}));s+=(riesgo(e,c,a)-riesgo(e,c,p))*(4+a*.12);if(s>v){v=s;m=i}}return m}
export const dado=()=>{const b=new Uint8Array(1);do crypto.getRandomValues(b);while(b[0]>=252);return b[0]%6+1}; // justo: 1 de cada 6
