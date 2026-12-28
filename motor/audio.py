"""Guion JSON -> voz (Piper), música original sintetizada, línea de tiempo y subtítulos SRT."""
import sys,json,re,wave,os,urllib.request
import numpy as np
SR=22050
# cómo se pronuncia -> no cambia el subtítulo
DICE={'Kova Store':'Coba Estor','WhatsApp':'guátsap','Yape':'Yápe','Plin':'Plín','BCP':'be, ce, pe','la IA':'la ía','con IA':'con ía','una IA':'una ía','Adsterra':'Adstérra','Netlify':'Nétlifai','CPM':'ce pe eme','bots':'bots','index.html':'índex punto hache te eme ele'}
def dicho(x):
    for a,b in DICE.items():x=x.replace(a,b)
    return x
AQUI=os.path.dirname(os.path.abspath(__file__))
def modelo(nombre):
    d=os.path.join(AQUI,'voces');os.makedirs(d,exist_ok=True)
    loc,voz,cal=nombre.split('-')
    base=f"https://huggingface.co/rhasspy/piper-voices/resolve/main/{loc[:2]}/{loc}/{voz}/{cal}/{nombre}"
    for e in('.onnx','.onnx.json'):
        p=os.path.join(d,nombre+e)
        if not os.path.exists(p):
            urllib.request.urlretrieve(base+e,p+'.tmp');os.replace(p+'.tmp',p)
    return os.path.join(d,nombre+'.onnx')
def recorta(x):
    k=np.where(np.abs(x)>.012)[0]
    if not len(k):return x
    i=max(0,k[0]-1300);y=x[i:k[-1]+1500].copy();r=min(110,len(y));y[:r]*=np.linspace(0,1,r);return y  # deja 60 ms: ahí está la primera consonante
def aprieta(x,maximo=.09):
    # recorta los silencios internos (comas) a un máximo de segundos
    m=int(.01*SR);e=np.array([np.abs(x[i:i+m]).max() for i in range(0,len(x),m)]);q=[];c=0
    for i,v in enumerate(e):
        c=c+1 if v<.015 else 0
        if c<=maximo*100:q.append(x[i*m:(i+1)*m])
    return np.concatenate(q)
def main(guion,out,voz):
    from piper_tts import PiperVoice, SynthesisConfig
    g=json.load(open(guion,encoding='utf8'));os.makedirs(out,exist_ok=True)
    v=PiperVoice.load(modelo(voz));cfg=SynthesisConfig(length_scale=g.get('ritmo',.88))
    pista=[];t=.15;pista.append(np.zeros(int(.15*SR)));esc=[]
    for s in g['escenas']:
        ini=t if esc else 0;pal=[]
        for fr in re.findall(r'(?:[^.?!]|\.(?=\w))+[.?!]*',s['texto']):
            fr=fr.strip()
            if not fr:continue
            x=aprieta(recorta(np.concatenate([c.audio_float_array for c in v.synthesize(dicho(fr),cfg)])))
            d=len(x)/SR;ws=fr.split()
            peso=[len(re.sub(r'\W','',w))+1.2+(2.5 if w[-1] in ',:' else 0) for w in ws]
            a=t
            for w,p in zip(ws,peso):
                b=a+d*p/sum(peso);pal.append([w,round(a,3),round(b,3)]);a=b
            pista+= [x,np.zeros(int(.15*SR))];t+=(len(x)+int(.15*SR))/SR
        extra=.06;pista.append(np.zeros(int(extra*SR)));t+=int(extra*SR)/SR
        esc.append({**s,'ini':ini,'fin':t,'palabras':pal})
    cola=.45;pista.append(np.zeros(int(cola*SR)));t+=cola;esc[-1]['fin']=t
    mezcla(g,esc,np.concatenate(pista),t,out)
