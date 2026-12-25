# Monta a Orla r93 a partir do HTML da r92. Uso: python3 montar93.py Orla-Termica-r92.html carga93.js saida/
import re,json,base64,zlib,struct,sys,os,hashlib
import numpy as np
ent,carga,sai=sys.argv[1:4];D=os.path.join(sai,'dados');os.makedirs(D,exist_ok=True)
html=open(ent,encoding='utf8',newline='').read()
FORMAS={'corpo':(21,(0,2,4,9,11),(6,7,8,13,14,15,16,17,18,19,20)),'rosto':(13,(0,2,4,9,11),(6,7,8))}
def separar(b,forma):
    passo,pares,simples=FORMAS[forma];n,k=struct.unpack('<II',b[:8]);assert len(b)==8+passo*n+2*k
    v=np.frombuffer(b,np.uint8,passo*n,8).reshape(n,passo).astype(np.int32);ix=np.frombuffer(b,'<u2',k,8+passo*n).astype(np.int32)
    o=[b[:8]];par=lambda d:o.extend([(d&255).astype(np.uint8).tobytes(),(d>>8&255).astype(np.uint8).tobytes()])
    for c in pares: par(np.diff(v[:,c]|v[:,c+1]<<8,prepend=0)&0xffff)
    for c in simples: o.append((np.diff(v[:,c],prepend=0)&255).astype(np.uint8).tobytes())
    par(np.diff(ix,prepend=0)&0xffff);r=b''.join(o);assert len(r)==len(b);return r
origem={}
def pacote(nome,campos,forma):
    lista=[];corpo=[];orig={}
    for n,t in campos.items():
        b=base64.b64decode(t);orig[n]=hashlib.sha256(b).hexdigest()
        if b[:3]==b'\xff\xd8\xff': lista.append({'n':n,'t':'jpg','c':len(b)});corpo.append(b)
        else:
            c=zlib.compress(separar(b,forma),9);lista.append({'n':n,'t':forma,'c':len(c),'r':len(b)});corpo.append(c)
    h=json.dumps(lista,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    t=base64.b64encode(struct.pack('<I',len(h))+h+b''.join(corpo)).decode()
    open(f'{D}/{nome}.js','w',newline='\n').write(f'orlaPacote("{nome}","{t}");\n');origem[nome]=orig
def um(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:90]);return s.replace(a,b)
def objeto(s,pre):
    assert s.count(pre)==1,pre;i=s.index(pre)+len(pre);v,f=json.JSONDecoder().raw_decode(s,i);return v,i,f
