"""Voz natural (Qwen3-TTS, Apache-2.0). Voz inventada con una descripción, no copia a nadie.
python motor/voz.py guiones/A.json guiones/B.json ...  -> .tmp/ID/{audio.wav,linea.json,subtitulos.srt}
MODELOS = carpeta con mb/ (Qwen3-TTS-12Hz-1.7B-Base). Referencia: recursos/voz-leo.wav + .txt"""
import sys,os,json,re,difflib,unicodedata,warnings;warnings.filterwarnings('ignore')
import numpy as np,torch,soundfile as sf
AQUI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQUI);RAIZ=os.path.dirname(AQUI)
import audio
SR=audio.SR=24000
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
DICE={'JavaScript':'yávascript','freeCodeCamp':'fri coud camp','HTML':'hache te eme ele','CSS':'ce ese ese','PIN':'pin','iPhone':'áifon','index.html':'índex punto hache te eme ele','CPM':'ce pe eme','Netlify':'Nétlifai','Kova Store':'Kova Estor'}
liso=lambda w:re.sub(r'\W','',''.join(c for c in unicodedata.normalize('NFD',w.lower()) if unicodedata.category(c)!='Mn'))
def corta(x,um=.012):
    k=np.where(np.abs(x)>um)[0];i=max(0,k[0]-int(.05*SR));y=x[i:k[-1]+int(.09*SR)].copy();r=int(.008*SR);y[:r]*=np.linspace(0,1,r);y[-r:]*=np.linspace(1,0,r);return y
def pausas(x,mx=.26):
    m=int(.01*SR);e=[np.abs(x[i:i+m]).max() for i in range(0,len(x),m)];q=[];c=0
    for i,v in enumerate(e):
        c=c+1 if v<.012 else 0
        if c<=mx*100:q.append(x[i*m:(i+1)*m])
    return np.concatenate(q)
def tiempos(wh,x,texto):
    y=np.interp(np.arange(int(len(x)*16/24))*1.5,np.arange(len(x)),x).astype(np.float32);d=len(x)/SR
    W=[w for s in wh.transcribe(y,language='es',word_timestamps=True,initial_prompt=texto)[0] for w in s.words];T=texto.split();ini=[None]*len(T)
    a=[liso(w) for w in T];b=[liso(w.word) for w in W];sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
    for m in sm.get_matching_blocks():
        for k in range(m.size):ini[m.a+k]=(W[m.b+k].start,W[m.b+k].end)
    ok=sum(i is not None for i in ini)/len(T);pt=[(0,0.)]+[(i,v[0]) for i,v in enumerate(ini) if v]+[(len(T),d)];xs=[p[0] for p in pt];ys=np.maximum.accumulate([p[1] for p in pt])
    s=[float(np.interp(i,xs,ys)) for i in range(len(T)+1)];return [[w,s[i],min(s[i+1],ini[i][1]+.05 if ini[i] else s[i+1])] for i,w in enumerate(T)],ok,' '.join(w.word.strip() for w in W)
def main(guiones):
    torch.set_num_threads(4);M=os.environ.get('MODELOS',RAIZ+'/motor/voces');m=Qwen3TTSModel.from_pretrained(M+'/mb',device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa')
    ref=RAIZ+'/recursos/voz-leo';pr=m.create_voice_clone_prompt(ref_audio=ref+'.wav',ref_text=open(ref+'.txt').read().strip());wh=WhisperModel('small',compute_type='int8',cpu_threads=4)
    for p in guiones:
        g=json.load(open(p,encoding='utf8'));out=f"{RAIZ}/.tmp/{g['id']}";os.makedirs(out+'/voz',exist_ok=True)
        pista=[np.zeros(int(.1*SR))];t=.1;esc=[]
        for n,s in enumerate(g['escenas']):
            d=s['texto'];
            for a,b in DICE.items():d=d.replace(a,b)
            f=f'{out}/voz/{n}';mejor=None
            if os.path.exists(f+'.txt') and open(f+'.txt').read()==d:x=sf.read(f+'.wav')[0];pal,ok,oy=tiempos(wh,x,s['texto'])
            else:
                for sem in(11,23,37):  # si se entiende mal, otra toma
                    torch.manual_seed(sem);w,sr=m.generate_voice_clone(text=d,language='Spanish',voice_clone_prompt=pr);x=pausas(corta(w[0]));x=x/np.sqrt(np.mean(x**2))*.1;r=tiempos(wh,x,s['texto'])
                    if len(x)/SR<.75*len(d)/10+1.2 and (mejor is None or r[1]>mejor[1][1]):mejor=(x,r)
                    if mejor and mejor[1][1]>=.9:break
                x,(pal,ok,oy)=mejor or (x,r);sf.write(f+'.wav',x,sr);open(f+'.txt','w').write(d)
            if ok<.9:print('  revisar',g['id'],n,round(ok,2),'|',oy,flush=True)
            i=t if esc else 0;pista+=[x,np.zeros(int(.13*SR))]
            esc.append({**s,'ini':i,'palabras':[[w,round(t+a,3),round(t+b,3)] for w,a,b in pal]});t+=(len(x)+int(.13*SR))/SR;esc[-1]['fin']=t
        pista.append(np.zeros(int(.5*SR)));t+=.5;esc[-1]['fin']=t;audio.mezcla(g,esc,np.concatenate(pista),t,out,papel=True)
if __name__=='__main__':main(sys.argv[1:])
