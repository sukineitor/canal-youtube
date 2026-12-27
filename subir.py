"""Sube un video a tu canal con la API oficial de YouTube. Queda PRIVADO salvo que indiques --publicar-en.
  pip install google-api-python-client google-auth-oauthlib
  python subir.py guiones/01-de-cemento-a-codigo.json [--publicar-en 2027-01-05T19:00:00-05:00]
Necesita client_secret.json (Google Cloud > YouTube Data API v3 > credencial OAuth de escritorio) en esta carpeta.
La primera vez abre el navegador para que autorices. No compartas client_secret.json ni token.json."""
import argparse,json,os
AQUI=os.path.dirname(os.path.abspath(__file__))
def cuerpo(g,cuando):
    e={'privacyStatus':'private','selfDeclaredMadeForKids':False}
    if cuando:e['publishAt']=cuando
    return {'snippet':{'title':g['titulo'],'description':g['descripcion'],'tags':g['etiquetas'],'categoryId':'22','defaultLanguage':'es','defaultAudioLanguage':'es'},'status':e}
def main():
    a=argparse.ArgumentParser();a.add_argument('guion');a.add_argument('--publicar-en');a.add_argument('--programar',action='store_true',help='usa la fecha "publicar" del guion');a.add_argument('--prueba',action='store_true',help='muestra los datos sin subir');a=a.parse_args()
    g=json.load(open(a.guion,encoding='utf8'));v=os.path.join(AQUI,'videos',g['id']+'.mp4');b=cuerpo(g,a.publicar_en or (g.get('publicar') if a.programar else None))
    if not os.path.exists(v):raise SystemExit(f'No existe {v}')
    if a.prueba:return print(json.dumps(b,ensure_ascii=False,indent=1))
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    S=['https://www.googleapis.com/auth/youtube.upload'];tk=os.path.join(AQUI,'token.json')
    c=Credentials.from_authorized_user_file(tk,S) if os.path.exists(tk) else None
    if c and c.expired and c.refresh_token:c.refresh(Request())
    if not c or not c.valid:c=InstalledAppFlow.from_client_secrets_file(os.path.join(AQUI,'client_secret.json'),S).run_local_server(port=0)
    with open(os.open(tk,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600),'w') as f:f.write(c.to_json())
    r=build('youtube','v3',credentials=c).videos().insert(part='snippet,status',body=b,media_body=MediaFileUpload(v,resumable=True)).execute()
    print('Subido: https://youtu.be/'+r['id'])
main()
