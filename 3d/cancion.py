"""cancion.json -> audio.wav + linea.json. Verso hablado al compás y coro afinado (WORLD)."""
import sys,json,re,wave,os
import numpy as np, pyworld as pw
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../motor'))
from piper_tts import PiperVoice, SynthesisConfig
SR=44100;V=22050
AQ=os.path.dirname(os.path.abspath(__file__));MOD=os.path.join(AQ,'../motor/voces/es_MX-ald-medium.onnx')
DICE={'Kova Store':'Coba Estor','la IA':'la i a'}
def rec(x):
    k=np.where(np.abs(x)>.012)[0];return x[max(0,k[0]-200):k[-1]+700]
def main(src,out):
    g=json.load(open(src,encoding='utf8'));os.makedirs(out,exist_ok=True);B=60/g['tempo'];v=PiperVoice.load(MOD)
    def di(s,r):
        for a,b in DICE.items():s=s.replace(a,b)
        return rec(np.concatenate([c.audio_float_array for c in v.synthesize(s,SynthesisConfig(length_scale=r))])).astype(float)
    # melodía del coro (la menor), una nota por palabra
    MEL=[[57,60,64,64,62,60],[60,60,62,64,62,60,59,57],[57,60,62,64,64,62,60,62],[64,64,62,60,60,59,60,57]]
    def canta(x,notas,ws,durB,sem=0):
        f0,t=pw.harvest(x,V,f0_floor=60,f0_ceil=400);sp=pw.cheaptrick(x,f0,t,V);ap=pw.d4c(x,f0,t,V)
        n=int(durB*B/.005);ix=np.linspace(0,len(f0)-1,n).astype(int)
        p=np.cumsum([0]+[len(w)+1. for w in ws]);p/=p[-1];m=np.zeros(n)
        for i in range(len(ws)):m[int(p[i]*n):int(np.ceil(p[i+1]*n))]=notas[min(i,len(notas)-1)]
        m[m==0]=notas[-1];k=9;m=np.convolve(np.pad(m,k//2,'edge'),np.ones(k)/k,'valid')[:n]
        q=np.arange(n)*.005;vib=.18*np.sin(2*np.pi*5.4*q)*np.clip((q-q[-1]*.75)*6,0,1)
        hz=440*2**((m-69+vib+sem-0)/12);nf=np.where(f0[ix]>0,hz,0.)
        return pw.synthesize(nf,sp[ix].copy(order='C'),ap[ix].copy(order='C'),V)
    clips=[];esc=[];b=0.
    for P in g['partes']:
        ini=b;b+=P.get('pre',0);ls=[]
        for i,s in enumerate(P['l']):
            ws=s.split()
            if P['m']=='coro':
                x=di(s,1.0);d=3.75 if i!=2 else 3.8
                ys=[(canta(x,MEL[i],ws,d),1.),(canta(x,MEL[i],ws,d,-12),.35),(canta(x,MEL[i],ws,d,3 if 0 else 7),.16)];paso=4
                L=max(len(y) for y,_ in ys);x=sum(np.pad(y/np.abs(y).max()*a,(0,L-len(y))) for y,a in ys);dur=len(x)/V
            else:
                x=di(s,g['ritmo']+(.08 if P['m']=='habla' else 0));dur=len(x)/V;paso=max(4,np.ceil((dur+.12)/B/2)*2) if P['m']=='verso' else np.ceil((dur+.25)/B)
            clips.append((b*B,x/np.abs(x).max(),P['m']))
            w=np.array([len(re.sub(r'\W','',q))+1.2 for q in ws]);c=np.concatenate([[0],np.cumsum(w)/w.sum()])*dur+b*B
            ls.append({'texto':s,'ini':b*B,'fin':b*B+dur,'pal':[[q,round(c[j],3),round(c[j+1],3)] for j,q in enumerate(ws)]});b+=paso
        b+=P.get('post',0)
        if P['m']!='habla':b=ini+np.ceil((b-ini)/4)*4
        esc.append({'e':P['e'],'m':P['m'],'ini':ini*B,'fin':b*B,'l':ls,'b0':ini,'b1':b})
    T=b*B;n=int(T*SR);vz=np.zeros((n+SR*2,));coro=np.zeros_like(vz)
    for t0,x,m in clips:
        y=np.interp(np.arange(int(len(x)*2))/2,np.arange(len(x)),x);i=int(t0*SR);(coro if m=='coro' else vz)[i:i+len(y)]+=y[:len(vz)-i]
    r=np.random.default_rng(3);mu=np.zeros((n+SR*4,2))
    def pon(s,bt,g_,pan=0.):
        i=int(bt*B*SR);L=s[:max(0,len(mu)-i)];mu[i:i+len(L),0]+=L*g_*(1-pan);mu[i:i+len(L),1]+=L*g_*(1+pan)
    H=lambda k:440*2**((k-69)/12);q=lambda d:np.arange(int(d*SR))/SR
    def piano(k,d=2.6):
        t=q(d);f=H(k);return (np.sin(2*np.pi*f*t+1.6*np.exp(-t*6)*np.sin(4*np.pi*f*t))+.25*np.sin(4*np.pi*f*t)*np.exp(-t*3))*np.exp(-t*1.7)*np.minimum(1,t*300)
    def pad(k,d):
        t=q(d);f=H(k);s=sum(np.sin(2*np.pi*f*j*t*(1+dt)+j)/j**1.6 for j in range(1,7) for dt in(-.003,.003));return s*np.minimum(1,t*2.5)*np.minimum(1,(d-t)*3)
    def bajo(k,d):
        t=q(d);f=H(k);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*np.minimum(1,t*200)*np.minimum(1,(d-t)*30)
    def lead(k,d=.45):
        t=q(d);f=H(k);return sum(np.sin(2*np.pi*f*j*t)/j for j in(1,3,5))*np.exp(-t*5)*np.minimum(1,t*300)
    t=q(.3);bom=np.tanh(2*np.sin(2*np.pi*(46*t+6.5*(1-np.exp(-t*32)))))*np.exp(-t*13)
    t=q(.22);caja=(r.normal(size=len(t))*np.exp(-t*24)*.6+np.sin(2*np.pi*190*t)*np.exp(-t*30))
    t=q(.05);hat=np.diff(r.normal(size=len(t)+1))*np.exp(-t*90);t=q(1.6);pla=np.diff(r.normal(size=len(t)+1))*np.exp(-t*3)
    AC=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]];BJ=[33,29,36,31];ARP=[0,2,1,2]
    for E in esc:
        m,b0,b1=E['m'],int(E['b0']),int(np.ceil(E['b1']));full=m=='coro';bat=m!='habla' or E['e']=='final'
        if full:pon(pla,b0,.10)
        for x in range(b0,b1):
            c=(x//4)%4;p=x%4;a=AC[c]
            if p==0:
                for j,k in enumerate(a):pon(piano(k),x+j*.02,.11,(j-1)*.3);pon(pad(k+(12 if full else 0),4.1*B),x,.03 if full else .018,(1-j)*.5)
            if p in(1,3) or full:pon(piano(a[ARP[p]]+12,1.2),x+.5,.05,.4)
            if bat:
                if p in(0,2):pon(bom,x,.55)
                if p==2:pon(bom,x+.75,.35)
                if p in(1,3):pon(caja,x,.22)
                for h in((0,.5) if not full else(0,.25,.5,.75)):pon(hat,x+h,.05 if h==.5 else .03,.3)
                pon(bajo(BJ[c],.85*B),x,.17) if p in(0,2) else pon(bajo(BJ[c]+(12 if p==3 else 0),.4*B),x+.5,.13)
        fl=max([l['fin'] for l in E['l']])/B # melodía en los tramos sin voz
        z=int(np.ceil(fl/4)*4)
        if full:
            for i,k in enumerate([76,72,74,76,79,76,74,72]*4):
                if z+i*.5*1<b1:pon(lead(k),z+i*.5,.085,-.3)
    for i,k in enumerate([69,72,76,72,74,72,69,67,69,72,76,79,76,74,72,69]):pon(lead(k),i*.5,.07,-.3)
    # voz con eco corto; la música baja cuando hay voz
    voz=vz*.92+coro*.80;ec=np.zeros_like(voz)
    for d,a in((int(.75*B*SR),.16),(int(1.5*B*SR),.07)):ec[d:]+=(vz*.35+coro)[:-d]*a
    en=np.convolve((np.abs(voz)>.03).astype(float)[::50],np.ones(300)/300,'same');en=np.interp(np.arange(n),np.arange(len(en))*50,en)
    mu=mu[:n]/np.abs(mu[:n]).max();mz=mu*(.95-.45*np.minimum(1,en*1.4))[:,None]
    mz[:,0]+=(voz+ec*1.2)[:n];mz[:,1]+=(voz+ec*.8)[:n];k=int(1.5*SR);mz[-k:]*=np.linspace(1,0,k)[:,None];mz=np.tanh(mz*1.05);mz*=.95/np.abs(mz).max()
    with wave.open(out+'/audio.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mz*32767).astype(np.int16).tobytes())
    h=np.abs(voz[:n]);f=SR//30;amp=[round(float(min(1,h[i:i+f].mean()*7)),2) for i in range(0,n,f)]
    json.dump({'id':g['id'],'tempo':g['tempo'],'dur':T,'esc':esc,'amp':amp},open(out+'/linea.json','w',encoding='utf8'),ensure_ascii=False)
    F=lambda s:f"{int(s//3600):02}:{int(s//60%60):02}:{int(s%60):02},{int(s%1*1000):03}"
    open(out+'/subtitulos.srt','w',encoding='utf8').write('\n'.join(f"{i+1}\n{F(l['ini'])} --> {F(l['fin'])}\n{l['texto']}\n" for i,l in enumerate(l for E in esc for l in E['l'])))
    print('dur',round(T,1));[print(E['e'],round(E['ini'],1),round(E['fin'],1)) for E in esc]
main(sys.argv[1],sys.argv[2])
