# Récupère les photos libres listées dans data/photos-choix.json (Wikimedia Commons), les réduit en WebP
# et note auteur + licence. Usage : python usa/photos.py   (ne refait que ce qui manque)
import json, os, io, re, html, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); IMG=os.path.join(D,'site','img'); os.makedirs(IMG,exist_ok=True)
H={'User-Agent':'trip-page-build/1.0'}
load=lambda p,d:json.load(open(p,encoding='utf-8')) if os.path.exists(p) else d
choix=load(os.path.join(D,'data','photos-choix.json'),{}); fc=os.path.join(D,'data','photos.json'); cred=load(fc,{}); IL=set(load(os.path.join(D,'data','photos-il.json'),[]))
def get(u,n=5):
    for i in range(2):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=25).read()
        except Exception as e:
            err=e; time.sleep(1.5*(i+1))
    raise err
todo={k:f for k,f in choix.items() if cred.get(k,{}).get('f')!=f or not os.path.exists(os.path.join(IMG,k.lstrip('@')+'.webp'))}
files=sorted(set(todo.values())); info={}
for i in range(0,len(files),25):
    q=urllib.parse.urlencode({'action':'query','format':'json','formatversion':2,'titles':'|'.join('File:'+f for f in files[i:i+25]),'prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':500,'iiextmetadatafilter':'LicenseShortName|Artist|LicenseUrl'})
    for t in range(5):
        j=json.loads(get('https://commons.wikimedia.org/w/api.php?'+q))
        if 'query' in j: break
        time.sleep(2*(t+1))
    back={n['to']:n['from'] for n in j['query'].get('normalized',[])}
    for p in j['query']['pages']:
        info[back.get(p['title'],p['title'])[5:]]=(p.get('imageinfo') or [None])[0]
def one(kf):
    try: r=_one(kf)
    except Exception as e: r=kf[0]+' ECHEC '+str(e)[:40]
    json.dump({k:cred[k] for k in choix if k in cred},open(fc,'w',encoding='utf-8'),ensure_ascii=False,indent=1); time.sleep(.35)
    return r
cache={}
def _one(kf):
    k,f=kf; i=info.get(f)
    if not i: return k+' ABSENT '+f
    m=i['extmetadata']; lic=m.get('LicenseShortName',{}).get('value','')
    if not re.search(r'CC|Public domain|PD',lic,re.I): return k+' LICENCE ? '+lic
    u=i.get('thumburl') or i['url'];  u=u.replace('/500px-','/1280px-') if k[0]=='@' else u; cache[u]=cache.get(u) or get(u); im=Image.open(io.BytesIO(cache[u])).convert('RGB')
    for suf,w,h,q in (('',480,360,72),('-g',1200,600,74)):      # vignette 4:3, bandeau 2:1
        if suf and not k.startswith('@'): continue
        r=max(w/im.width,h/im.height); 
        r=min(r,1) if suf else r
        x=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS); cw,ch=min(w,x.width),min(h,x.height)
        l,t=(x.width-cw)//2,int((x.height-ch)*.45); x.crop((l,t,l+cw,t+ch)).save(os.path.join(IMG,k.lstrip('@')+suf+'.webp'),quality=q,method=6)
    by=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',m.get('Artist',{}).get('value','')))).strip()[:70] or 'auteur inconnu'
    cred[k]={'f':f,'by':by,'lic':lic,'url':i['descriptionurl'],**({'il':1} if k in IL else {})}
with ThreadPoolExecutor(1) as ex:
    for r in ex.map(one, todo.items()):
        if r: print(r)
json.dump({k:cred[k] for k in choix if k in cred},open(fc,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(cred),'/',len(choix),'photos,',sum(os.path.getsize(os.path.join(IMG,f)) for f in os.listdir(IMG))//1024,'Ko')