def mezcla(g,esc,vz,t,out,papel=False):
    vz=vz/np.abs(vz).max()*.9;n=len(vz)
    # música: piano eléctrico + bajo + batería suave
    m=np.zeros(n+SR*3);rng=np.random.default_rng(7);beat=60/g.get('tempo',88);tr=g.get('tono',0)
    f=lambda k:440*2**((k-69+tr)/12)
    def pon(b,t0,g_):
        i=int(t0*SR)
        if i<n:m[i:i+len(b)]+=b[:len(m)-i]*g_
    def tecla(k,d):
        q=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f(k)*q+1.2*np.exp(-q*5)*np.sin(4*np.pi*f(k)*q)))*np.exp(-q*1.6)*np.minimum(1,q*200)
    q=np.arange(int(.22*SR))/SR;bombo=np.sin(2*np.pi*(48*q+7*(1-np.exp(-q*30))))*np.exp(-q*16)
    h=np.diff(rng.normal(size=int(.05*SR)+1))*np.exp(-np.arange(int(.05*SR))/SR*90)
    acordes=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,65]];b=0
    est=g.get('estilo',0)  # cada tanda usa otra base para que los videos no suenen iguales
    if est:
        AC={1:[[60,64,67,71],[57,60,64,69],[62,65,69,72],[55,59,62,67]],2:[[57,60,64],[55,59,62],[53,57,60],[52,56,59]],3:[[62,66,69,73],[59,62,66,69],[64,67,71,74],[57,61,64,67]]}[est]
        def pulsa(k,d):
            q=np.arange(int(d*SR))/SR;return sum(np.sin(2*np.pi*f(k)*j*q)*np.exp(-q*(5+3*j))/j for j in(1,2,3,4))*np.minimum(1,q*400)
        def bajo(k,d):
            q=np.arange(int(d*SR))/SR;return np.tanh(2*np.sin(2*np.pi*f(k)*q))*np.exp(-q*4)*np.minimum(1,q*200)*.7
        gui=np.convolve(rng.normal(size=int(.11*SR)),[1,-1],'same')*np.exp(-np.arange(int(.11*SR))/SR*34)
        while b*beat<t:
            c=AC[(b//4)%4];p=b%4;T0=b*beat
            if est==1:  # marimba saltarina
                for j,o in enumerate([0,2,1,3]):pon(pulsa(c[(j+p)%4]+12*(j==3),.5),T0+j*beat/4,.085)
                if p in(0,3):pon(bajo(c[0]-24,.5),T0,.2)
                if p%2==0:pon(bombo,T0,.36)
                pon(h,T0+beat/2,.06)
            elif est==2:  # aire de cumbia: bajo 1-3-4, güiro y acordes a contratiempo
                if p in(0,2,3):pon(bajo(c[0 if p==0 else 1 if p==2 else 2]-24,.45),T0,.23)
                for k in c:pon(pulsa(k+12,.25),T0+beat/2,.055)
                pon(gui,T0,.035);pon(gui[:len(gui)//2],T0+beat/2,.03);pon(gui[:len(gui)//2],T0+beat*.75,.025)
                if p%2==0:pon(bombo,T0,.38)
            else:  # guitarra tranquila
                pon(pulsa(c[p]-12*(p==0),1.4),T0,.12);pon(pulsa(c[(p+2)%4]+12,1.),T0+beat/2,.07)
                if p==0:pon(tecla(c[0]-12,3),T0,.08)
                if p==2:pon(h,T0,.07)
            b+=1
        b=10**9
    while b*beat<t:
        c=acordes[(b//4)%4];p=b%4
        if p==0:[pon(tecla(k,3.2),b*beat+j*.02,.10) for j,k in enumerate(c)]
        if p==2:[pon(tecla(k+12,1.4),b*beat+.5*beat,.045) for k in c[1:]]
        if p in(0,2):pon(tecla(c[0]-24+(12 if c[0]<50 else 0),1),b*beat,.2);pon(bombo,b*beat,.42)
        pon(h,(b+.5)*beat,.05);pon(h,b*beat,.025)
        b+=1
    m=m[:n]
    # efectos al cambiar de escena
    q=np.arange(int(.35*SR))/SR;r=rng.normal(size=len(q));sw=np.convolve(r,np.ones(12)/12,'same')*np.sin(np.pi*q/.35)**2
    if papel:sw=.55*np.diff(r,append=0)*np.interp(q,np.linspace(0,.35,24),rng.random(24)**2.5)*np.sin(np.pi*q/.35)  # hoja que se mueve
    fx=np.zeros(n+SR)
    for s in esc[1:]:
        i=int(max(0,s['ini']-.15)*SR);fx[i:i+len(sw)]+=sw*.22
    env=np.convolve((np.abs(vz)>.03).astype(float),np.ones(SR//4)/(SR//4),'same')
    mez=vz+g.get('musica',1)*m*(.62-.34*np.minimum(1,env*1.5))+fx[:n]
    k=int(.35*SR);mez[-k:]*=np.linspace(1,0,k)
    mez=mez/np.abs(mez).max()*.95
    with wave.open(f'{out}/audio.wav','wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mez*32767).astype(np.int16).tobytes())
    fr_=SR//30;amp=[round(float(min(1,np.abs(vz[i:i+fr_]).mean()*7)),2) for i in range(0,n,fr_)]
    json.dump({**g,'escenas':esc,'dur':t,'amp':amp},open(f'{out}/linea.json','w',encoding='utf8'),ensure_ascii=False)
    T=lambda s:f"{int(s//3600):02}:{int(s//60%60):02}:{int(s%60):02},{int(s%1*1000):03}"
    L=[];i=1
    for s in esc:
        P=s['palabras']
        for j in range(0,len(P),6):
            q=P[j:j+6];L.append(f"{i}\n{T(q[0][1])} --> {T(q[-1][2])}\n{' '.join(x[0] for x in q)}\n");i+=1
    open(f'{out}/subtitulos.srt','w',encoding='utf8').write('\n'.join(L))
    print(g['id'],round(t,1),'s')
if __name__=='__main__':main(sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else 'es_MX-ald-medium')