def moradores(s):
    slug=lambda n:'morador-'+re.sub(r'[^a-z0-9]+','-',n.lower())
    # de trás para a frente, para preservar as posições
    for pre in (' const acervo79=',' const peoes80=',' const dados67=',' const dados='):
        v,i,f=objeto(s,pre)
        if pre==' const dados=':
            for k,x in enumerate(v): pacote(f'rosto-{k}',x,'rosto')
            novo=[{'arq':f'rosto-{k}'} for k in range(len(v))]
        elif pre==' const acervo79=':
            pacote('morador-bia',v,'corpo');novo={'arq':'morador-bia'}
        else:
            novo={}
            for nome,x in v.items():
                txt={k:y for k,y in x.items() if isinstance(y,str) and len(y)>400};pacote(slug(nome),txt,'corpo')
                novo[nome]={k:y for k,y in x.items() if k not in txt}|{'arq':slug(nome)}
        s=s[:i]+json.dumps(novo,ensure_ascii=False,separators=(',',':'))+s[f:]
    s=um(s,"""   const s=atob(texto),b=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
""","   const s=texto,b=texto;\n")
    s=um(s,"""   const [cor,norma]=await Promise.all([d.cor,d.normal].map(v=>loader.loadAsync('data:image/jpeg;base64,'+v)));
""","""   Object.assign(d,await carga93.pacote(d.arq));
   const [cor,norma]=await Promise.all([d.cor,d.normal].map(carga93.textura));
""")
    s=um(s,"""       const [map,normalMap,roughnessMap]=await Promise.all([f.cor,f.normal,f.metal].map(x=>tex.loadAsync(caminho(x))));
""","""       const d=await carga93.pacote(f.arq,!!f.bairro75);
       const [map,normalMap,roughnessMap]=await Promise.all([d.cor,d.normal,d.metal].map(carga93.textura));
""")
    s=um(s,"""       if(f.alpha){mat.alphaMap=await tex.loadAsync(caminho(f.alpha));mat""","""       if(d.alpha){mat.alphaMap=await carga93.textura(d.alpha);mat""")
    s=um(s,"""mat.metalness=0}
       texturas67[id]=mat;""","""mat.metalness=0}
       f.perto=d.perto;f.medio=d.medio;f.longe=d.longe;
       if(f.bairro75)await carga93.material(mat);
       texturas67[id]=mat;""")
    s=um(s,"       const map=await tex.loadAsync(caminho(r.cor));map","       const d=await carga93.pacote(r.arq,true),map=await carga93.textura(d.cor);r.perto=d.perto;r.longe=d.longe;map")
    s=um(s,"       texturas67[id]=m\n    }catch(e){console.warn('Pedestre","       await carga93.material(m);texturas67[id]=m\n    }catch(e){console.warn('Pedestre")
    s=um(s,"     const map=await tex.loadAsync(caminho(acervo79.cor));\n","     const d=await carga93.pacote(acervo79.arq),map=await carga93.textura(d.cor);acervo79.perto=d.perto;acervo79.longe=d.longe;\n")
    s=um(s,"""    const str=atob(s),b=new Uint8Array(str.length);
    for(let i=0;i<b.length;i++)b[i]=str.charCodeAt(i);
""","    const str=s,b=s;\n")
    s=um(s,"t?.dispose()\n }","t?.dispose();\n    carga93.esfriar(m)\n }")
    s=um(s," return {pronto,obter,reservar75,",""" // De longe, a imagem termina de chegar à placa antes de o corpo entrar em cena.
 function pronta93(k,d2){
    const m=texturas67[elenco67[k]];
    if(!m||d2<625||carga93.morno(m))return true;
    carga93.material(m);return false
 }
 return {pronto,obter,pronta93,reservar75,""")
    s=um(s,"       const inteiro67=uniformes64.ativo(tipo71);\n","       const inteiro67=uniformes64.ativo(tipo71)&&uniformes64.pronta93(tipo71,d2);\n")
    return s
lote=[];peso=0;nl=0;fixos=0
def gravar():
    global lote,peso,nl
    if lote:
        nl+=1;open(f'{D}/base-{nl:02d}.js','w',newline='\n').write('window.orlaFixos||(window.orlaFixos=Object.create(null));\n'+''.join(lote));lote=[];peso=0
def fixar(s,n):
    def f(m):
        global fixos,peso
        fixos+=1;k=f'd{n:03d}_{fixos}'
        if peso+len(m.group(2))>9e6: gravar()
        lote.append(f'orlaFixos.{k}="{m.group(2)}";\n');peso+=len(m.group(2));return f'orlaFixos.{k}'
    return re.sub(r'''(["'`])((?:data:[a-z/0-9.+-]+;base64,)?[A-Za-z0-9+/=]{30000,})\1''',f,s)
fontes={};n=0
def script(m):
    global n
    n+=1;at,s=m.group(1),m.group(2)
    if n==25: s=moradores(s);fontes['pessoas58.js']=s
    elif n==95:
        open(f'{D}/banco.js','w',encoding='utf8',newline='').write(s);return '<script src="dados/banco.js"></script>'
    elif n!=1: s=fixar(s,n)
    if n==304: s=um(s,"$('boot').hidden=true;","$('boot').hidden=true;carga93.iniciar();")
    r=f'<script{at}>{s}</script>'
    if n==1: r='@@BASES@@'+r
    if n==18: r+='\n<script>'+open(carga,encoding='utf8').read()+'</script>'
    return r
out=re.sub(r'<script([^>]*)>(.*?)</script>',script,html,flags=re.S);gravar()
aviso="document.body.textContent='Faltam arquivos do jogo. Mantenha a pasta dados ao lado do index.html.'"
out=out.replace('@@BASES@@',''.join(f'<script src="dados/base-{i:02d}.js" onerror="{aviso}"></script>\n' for i in range(1,nl+1)))
open(sai+'/index.html','w',encoding='utf8',newline='').write(out)
json.dump(origem,open('origem-sha256.json','w'),indent=0);open('pessoas58.js','w',encoding='utf8').write(fontes['pessoas58.js'])
print('scripts',n,'fixos',fixos,'bases',nl,'index MB',round(len(out.encode())/1e6,1))
