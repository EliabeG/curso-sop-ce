'use strict';
// A vida nas transversais e nos bancos. Transformações locais em metros.
// A população não toma números do gerador da cidade, nem cria objetos ao carregar.
const bairros37=(()=>{
 let cena=null;
 const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
 const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
 const tons=[
  [0x965739,0x1d1620,0xf07145,0x244358,0xffc545],
  [0xb8754a,0x352327,0xf5cf68,0x125257,0xc33640],
  [0x713e30,0x160f18,0x24a5a1,0x28304a,0xf2cf8b],
  [0xcc875f,0x3b2421,0xf4ede1,0x994637,0x2b7e94],
  [0xe4ac85,0x81553e,0x455b9c,0xb99466,0xffb343],
  [0x784536,0x281a18,0xc4436a,0x28314a,0x38c3a9],
  [0xb36448,0x211820,0x1a5364,0xebc790,0xfb6935],
  [0xb77352,0x746559,0xb8d7cd,0x454960,0x922f45]
 ];
 function montar(){
  const raiz=new T.Group();raiz.name='Bairros e bancos';scene.add(raiz);
  const lista=[];
  // Cada passeio fica entre os coqueiros a 12,2 m do eixo e as fachadas.
  // A calçada da usina e a da instalação de aquecimento ficam livres.
  for(const x of [-50,-150,-250,-350])for(let z=-250;z<=250;z+=100)for(const s of [-1,1]){
   const via=z+50*s;
   if(x===-250&&via===100&&s===-1||x===-150&&via===-200&&s===1)continue;
   const j=lista.length,lado=-s;
   const a=x-31+(j*7%9),b=x+31-(j*5%8),rapidez=1.04+.069*(j%8);
   const pausa=2.13+.47*(j%6),ida=(b-a)/rapidez+.76;
   lista.push({j,x,z:via+13.84*lado,lado,a,b,rapidez,pausa,ida,
    origem:x===-50&&via===100&&s===-1?ida-3:(j*43.67+19.4)%(ida+pausa)*2,
    sentado:false,par:0,escala:.926+(j*19%14)*.009});
  }
  // Os centros reais dos assentos estão em z=16k−2. As paradas de ônibus
  // (177,70, 49,70, −78,30 e −238,30) e suas aproximações ficam livres.
  for(const k of [10,9,7,5,2,1,-1,-3,-6,-9,-11,-14,13,16]){
   const dupla=[10,5,-3,-9,16].includes(k);
   for(const par of dupla?[-1,1]:[0]){
    const j=lista.length;
    lista.push({j,par,sentado:true,x:14.976,z:16*k-2+par*.546,escala:1})
   }
  }
  // A ordem de criação é estável e não interfere no sorteio do trânsito.
  const trajes75=[110,4,101,51,50,58,53,124,3,116,61,49,125,66,120,56,103,44,107,127,131,43,65,119,12,122,102,41,8,126,52,128,57,109,45,130,115,55,63,105,129,14,113,67,123,42,100,121,114,60,108,64,59,104,118,11,106,46,111,54,117,48,112,6,10];
  for(const p of lista){
     p.traje75=trajes75[p.j];
     p.modelo75=uniformes64.chave75(p.traje75);
  }
  // Um lote por forma. Toda a população reutiliza as mesmas matrizes
  // e malhas, inclusive os acessórios. Só os elementos próximos recebem detalhes.
  const pano=new T.MeshPhongMaterial({color:0xffffff,specular:0x1d242b,shininess:13});
  const lotes=[],pose=new T.Object3D(),matriz=new T.Matrix4();
  function lote(nome,geo,max,m=pano){
   const malha=new T.InstancedMesh(geo,m,lista.length*max);
   malha.name=nome;malha.frustumCulled=false;malha.castShadow=false;malha.receiveShadow=m===pano;
   malha.instanceMatrix.setUsage(T.DynamicDrawUsage);malha.setColorAt(0,new T.Color());
   malha.instanceColor.setUsage(T.DynamicDrawUsage);
   const l={malha,n:0};raiz.add(malha);lotes.push(l);return l
  }
  const redondo=lote('Perfis',new T.SphereGeometry(1,12,8),22),
   miudo=lote('Feições',new T.SphereGeometry(1,8,5),48),
   plano=lote('Acessórios',new T.BoxGeometry(),28),
   haste=lote('Membros',new T.CylinderGeometry(1,.82,1,12),20),
   barraReta=lote('Vivos e golas',new T.CylinderGeometry(1,1,1,16),8),
   sombras=lote('Contato',new T.PlaneGeometry(),3,new T.MeshBasicMaterial({
    map:gaussian,color:0x241524,transparent:true,opacity:.72,depthWrite:false}));
  const forma=new T.CylinderGeometry(1,1,1,16,6);
  const xyz=forma.attributes.position;
  for(let i=0;i<xyz.count;i++){
   const u=Math.round((xyz.getY(i)+.5)*6);
   xyz.setX(i,xyz.getX(i)*[.178,.166,.164,.173,.193,.212,.118][u]);
   xyz.setZ(i,xyz.getZ(i)*[.137,.124,.115,.122,.136,.13,.079][u]);
  }
  forma.computeVertexNormals();
  const torso=lote('Tecidos',forma,1);
  function grupo(p,x=0,y=0,z=0){
   const g=new T.Object3D();g.position.set(x,y,z);if(p)p.add(g);return g
  }
  function enviar(l,m,c){
   l.malha.setMatrixAt(l.n,m);l.malha.setColorAt(l.n++,c)
  }
  const marinho=0x182633,linho=0xf6e8cd,ouro=0xffbb45;
  function pessoas(p){
   const {j,sentado,par}=p;
   const [pele,cabelo,camisa,calca,destaque]=tons[(j*5+1)%8],estilo=(j*7+2)%9;
   const armacao=estilo===0||estilo===3||estilo===6,coque=estilo===1||estilo===7;
   const chapeu=estilo===2||estilo===5||estilo===8,curto=estilo%3===2;
   const telefone=!par&&j%2===0,livro=sentado&&!par&&!telefone;
   const itens=[],membros=[];
   const pessoa=grupo(),quadril=grupo(pessoa),peito=grupo(quadril),rosto=grupo(peito,0,.613,-.022);
   pessoa.scale.setScalar(p.escala);
   function parte(l,g,cor,x,y,z,a,b,d,rx=0,ry=0,rz=0,perto=false){
    pose.position.set(x,y,z);pose.scale.set(a,b,d);pose.rotation.set(rx,ry,rz);pose.updateMatrix();
    itens.push({l,g,c:new T.Color(cor),m:pose.matrix.clone(),perto});
   }
   const el=(...a)=>parte(redondo,...a),det=(...a)=>parte(miudo,...a),
    barra=(...a)=>parte(haste,...a),caixa=(...a)=>parte(plano,...a),friso=(...a)=>parte(barraReta,...a);
   const fino=(g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0)=>det(g,c,x,y,z,a,b,d,rx,ry,rz,true);
   const contato=(g,x,y,z,w,h)=>parte(sombras,g,0xffffff,x,y,z,w,h,1,-pi/2);
   contato(pessoa,0,.009,sentado?-.445:0,sentado?.834:1.21,.94);
   el(quadril,calca,0,.005,0,.178,.104,.128);
   parte(torso,peito,camisa,0,.249,0,1,.533,1);
   el(peito,camisa,0,.416,0,.224,.088,.125);
   barra(peito,pele,0,.56,-.018,.073,.196,.077);
   friso(peito,camisa,0,.504,0,.13,.033,.108);
   friso(peito,destaque,0,.524,0,.119,.013,.103);
   // Faixas cilíndricas com o mesmo número de segmentos do perfil do tronco.
   if(estilo%3===1)for(let i=0;i<3;i++)friso(peito,i===1?destaque:linho,0,.241+i*.039,0,.182+i*.009,i===1?.023:.011,.129+i*.006);
   else{
     caixa(peito,destaque,-.096,.359,-.116,.067,.047,.014,0,.381,.037,true);
     caixa(peito,linho,-.096,.373,-.123,.061,.007,.008,0,.381,.037,true);
   }
   if(!sentado&&j%3!==0){
    // Mochila com debrum, bolso de tela e duas alças sobre os ombros.
    el(peito,marinho,0,.23,.16,.182,.259,.121);
    el(peito,destaque,0,.242,.191,.169,.235,.109);
    el(peito,marinho,0,.172,.245,.145,.119,.063);
    caixa(peito,linho,0,.218,.306,.146,.012,.009);
    for(const s of [-1,1]){
     caixa(peito,marinho,s*.124,.289,-.103,.045,.42,.032,.021,0,-s*.109);
     caixa(peito,marinho,s*.141,.477,.016,.049,.038,.277,-.016);
    }
   }
   // Rosto orientável, lentes, pálpebras e cortes de cabelo.
   el(rosto,pele,0,.082,-.002,.11,.145,.115);
   det(rosto,pele,0,.02,-.029,.086,.083,.085);
   fino(rosto,pele,0,.047,-.116,.019,.029,.022);
   fino(rosto,0x7d433d,0,.009,-.113,.028,.005,.006);
   const olhos=grupo(rosto,0,.085,-.106);
   for(const s of [-1,1]){
    det(rosto,pele,s*.11,.071,.005,.019,.033,.019);
    if(coque)fino(rosto,ouro,s*.116,.036,.007,.014,.017,.012);
    if(armacao){
     det(rosto,marinho,s*.05,.078,-.108,.049,.033,.019,0,-s*.199);
     fino(rosto,0x407084,s*.049,.087,-.122,.037,.008,.005,0,-s*.199);
     caixa(rosto,marinho,s*.102,.083,-.059,.008,.009,.119,0,-s*.111,0,true);
    }else{
     fino(olhos,linho,s*.045,0,0,.022,.009,.008);
     fino(olhos,0x27171b,s*.045,0,-.007,.009,.01,.005);
    }
    fino(rosto,cabelo,s*.045,.107,-.104,.031,.006,.007,0,-s*.256,-s*.035);
    fino(rosto,0x7d433d,s*.029,.012,-.109,.012,.004,.005,0,-s*.19,s*.33);
   }
   if(armacao)caixa(rosto,marinho,0,.084,-.121,.036,.011,.013);
   el(rosto,cabelo,0,.188,.009,.121,.082,.127);
   el(rosto,cabelo,0,.117,.072,.113,.114,.071);
   if(coque){
    el(rosto,cabelo,0,.206,.132,.097,.092,.094);
    det(rosto,destaque,0,.183,.125,.085,.028,.076,.46);
   }else if(chapeu){
    el(rosto,destaque,0,.205,0,.133,.088,.144);
    el(rosto,destaque,0,.175,-.111,.132,.015,.137,-.103);
    fino(rosto,linho,0,.222,-.137,.034,.021,.005);
   }else if(estilo%3===0){
    for(let i=0;i<11;i++){
     const a=i*tau/11;
     det(rosto,cabelo,.084*sin(a),.182+.016*sin(5*a),.018+.091*cos(a),.051,.068,.052);
    }
   }else for(const s of [-1,1])el(rosto,cabelo,s*.097,.032,.059,.039,.186,.091,-.219);
   const femur=sentado?.443:.432,canela=sentado?.545:.432;
   for(const s of [-1,1]){
    const coxa=grupo(quadril,.095*s,0,0),joelho=grupo(coxa,0,-femur,0),pe=grupo(joelho,0,-canela,0);
    coxa.rotation.order='YXZ';
    const sola=grupo(pessoa);contato(sola,0,.015,0,.372,.575);
    const braco=grupo(peito,.212*s,.414,0),cotovelo=grupo(braco,0,-.301,0),mao=grupo(cotovelo,0,-.269,0);
    const pelePerna=curto?pele:calca;
    barra(coxa,calca,0,-femur*.48,0,.091,femur,.094);
    det(joelho,pelePerna,0,.006,0,.074,.074,.078);
    barra(joelho,pelePerna,0,-canela*.48,0,.069,canela,.077);
    barra(joelho,linho,0,-canela+.057,0,.055,.106,.06);
    el(pe,marinho,0,-.003,-.059,.076,.066,.144);
    det(pe,linho,0,-.055,-.057,.078,.022,.145);
    fino(pe,destaque,0,.03,-.121,.063,.009,.038,-.34);
    barra(braco,pele,0,-.17,0,.056,.277,.064);
    barra(braco,camisa,0,-.055,0,.082,.195,.091);
    friso(braco,destaque,0,-.149,0,.072,.02,.08);
    det(braco,camisa,0,.025,0,.072,.061,.084);
    det(cotovelo,pele,0,0,0,.053,.055,.054);
    barra(cotovelo,pele,0,-.135,0,.05,.266,.051);
    det(mao,pele,0,-.037,-.009,.041,.073,.054);
    fino(mao,pele,-s*.028,-.022,-.041,.017,.041,.021,.279);
    if(s===-1){
     barra(cotovelo,marinho,0,-.228,0,.044,.026,.049);
     fino(cotovelo,ouro,-.042,-.228,0,.009,.024,.024);
    }
    membros.push({s,coxa,joelho,pe,braco,cotovelo,mao,sola});
   }
   const objeto=livro?grupo(peito,0,.326,-.342):grupo(membros[1].mao,-.014,0,-.032);
   if(telefone){
    caixa(objeto,marinho,0,0,0,.098,.177,.018);
    fino(objeto,0x678a96,-.026,.068,-.011,.012,.012,.005);
    fino(objeto,0x152333,-.026,.068,-.016,.008,.008,.003);
    caixa(objeto,0x8cdbde,0,.001,.011,.086,.151,.006);
    caixa(objeto,linho,0,.042,.016,.065,.017,.002,0,0,0,true);
   }else if(livro){
    objeto.rotation.x=-.404;
    caixa(objeto,marinho,0,0,-.022,.023,.229,.026);
    for(const s of [-1,1]){
     const z=s<0?-.038:.038;
     caixa(objeto,destaque,s*.084,0,0,.179,.228,.022,0,-z*6);
     caixa(objeto,linho,s*.084,0,.011,.17,.215,.012,0,-z*6);
     caixa(objeto,marinho,s*.088,-.061,-.015,.167,.026,.006,0,-z*6);
     caixa(objeto,linho,s*.088,-.087,-.015,.167,.008,.006,0,-z*6);
     fino(objeto,linho,s*.084,.061,-.018,.026,.026,.009,0,-z*6);
     for(let k=0;k<6;k++)caixa(objeto,0x827577,s*.084,.08-.028*k,.019,.131,.006,.004,0,-z*6,0,true);
    }
   }
   return (t,x,ang,fase,peso,parou,notou,perto,leve)=>{
    pessoa.position.set(x,sentado?.172:p.yAgora,p.zAgora);pessoa.rotation.y=ang;
    fase=(fase+j*.381966)%1;
    const tc=leve?.85*j:t,ritmo=tc*1.76+j*4.71,resp=sin(ritmo)*.007;
    const conversa=par?.5+.5*sin(tc*1.75+p.z-par*.546+par*pi*.5):0;
    const ler=telefone?(sentado?.86+.10*sin(tc*1.15):parou):livro?1:0;
    const interesse=par?par*(.46+.12*sin(ritmo*.81)):0;
    const olha=sentado?interesse:.089*sin(.68*ritmo)+.42*parou+notou;
    const frente=sin(fase*tau)*peso;
    olhos.scale.y=leve?1:1-.921*Math.pow(Math.max(0,cos(ritmo*.83)),92);
    peito.rotation.set(-.034-.101*ler+resp,olha*.225-.109*frente,.019*sin(ritmo*.597),'YXZ');
    rosto.rotation.set(-.27*ler+.043*conversa*sin(ritmo*3)+resp,olha+.072*sin(ritmo*.81),.034*sin(ritmo*.57),'YXZ');
    if(sentado)quadril.position.y=.648;
    else quadril.position.y=.917-.077*peso*Math.abs(cos(fase*tau))+.48*resp;
    quadril.position.x=sentado?0:.026*frente;
    for(const m of membros){
     const {s,coxa,joelho,pe,braco,cotovelo,sola}=m;
     if(sentado){
      // Um pé avança e o outro recolhe. A altura do tornozelo é fixa.
      const apoio=s*.19*cos(j*1.063)+.037+.018*cos(ritmo*.46+s);
      const giro=-s*(.129+.066*sin(j))+.084*cos(j*.7);
      const angulo=Math.acos((.648-.077-canela*cos(apoio))/femur);
      coxa.rotation.set(angulo,giro,0,'YXZ');
      joelho.rotation.x=apoio-angulo;pe.rotation.x=-apoio;
      const d=femur*sin(angulo)+canela*sin(apoio)+.059;
      sola.position.set(s*.095-d*sin(giro),0,-d*cos(giro));sola.rotation.y=giro;
     }else{
      // A planta apoia durante metade da passada. Na outra metade o pé
      // se eleva e retorna, sem alterar a fase quando a pessoa para.
      const u=(fase+(s>0?0:.5))%1,r=u<.5?0:2*u-1;
      const frentePe=(u<.5?.313-1.252*u:-.313+.626*suave(r))*peso;
      const sobe=sin(pi*r)*.125*peso,h=quadril.position.y-.077-sobe;
      const dobra=Math.acos(limitar(Math.hypot(h,frentePe)/.864,0,1));
      coxa.rotation.x=Math.atan2(frentePe,h)+dobra;
      joelho.rotation.x=-2*dobra;
      pe.rotation.x=-coxa.rotation.x-joelho.rotation.x-.219*sin(pi*r)*peso;
      sola.position.set(s*.095+quadril.position.x,0,-frentePe-.059);
     }
     const gesto=par&&s===par?conversa:0;
     const a=sentado?.294+.087*cos(j+s+.2*resp):-.13+.392*frente*s;
     const b=sentado?1.585-a+.042*sin(j*2+s):.297+.118*peso;
     const maoLer=s===1||livro?ler:0;
     braco.rotation.set(a+(.552-a)*maoLer+.152*gesto,0,s*((sentado?.055:.105)+.156*gesto));
     cotovelo.rotation.set(b+(1.62-b)*maoLer+.704*gesto,0,-s*((sentado?.446:.098)+(sentado?.027:.383)*maoLer));
     if(s===1&&telefone)objeto.rotation.set(-braco.rotation.x-cotovelo.rotation.x-.29,-.22,0);
    }
    pessoa.updateMatrixWorld(true);
    for(const {l,g,c,m,perto:detalhe} of itens){
     if(detalhe&&!perto)continue;
     enviar(l,matriz.multiplyMatrices(g.matrixWorld,m),c)
    }
   }
  }
  // Cada trecho original ganha companhia ou um fluxo independente.
  // A distribuição usa as coordenadas, sem sorteios do trânsito ou das fachadas.
  const fluxo76=lista.slice(),passeios76=[];
  function vestir76(p){
    let escolhido=0,melhor=-1;
    for(let h=0;h<trajes75.length;h++){
      const k=trajes75[(p.j*17+h*23)%trajes75.length];
      if([15,122,123,124,125,126,127,128,129,131].includes(k))continue;
      let min=280;
      for(const q of fluxo76)if(q.traje75===k)min=Math.min(min,Math.hypot(q.x-p.x,q.z-p.z));
      const valor=min+(p.j*3+h*7)%19;
      if(valor>melhor){melhor=valor;escolhido=k}
    }
    p.traje75=escolhido;p.modelo75=uniformes64.chave75(escolhido);
    fluxo76.push(p)
  }
  for(const p of lista){
    if(p.sentado)continue;
    const par=p.j%4!==1,grupo=[p],lado=p.j%2?1:-1;
    const eixo=p.z-13.84*p.lado;
    const g={p,grupo,lado,eixo};passeios76.push(g);
    p.faixa76=par?0:-lado*.72;p.par76=0;
    if(par){
       const q={...p,j:fluxo76.length,par:0,par76:-lado,faixa76:lado,escala:.932+(p.j*13%11)*.009};
       p.par76=lado;
       vestir76(q);grupo.push(q)
    }
    const rapidez=1.07+.071*(p.j*11%8),pausa=1.69+.33*(p.j%7),ida=(p.b-p.a)/rapidez+.76;
    const q={...p,j:fluxo76.length,par:0,par76:0,faixa76:par?-lado:lado*.72,rapidez,pausa,ida,
       origem:(.51+(p.j*13%21)*.028)*(ida+pausa),escala:.93+(p.j*5%13)*.009};
    vestir76(q);grupo.push(q)
  }
  function trajeto76(p,t){
    const dur=p.ida+p.pausa,ciclo=((t+p.origem)%(2*dur)+2*dur)%(2*dur);
    const s=ciclo<dur?1:-1,h=ciclo%dur,u=Math.min(h,p.ida),r=.76;
    const d=p.rapidez*(u<r?.5*u*u/r:u>p.ida-r?p.ida-r-.5*(p.ida-u)**2/r:u-.5*r);
    const x=s>0?p.a+d:p.b-d,giro=suave((h-p.ida-p.pausa*.49)/(p.pausa*.43));
    p.sentido76=s;p.xAgora=x;
    p.giro76=-s*pi*.5+s*pi*giro;
    p.parou76=h>p.ida&&giro<.85;
    p.espera76=limitar(Math.min(u,p.ida-u)/r,0,1)
  }
  function fluxoBairro76(t,dt,ape){
    const carro=typeof player==='undefined'?null:player;
    for(const {p,grupo,eixo} of passeios76){
      const ultimo=grupo[grupo.length-1];
      if(grupo.some(q=>q.figura&&impactos83.ocupado(q.figura.root))){for(const q of grupo)q.atraso76=(q.atraso76||0)+dt;continue}
      for(const q of grupo){
        const rel=q.par76?p:q;
        q.xAnt76=q.xAgora;q.zAnt76=q.zAgora;
        if(q===rel){
          trajeto76(q,t-(q.atraso76||0));
          if(!ape&&carro&&typeof obstaculos56!=='undefined'&&obstaculos56.ceder(q.xAgora,q.z,q.sentido76,true,carro)){
            q.atraso76=(q.atraso76||0)+dt;trajeto76(q,t-q.atraso76);q.parou76=true
          }
        }else{
          q.sentido76=p.sentido76;q.xAgora=p.xAgora+.34*sin(.74*t+q.j)*p.espera76;
          q.giro76=p.giro76;q.parou76=p.parou76
        }
      }
      const junta=suave((Math.abs(ultimo.xAgora-p.xAgora)-1)/3.6);
      const perto=ape&&carro&&Math.abs(carro.z-p.z)<3.25;
      for(const q of grupo){
        const x=q.xAgora,dz=perto?carro.z-q.z:0,dx=perto?carro.x-x:100;
        const lateral=.79*q.faixa76;
        const natural=q.par76?(q.faixa76*.68-.19*p.par76+.069*sin(t*.95+q.j*.82)):
           (.339*q.faixa76+.135*sin(t*.57+q.j*.517));
        let z=q.z+q.lado*(lateral+(natural-lateral)*junta);
        // Antes de desviar para o mesmo lado, a companhia cede um passo.
        const centro=perto?carro.z-p.z:0;
        const previsao=(1-suave((Math.abs(dx)-2.1)/3.15))*(1-suave((Math.abs(centro)-.91)/.76));
        const estreito=previsao*suave((Math.abs(centro)-.09)/.25);
        if(q!==p&&q.par76){
           const desejado=p.xAgora-.956*p.sentido76*p.espera76;
           q.xAgora+=(desejado-q.xAgora)*estreito;
        }
        let olha=q.par76*q.lado*q.sentido76*(.245+.199*sin(1.12*t+p.j));
        if(perto&&Math.abs(dx)<3.2){
           const peso=1-suave((Math.abs(dx)-.79)/2.35);
           if(!q.ladoLivre76)q.ladoLivre76=Math.abs(dz)>.19?(dz>0?-1:1):(q.faixa76*q.lado||-p.par76*q.lado||1);
           const sinal=q.ladoLivre76;
           const desviar=limitar(carro.z+sinal*.836,q.z-.797,q.z+.797);
           if(Math.abs(carro.z-z)<.842)z+=(desviar-z)*peso;
           olha=olha*(1-peso)+limitar(Math.atan2(-dz*q.sentido76,Math.max(.75,dx*q.sentido76)),-.75,.75)*peso
        }
        else q.ladoLivre76=0;
        q.zAgora=q.zAnt76==null?z:limitar(z,q.zAnt76-1.27*dt,q.zAnt76+1.27*dt);q.olha76=olha
      }
      // A faixa de passagem é delimitada pelos coqueiros e as fachadas.
      // Separar os centros no eixo do passeio quando alguém ocupa uma das bordas.
      const resolver=(q,b,raio)=>{
         const dx=q.xAgora-(b?b.xAgora:carro.x),dz=q.zAgora-(b?b.zAgora:carro.z);
         if(Math.abs(dx)>raio||Math.abs(dz)>raio)return false;
         const d=Math.hypot(dx,dz);if(d>raio-.001)return false;
         const peso=b?.5:1,k=(raio-d)*peso/Math.max(.001,d),x=d<.001?(q.sentido76||1)*raio*peso:dx*k;
         const z=dz*k;
         q.xAgora=limitar(q.xAgora+x,q.a-.46,q.b+.46);q.zAgora=limitar(q.zAgora+z,p.z-.8,p.z+.8);
         if(b){b.xAgora=limitar(b.xAgora-x,b.a-.46,b.b+.46);b.zAgora=limitar(b.zAgora-z,p.z-.8,p.z+.8)}
         return true
      };
      for(let i=0;i<9;i++){
         let ajustar=false;
         for(let j=0;j<grupo.length;j++){
            const q=grupo[j];if(perto&&resolver(q,null,.79))ajustar=true;
            for(let k=0;k<j;k++)if(resolver(q,grupo[k],.769))ajustar=true
         }
         if(!ajustar)break
      }
      if(grupo.some(q=>q.xAnt76!=null&&impactos83.espera(q.xAnt76,q.zAnt76,q.xAgora,q.zAgora))){
         for(const q of grupo){if(!q.parou76)q.atraso76=(q.atraso76||0)+dt;
            q.xAgora=q.xAnt76;q.zAgora=q.zAnt76;q.parou76=true}
      }
      for(const q of grupo){
        const pertoRampa=q.x< -200&&Math.abs(q.xAgora-q.x)<33;
        q.yAgora=pertoRampa?(passagens56.piso(q.xAgora,q.zAgora)??.15):.15;
        const dx=q.xAgora-(q.xAnt76??q.xAgora),dz=q.zAgora-(q.zAnt76??q.zAgora);
        const distancia=Math.hypot(dx,dz);
        const altura=q.escala*(/Female|woman/.test(q.modelo75)?.995:1.062);
        q.passos76=(q.passos76??q.j*.613)+distancia/(1.252*altura);
        if(dt>0)q.vel76=Math.min(2,distancia/dt);
        const virar=q.parou76?0:limitar(Math.atan2(-dz*q.sentido76,Math.abs(dx)+.28*dt),-.62,.62);
        q.ang76=(q.ang76??0)+(virar-(q.ang76??0))*(1-Math.exp(-dt*7))
      }
    }
  }
  function recolher76(p){
   for(const q of fluxo76)if(q!==p&&q.traje75===p.traje75&&q.ativo)return;
   if(typeof calcada76!=='undefined')for(const q of calcada76)if(q.traje76===p.traje75&&q.person.root.visible)return;
   uniformes64.afastar75(p.traje75)
  }
  const frente=new T.Vector3();
  let tempo=0,anterior=null;
  function atualizar(t,visivel){
   const dt=anterior===null?0:limitar(t-anterior,0,.118);anterior=t;
   raiz.visible=!!visivel;
   if(!visivel)return;
   tempo+=dt;
   const leve=typeof movimentoSuave!=='undefined'&&movimentoSuave.matches;
   const ape=typeof walking!=='undefined'&&walking;
   camera.getWorldDirection(frente);
   const {x,y,z}=camera.position;
   const limite=eco?61:96;
   for(const l of lotes)l.n=0;
   pano.emissive.set(noite?0x20202d:0x080707);
   fluxoBairro76(tempo,dt,ape);
   for(const p of fluxo76){
    if(p.figura&&impactos83.ocupado(p.figura.root))continue;
    if(p.sentado)p.zAgora=p.z;
    const a=p.sentado?[p.x,-pi/2+p.par*.202,0,0,1,0]:[p.xAgora,p.giro76+p.ang76,p.passos76,1,p.parou76?1:0,p.olha76];
    const dx=a[0]-x,dz=p.zAgora-z,dy=1-y,d2=dx*dx+dy*dy+dz*dz;
    const alcance=p.j<65?limite:eco?34:62;
    const distante=d2>alcance*alcance||d2>144&&dx*frente.x+dy*frente.y+dz*frente.z< -2.25;
    if(!distante||d2<(alcance+14)**2)uniformes64.reservar75(p.traje75);
    if(distante&&p.ativo)recolher76(p);
    p.ativo=!distante;
    // Os lotes de fundo permanecem coletivos. Dentro do limite de detalhe
    // o mesmo morador ocupa a mesma rota com rosto e articulações próprios.
    const raio63=(eco?18:32)*(p.detalhado63?1.125:1);
    const perfil68=[5,9,1,13,11,1,8,6,12][(p.j*7+2)%9];
    const perto=p.detalhado63=!distante&&(d2<raio63*raio63||uniformes64.ativo(perfil68));
    if(p.figura)p.figura.root.visible=perto;
    if(distante)continue;
    if(perto){
     const {j,par,sentado}=p;
     if(!p.figura){
      
      p.figura=pessoas58.criar({id:p.j<65?perfil68:/Female|woman/.test(p.modelo75)?9:8,j,traje75:p.traje75,assento75:p.z,pai:raiz,
       cores:tons[(j*5+1)%8],par,sentado:sentado?.648:0,
       telefone:!par&&j%2===0,livro:sentado&&!par&&j%2===1});
      const feminino75=/Female|woman/.test(p.modelo75);
      p.figura.root.scale.setScalar(p.sentado?1:p.escala*(feminino75?.995:1.062))
     }
     const [x,ang,fase,peso,pausa,olhar]=a;
     p.figura.root.position.set(x,sentado?.172:p.yAgora,p.zAgora);p.figura.root.rotation.y=ang;
     const relogio=leve?.85*j:tempo;
     p.figura.animate(fase*tau,p.vel76||0,{comprimento:1.252,eco,leve,dist2:d2,relogio,
      pausa:pausa>.5,olhar:olhar+par*(.31+.093*sin(relogio*1.8)),dupla76:p.par76||0,conversa:p.par76?p.par76*.93*sin(1.27*relogio+p.z):par*sin(relogio*1.72+p.z)})
    }else{
     if(!p.animar)p.animar=pessoas(p);
     p.animar(tempo,...a,false,leve)
    }
   }
   for(const {malha,n} of lotes){
    malha.visible=n>0;malha.count=n;
    if(!n)continue;
    for(const m of [malha.instanceMatrix,malha.instanceColor]){
     m.clearUpdateRanges();m.addUpdateRange(0,n*m.itemSize);m.needsUpdate=true
    }
   }
  }
  // A orientação da câmera pode mudar ao passar por uma pessoa. O teste
  // permanece válido atrás da câmera perto do banco durante a caminhada.
  function livre(x,z){
   if(!raiz.visible||x<14.50||x>15.97)return true;
   for(const p of lista)if(p.sentado&&Math.abs(p.z-z)<.6&&p.ativo)return false;
   return true;
  }
  return {atualizar,livre,lista,fluxo76}
 }
 function atualizar(t,visivel=true){
  if(!cena&&!visivel)return;
  if(!cena)cena=montar();
  cena.atualizar(t,visivel)
 }
 function livre(x,z){return !cena||cena.livre(x,z)}
 return {atualizar,livre,get lista75(){return cena?.lista},get fluxo76(){return cena?.fluxo76}}
})();
