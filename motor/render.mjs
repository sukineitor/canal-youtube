// node render.mjs <carpeta con linea.json y audio.wav> <salida.mp4> [--hoja]  (--hoja: solo una hoja de contactos para revisar)
import {createRequire} from 'module';import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const aqui=path.dirname(fileURLToPath(import.meta.url)),[dir,sal,hoja]=process.argv.slice(2),FPS=30,N=4;
const linea=JSON.parse(fs.readFileSync(dir+'/linea.json')),lg=path.join(aqui,'../recursos/kova-logo.png');
const logo=fs.existsSync(lg)?'data:image/png;base64,'+fs.readFileSync(lg,'base64'):null;
const b=await chromium.launch();
const abre=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent('<canvas id=c width=1080 height=1920></canvas>');await p.addScriptTag({path:aqui+'/dibujos.js'});await p.evaluate(([l,g])=>cargar(l,g),[linea,logo]);return p};
const foto=async(p,t,q)=>Buffer.from((await p.evaluate(([t,q])=>cuadro(t,q),[t,q])).split(',')[1],'base64');
const ff=(a)=>{const f=spawn('ffmpeg',['-y','-v','error',...a],{stdio:['pipe','inherit','inherit']});return [f,new Promise((r,x)=>f.on('close',c=>c?x(Error('ffmpeg '+c)):r()))]};
if(hoja){const p=await abre();fs.writeFileSync(sal.replace(/png$/,'mini.jpg'),Buffer.from((await p.evaluate(()=>miniatura())).split(',')[1],'base64'));const ts=linea.escenas.flatMap(e=>[.45,.85].map(k=>e.ini+(e.fin-e.ini)*k));const [f,fin]=ff(['-f','image2pipe','-c:v','mjpeg','-i','-','-vf','scale=360:-1,tile=6x3','-frames:v','1',sal]);for(const t of ts)f.stdin.write(await foto(p,t,.9));f.stdin.end();await fin}
else{const tot=Math.ceil(linea.dur*FPS),tam=Math.ceil(tot/N);
 await Promise.all([...Array(N).keys()].map(async i=>{const p=await abre(),[f,fin]=ff(['-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-threads','1',`${dir}/p${i}.mp4`]);
  for(let n=i*tam;n<Math.min(tot,(i+1)*tam);n++)if(!f.stdin.write(await foto(p,n/FPS,.94)))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();await fin}));
 fs.writeFileSync(dir+'/l.txt',[...Array(N).keys()].map(i=>`file 'p${i}.mp4'`).join('\n'));
 const [,fin]=ff(['-f','concat','-i',dir+'/l.txt','-i',dir+'/audio.wav','-c:v','copy','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',sal]);await fin;
 const m=await abre();fs.writeFileSync(sal.replace(/mp4$/,'jpg'),Buffer.from((await m.evaluate(()=>miniatura())).split(',')[1],'base64'))}
await b.close();
