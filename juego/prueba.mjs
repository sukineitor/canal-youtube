import assert from 'assert';import * as R from './reglas.js';
assert.equal(R.RUTA.length,52);assert.equal(new Set(R.RUTA.map(String)).size,52);
for(let i=0;i<52;i++){const[a,b]=[R.RUTA[i],R.RUTA[(i+1)%52]];assert(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))==1)}
for(let c=0;c<4;c++){const a=R.celda(c,50),b=R.celda(c,51);assert.equal(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),1,'pasillo '+c)}
let e=R.nueva([1,1,0,0]);assert.deepEqual(R.puede(e,0,5),[]);assert.equal(R.puede(e,0,6).length,4);
e.f[0][0]=54;assert.deepEqual(R.puede(e,0,3),[]);assert(R.mueve(e,0,0,2).meta);
e=R.nueva([1,1,0,0]);e.f[0][0]=14;e.f[1][0]=4;let m=R.mueve(e,0,0,3);assert.equal(m.come.length,1);assert.equal(e.f[1][0],-1);assert(m.otra);
e=R.nueva([1,1,0,0]);e.f[0][0]=10;e.f[1][0]=0;m=R.mueve(e,0,0,3);assert.equal(m.come.length,0,'seguro');
const cn=Array(7).fill(0);for(let i=0;i<120000;i++)cn[R.dado()]++;for(let i=1;i<7;i++)assert(Math.abs(cn[i]/20000-1)<.04);
const g=[0,0,0,0];let tt=0;for(let k=0;k<3000;k++){const e=R.nueva([1,1,1,1]);e.turno=k%4;let n=0;while(!R.acabo(e)){assert(++n<20000);const c=e.turno,d=R.dado();e.seis=d==6?e.seis+1:0;if(e.seis==3){R.sigue(e);continue}const o=R.puede(e,c,d);if(!o.length){if(d!=6)R.sigue(e);continue}const r=R.mueve(e,c,R.robot(e,c,d),d);if(!r.otra)R.sigue(e)}g[e.gana[0]]++;tt+=n}
for(const n of[2]){const e=R.nueva([1,0,1,0],n);let k=0;while(!R.acabo(e)){assert(++k<9000);const c=e.turno,d=R.dado(),o=R.puede(e,c,d);if(!o.length){if(d!=6)R.sigue(e);continue}if(!R.mueve(e,c,R.robot(e,c,d),d).otra)R.sigue(e);assert([0,2].includes(e.turno))}console.log('rápida',k)}
console.log('ok; victorias por color',g,'tiradas por partida',tt/3000|0);
