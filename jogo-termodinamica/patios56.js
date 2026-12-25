'use strict';
// Fachadas voltadas para a calçada. O terreno acompanha os dois bordos da
// entrada. Marquises e térreos compartilham as cotas com a planta caminhável.
const patios56=(()=>{
 const {abs,PI,sin,cos,min,max,ceil}=Math;
 const dupla=[-1,1],madeira=0xbb8960,cal=0xfaf5ee,borda=0x4c595c,dourado=0xcd986b;
 const basico=new T.MeshLambertMaterial({vertexColors:true});
 const pedra=materiais56.padrao();
 const iluminada=new T.MeshBasicMaterial({color:0xffdd98});
 const flor=new T.MeshPhongMaterial({vertexColors:true,shininess:12});
 const janelaFundo=new T.MeshLambertMaterial({vertexColors:true});
 function telhado(l,b,d){
    const c=l.c,F=c.d/2,X=c.w/2,y=c.cota+c.andar*(c.h+.195);
    const tons=soleiras57.perfil(l),tc=[0xf5e1d4,0xfbf0ec,0xecc3ad,0xd4bfab][c.n%4];
    if(c.telhado>.8){
       // Oitões, duas águas, espelho do frechal, ripado e cumeeira contínua.
       const k=c.estilo===4||c.estilo===7,R=k?F:X,L=k?X:F;
       const a=R+.324,t=L+.34,Y=y+c.telhado;
       const p=(x,h,z)=>k?[z,h,-x]:[x,h,z];
       for(const s of dupla){
          b.face(p(-s*R,y,s*L),p(s*R,y,s*L),p(0,Y,s*L),null,tons.cor,0);
          const h=Y-c.telhado*a/R+.108;
          const u=Y+.108;
          b.face(p(-s*a,h,s*t),p(0,u,s*t),p(0,u,-s*t),p(-s*a,h,-s*t),tc,2);
          b.face(p(-s*a,h-.108,s*t),p(-s*a,h-.108,-s*t),p(0,u-.108,-s*t),p(0,u-.108,s*t),madeira,11);
          b.face(p(-s*a,h,-s*t),p(-s*a,h-.108,-s*t),p(-s*a,h-.108,s*t),p(-s*a,h,s*t),0x71412a,3);
          for(const f of dupla){
             const j=s===f;
             const pt=(i,delta)=>p(i===j?-s*a:0,(i===j?h:u)+delta,f*t);
             b.face(pt(true,-.108),pt(false,-.108),pt(false,0),pt(true,0),0x905139,2)
          }
          if(d){
            const n=ceil(2*t/.447);
            for(let j=0;j<n;j++){
               const z=(j+.5)*2*t/n-t;
               // A face superior dos caibros acompanha a água por inteiro.
               // Na frente baixa a cobertura do alpendre ocupa o mesmo vão.
               if(k&&s<0&&abs(z)<l.portico+.164)continue;
               d.trecho(p(s*R,y-.04,z),p(s*a,h-.148,z),.068,.08,madeira,11)
            }
          }
       }
       // Cumeeira moldada. A face de apoio segue o plano das telhas dos
       // dois lados e a capa abaulada fecha também os topos da empena.
       const n=d?8:2;
       const aro=(i,z,alto)=>{
          const x=(2*i/n-1)*.091;
          return p(x,Y+.108-c.telhado*abs(x)/R+(alto?.012+.047*sin(PI*i/n):0),z)
       };
       for(let i=0;i<n;i++){
          b.face(aro(i,t,true),aro(i+1,t,true),aro(i+1,-t,true),aro(i,-t,true),tons.barro,2);
          for(const s of dupla){
             const u=s>0?i:i+1;
             b.face(aro(u,s*t,false),aro(u+s,s*t,false),aro(u+s,s*t,true),aro(u,s*t,true),0x8e492f,2)
          }
       }
       for(const s of dupla){
          const i=s>0?n:0;
          b.face(aro(i,s*t,false),aro(i,-s*t,false),aro(i,-s*t,true),aro(i,s*t,true),0x9d4e33,2)
       }
    }else{
       const h=.361+.041*(c.estilo%3),laje=0xd9d0c2;
       b.caixa(0,y+.071,0,c.w+.354,.142,c.d+.372,laje,1);
       for(const s of dupla){
          b.caixa(0,y+.142+h/2,s*(F-.064),c.w,h,.128,tons.e===1?tons.cor:tons.borda,0);
          b.caixa(s*(X-.064),y+.142+h/2,0,.128,h,c.d-.256,tons.cor,0);
          b.caixa(0,y+.172+h,s*(F-.064),c.w+.092,.06,.181,cal,12);
          b.caixa(s*(X-.064),y+.172+h,0,.181,.06,c.d-.309,cal,12)
       }
       if(d){
         const n=c.detalhe%3+2,x=(X-1.68)*.39;
         for(let i=0;i<n;i++){
           const z=-1.52+i*1.164;
           d.caixa(x,y+.31425,z,1.7,.3445,.72,borda,13);
           d.caixa(x,y+.528,z,1.837,.083,.89,0x374863,13);
           for(const s of dupla)d.caixa(x+s*.455,y+.572,z,.877,.005,.823,0x31425b,13,null,16)
         }
       }
    }
 }
 // O alpendre encosta nos dois pilares da planta. A cota inferior
 // permanece igual com a cobertura de telha ou a laje da varanda.
 function alpendre(l,b,d,luz){
    const {c}=l,t=soleiras57.perfil(l),e=c.estilo;
    const H=c.h+c.cota,Z=c.d/2,R=l.portico+.082,v=l.varanda;
    const coberta=c.andar===1&&c.telhado>.8;
    let stem=0;
    if(coberta){
       const largura=R+.039,fim=Z+v+.082,prof=fim-Z;
       const topo=z=>H+.128-.166*(z-Z)/prof,base=z=>topo(z)-.061;
       // A água termina antes do jardim. O espelho da telha segue
       // a inclinação da camada superior e o frechal apoia o beiral.
       const sup=(s,z)=>[s*largura,topo(z),z],inf=(s,z)=>[s*largura,base(z),z,.67];
       b.face(sup(-1,fim),sup(1,fim),sup(1,Z),sup(-1,Z),0xf6e1d3,2);
       b.face(inf(-1,Z),inf(1,Z),inf(1,fim),inf(-1,fim),t.madeira,11);
       b.face(inf(-1,fim),inf(1,fim),sup(1,fim),sup(-1,fim),t.barro,2);
       for(const s of dupla){
          const z0=s>0?fim:Z,z1=s>0?Z:fim;
          b.face(inf(s,z0),inf(s,z1),sup(s,z1),sup(s,z0),t.madeira,11)
       }
       // Vigas com topos em bisel, sem arestas que atravessem o telhado.
       const baixo=H-.178;
       for(const z of [Z+.049,Z+v-.164]){
          const r=z>Z+.05?.099:.049;
          const pt=(s,z,alto)=>[s*R,alto?base(z):baixo,z];
          for(const s of dupla){
             const a=z+s*r,f=z-s*r;
             b.face(pt(-s,a,false),pt(s,a,false),pt(s,a,true),pt(-s,a,true),t.madeira,11);
             b.face(pt(s,a,false),pt(s,f,false),pt(s,f,true),pt(s,a,true),t.madeira,11)
          }
          b.face(pt(-1,z-r,false),pt(1,z-r,false),pt(1,z+r,false),pt(-1,z+r,false),t.madeira,11)
       }
       const n=2*ceil((R-.14)/.485),a=Z+.098,f=Z+v-.263;
       if(d&&f>a+.04){
          for(let i=0;i<=n;i++){
             const x=(2*i/n-1)*(R-.066);
             d.trecho([x,base(a)-.049,a],[x,base(f)-.049,f],.055,.098,t.madeira,11)
          }
          // Bocas da última fiada de telhas. O fundo sombreado, a borda
          // do barro e a água têm volumes distintos na vista da calçada.
          const q=ceil(largura*2/.206),w=largura*2/q;
          for(let i=0;i<q;i++){
             const x=(i+.5)*w-largura,cor=i%5===0?0xc37550:t.barro;
             const h=(i%4===1?.058:.051);
             const arco=(j,z)=>[x+(j/4-.5)*w*.97,topo(z)+sin(PI*j/4)*h,z,.79+sin(PI*j/4)*.21];
             for(let j=0;j<4;j++)d.face(arco(j,fim),arco(j+1,fim),arco(j+1,fim-.233),arco(j,fim-.233),cor,2);
             const p=arco(0,fim);
             d.face(p,arco(4,fim),arco(3,fim),arco(2,fim),0x64381f,2);
             d.face(p,arco(2,fim),arco(1,fim),null,0x64381f,2)
          }
          // A luminária é aparafusada no caibro central.
          stem=base(Z+v-.508)-.098-baixo;
       }
    }else{
       b.caixa(0,H-.089,Z+v*.5,2*R,.178,v,t.moderno?0xdfd6c7:cal,1,null,c.andar===1?31:15);
       b.face([-R,H-.178,Z,.56],[R,H-.178,Z,.56],[R,H-.178,Z+v],[ -R,H-.178,Z+v],t.moderno||e===5?t.madeira:t.faixa,t.moderno||e===5?11:0);
       if(d){
          const cor=e===1?t.borda:t.faixa;
          d.caixa(0,H-.068,Z+v+.019,2*R+.076,.091,.038,cor,11);
          for(const s of dupla)d.caixa(s*(R+.019),H-.068,Z+v*.5,.038,.091,v,cor,11);
          if(e===1||e===8)d.caixa(0,H-.148,Z+v+.028,2*R-.11,.035,.056,t.borda,13)
       }
    }
    if(d){
       const pos=Z+v-.508,y=H-.178;
       if(stem>.001)d.caixa(0,y+stem*.5,pos,.038,stem,.039,borda,13,null,15);
       d.caixa(0,y-.022,pos,.18,.044,.174,borda,13);
       luz.caixa(0,y-.047,pos,.153,.006,.145,cal,0,null,32)
    }
 }
 function simples(l,g){
    const {c}=l,b=talha56.lote(),X=c.w/2,Z=c.d/2;
    const fundo=talha56.lote(),t=soleiras57.perfil(l);
    for(const p of c.pisos){
       b.caixa(0,p.y+(p.h+.195)/2,0,c.w,p.h+.195,c.d,t.cor,0,null,15);
       for(const v of p.vaos){
          if(v.interno)continue;
          const janela=v.tipo==='janela';
          const a=v.eixo?[v.x,p.y+v.y,v.z+v.s*.097,v.span,v.h,.032]:[v.x+v.s*.097,p.y+v.y,v.z,.032,v.h,v.span];
          fundo.caixa(...a,janela?0x344951:0x573e38,0,null,v.eixo?(v.s>0?1:2):(v.s>0?4:8))
       }
    }
    b.caixa(0,c.cota-.062,0,c.w,.124,c.d,0xc6b2a3,1,null,15);
    alpendre(l,b);
    for(const o of l.porticos)b.caixa(o.x,c.cota+(c.h-.178)*.5,o.z,.198,c.h-.178,.198,t.faixa,0,null,15);
    for(const j of l.jardins)b.caixa(j.x,.158,j.z,j.w,.016,j.d,0x81915b,0,null,16);
    for(const m of l.muros)b.caixa(m.x,.15+m.h*.5,m.z,m.w,m.h,m.d,t.cor,0);
    telhado(l,b);
    b.fechar('Volumes • '+c.id,g,basico);fundo.fechar('Vãos • '+c.id,g,janelaFundo,false)
 }
 // A sombra de contato modula os vértices do próprio revestimento. Uma
 // faixa do piso só recebe cortes em Z se estiver ao alcance de algum pé.
 // As UV permanecem métricas e contínuas, sem decalque nem nova passada.
 function pisoVaranda(l,b,tom,material){
    const {c,varanda}=l,X=c.w*.5,Z=c.d*.5,frente=Z+varanda,y=c.cota,apoios=[];
    function apoio(x,z,w,d,raio,peso){
       apoios.push({x,z,u:w*.5,v:d*.5,raio,peso})
    }
    for(const p of l.porticos)apoio(p.x,p.z,.253,.253,.18,.57);
    for(const f of l.floreiras)apoio(f.x,f.z,1.244,.314,.184,.71);
    for(const a of l.redes){
       apoio(a.x,a.z,1.38,.109,.318,.251);
       for(const s of dupla){
          apoio(a.x+.791*s,a.z,.134,1.057,.153,.503);
          for(const k of dupla)apoio(a.x+.791*s,a.z+.46*k,.111,.117,.082,.534)
       }
    }
    function cortes(lista,emX){
       const a=emX?-X:Z,b=emX?X:frente,t=emX?[a,b]:[a,a+.066,a+.219,b];
       for(const p of lista){
          const centro=emX?p.x:p.z,r=emX?p.u:p.v;
          for(const s of dupla)for(const d of [0,p.raio*.36,p.raio]){
             const n=centro+s*(r+d);
             if(n>a+.001&&n<b-.001)t.push(n)
          }
       }
       t.sort((m,n)=>m-n);
       return t.filter((n,i)=>!i||n-t[i-1]>.0005)
    }
    function pt(x,z,lista){
       let luz=1-.322*max(0,1-(z-Z)/.219)**2;
       for(const p of lista){
          const dx=max(0,abs(x-p.x)-p.u),dz=max(0,abs(z-p.z)-p.v);
          const k=max(0,1-Math.hypot(dx,dz)/p.raio);
          luz*=1-p.peso*k*k
       }
       return [x,y,z,luz]
    }
    const xs=cortes(apoios,true);
    for(let i=1;i<xs.length;i++){
       const a=xs[i-1],d=xs[i],ativos=apoios.filter(p=>p.x+p.u+p.raio>a&&p.x-p.u-p.raio<d);
       const zs=cortes(ativos,false);
       for(let j=1;j<zs.length;j++){
          const z=zs[j-1],f=zs[j];
          b.face(pt(a,f,ativos),pt(d,f,ativos),pt(d,z,ativos),pt(a,z,ativos),tom,material)
       }
    }
 }
 // A grama encerra no rodapé. O lancil não ocupa o mesmo plano do muro.
 function canteiro(l,j,b){
    const m=l.muros.find(q=>q.x===j.x),a=j.x-j.w*.5+.058,d=j.x+j.w*.5-.058;
    const tras=j.z-j.d*.5,inicio=tras+.058,fim=m?m.z-m.d*.5-.01:j.z+j.d*.5-.058;
    // Canteiro em pequenas faixas métricas. As raízes, a guia e a
    // mureta modulam a luz de contato sem sobrepor polígonos ao solo.
    const folhas=l.plantas.filter(t=>t.x>a&&t.x<d&&t.z>inicio&&t.z<fim);
    const nx=ceil((d-a)/.382),nz=ceil((fim-inicio)/.478);
    const p=(i,j)=>{
       const x=a+(d-a)*i/nx,z=inicio+(fim-inicio)*j/nz;
       let f=.92+.058*sin(2.65*x+z)+.041*sin(1.17*x-2.98*z);
       if(i===0||i===nx||j===0)f*=.77;
       if(j===nz)f*=m?.56:.81;
       for(const t of folhas){
          const grande=t.tipo!=='macico'&&t.tipo!=='bromelia';
          const r=grande?.928:.625;
          const k=max(0,1-((x-t.x)**2+(z-t.z)**2)/(r*r));
          f*=1-(grande?.563:.351)*k*k
       }
       return [x,.166,z,f]
    };
    const cor=l.c.n%3===0?0xe7efc3:0xe4eaba;
    for(let x=0;x<nx;x++)for(let z=0;z<nz;z++)
       b.face(p(x,z+1),p(x+1,z+1),p(x+1,z),p(x,z),cor,7);
    // Vegetação baixa plantada pelo lado interno do muro. Mantém a
    // passagem livre e não participa dos sorteios de flora da cidade.
    if(m&&fim-inicio>1.64){
       const n=ceil((d-a)/.24),lote=l.c.detalhe;
       const folhagem=[0x679644,0x658a47,0x668e3c,0x729946,0x82a854];
       for(let i=0;i<n;i++){
          const x=a+((i+.5)/n)*(d-a),z=fim-.168-.073*cos(i*16.8+lote);
          for(let k=0;k<3;k++){
             const larg=.011+.008*sin(k*6.17+i*7)**2;
             const dx=.088*cos(i*1.713+k),dz=.083*sin(i*7+k*2);
             const h=.114+.152*sin(i*2.381+k+.81*lote)**2,cor=folhagem[(lote+i+k)%5];
             const A=[x-larg,.166,z,.315],B=[x+larg,.166,z,.413],C=[x+dx,.166+h,z+dz,1];
             b.face(A,B,C,null,cor,7);b.face(B,A,C,null,cor,7)
          }
       }
    }
    for(const s of dupla){
       b.caixa(j.x+s*(j.w*.5-.029),.169,j.z,.058,.038,j.d,cal,1,null,31);
       if(s<0||!m)b.caixa(j.x,.169,j.z+s*(j.d*.5-.029),j.w-.116,.038,.058,cal,1,null,31)
    }
 }
 function alvenaria(l,m,b,d,t){
    const {x,z,w,h}=m,esp=m.d*.5,cor=t.e===1||t.e===4?t.cor:t.moderno?0xddcfb8:cal;
    const tom=t.e===4||t.e===7?0xf5d8b9:cor,mat=t.e===4||t.e===7?4:t.moderno?14:0;
    const inicio=x-w/2,fim=x+w/2,topo=.15+h,altura=topo-.057;
    const fundo=.204,pilar=min(.291,w*.21),livre=w-2*pilar;
    const trab=altura-fundo>.268&&livre>1.03;
    const franja=trab?min(.241,(altura-fundo)*.73):0,soleira=altura-franja;
    b.caixa(x,.177,z,w,.054,m.d,0xa69683,1,null,15);
    // A grade fica contida entre pilares e chapim. As vedações usam
    // a projeção do muro da malha, sem projetar ferragens sobre a rampa.
    for(const s of dupla){
       const u=x+s*w*.5,v=x-s*w*.5,y=z+s*esp;
       const a=trab?u-s*pilar:u,f=trab?v+s*pilar:v;
       b.face([f,fundo,y,.485],[a,fundo,y,.485],[a,soleira,y,.91],[f,soleira,y,.91],tom,mat);
       if(!trab)b.face([u,fundo,y,.485],[u,fundo,z-s*esp,.485],[u,altura,z-s*esp],[u,altura,y],tom,mat);
    }
    if(trab){
       for(const s of dupla){
          const u=x+s*(w-pilar)/2;
          b.caixa(u,(altura+fundo)*.5,z,pilar,altura-fundo,m.d,t.e===1?cal:t.cor,0,null,15);
          d.caixa(u,altura-.052,z+esp+.007,pilar-.035,.033,.014,t.borda,13,null,61)
       }
       b.caixa(x,soleira+.016,z,livre,.032,m.d,0xb9a88b,1,null,19);
       const h=franja-.032,meio=altura-h*.5;
       if(t.grade===0||t.moderno){
          const n=ceil(livre/.126);
          for(let i=0;i<n;i++){
             const u=x+livre*((i+.5)/n-.5);
             b.caixa(u,meio,z,livre*(t.moderno?.485:.266)/n,h,.061,t.moderno?t.madeira:t.borda,t.moderno?11:13,null,15)
          }
       }else if(t.grade===1){
          const n=ceil(livre/.472);
          for(let i=0;i<n;i++){
             const u=x+livre*((i+.5)/n-.5);
             b.caixa(u,meio,z,.036,h,.041,t.borda,13,null,15)
          }
          for(const s of dupla)b.caixa(x,meio+s*h*.231,z+.036,livre,.036,.031,t.madeira,11,null,51)
       }else{
          // Elementos vazados de cerâmica, com furo passante.
          const n=ceil(livre/.255),u=livre/n,tom=t.grade===2?t.barro:0xfbe6ce;
          for(let i=0;i<n;i++){
             const a=inicio+pilar+i*u;
             b.caixa(a+.024,meio,z,.048,h,.116,tom,0,null,15);
             if(t.grade===2&&h>.112)d.trecho([a+.048,meio-.5*h+.021,z],[a+u,meio+.5*h-.021,z],.074,.042,tom,0)
          }
       }
    }
    b.caixa(x,altura+.0285,z,w+.03,.057,m.d+.036,t.e===1||t.e===4?cal:0xbca994,12);
    if(x>0&&trab){
       // Portinhola do correio para envelopes, no pilar do passeio.
       const u=inicio+pilar*.5,fr=z+esp,cy=fundo+.118;
       d.caixa(u,cy,fr+.007,pilar-.032,.167,.014,borda,13,null,61);
       d.caixa(u,cy+.033,fr+.016,pilar-.065,.032,.004,0x1a2022,13,null,61);
       d.caixa(u,cy+.061,fr+.022,pilar-.047,.018,.016,t.borda,13,null,61);
       d.caixa(u,cy-.039,fr+.02,.021,.021,.012,0xb09567,13,null,61)
    }
 }
 // A malha da rampa e o apoio de quem caminha compartilham os nove
 // pontos da guia curva. A consulta funciona mesmo antes de ativar o lote.
 const rampas=new WeakMap(),larguraRampa=1.64,faixas=8;
 let enderecos=null;
 function rampa(l){
    let a=rampas.get(l);
    if(a)return a;
    const Z=l.c.d/2,inicio=Z+l.varanda,h1=l.rua?.175:.153;
    const k=1+Math.floor((l.recuo-l.varanda)/.873);
    const limites=Array.from({length:faixas+1},(_,i)=>Z+lotes56.recuo(l.c,(i/faixas-.5)*larguraRampa));
    a={Z,inicio,h1,k,limites};rampas.set(l,a);return a
 }
 const setor=n=>Math.floor(n/16);
 function indexar(){
    const mapa=new Map();
    for(const l of lotes56.casas){
       const {Z,limites}=rampa(l),c=l.c;
       const pontos=[];
       for(const x of dupla)for(const z of [Z,max(...limites)+.06])
          pontos.push(malha56.global(c,x*larguraRampa*.5,z));
       const xs=pontos.map(p=>p.x),zs=pontos.map(p=>p.z);
       for(let i=setor(min(...xs)-.001);i<=setor(max(...xs)+.001);i++)
          for(let j=setor(min(...zs)-.001);j<=setor(max(...zs)+.001);j++){
             const chave=i*1000+j;
             if(!mapa.has(chave))mapa.set(chave,[]);
             mapa.get(chave).push(l)
          }
    }
    return mapa
 }
 function alturaRampa(x,z){
    if(!enderecos)enderecos=indexar();
    const lista=enderecos.get(setor(x)*1000+setor(z));
    if(!lista)return null;
    for(const l of lista){
       const c=l.c,p=malha56.local(c,x,z);
       if(abs(p.x)>larguraRampa*.5+1e-7)continue;
       const {Z,inicio,h1,k,limites}=rampa(l);
       if(p.z<Z-1e-7)continue;
       if(p.z<=inicio)return c.cota;
       const u=max(0,min(faixas,(p.x/larguraRampa+.5)*faixas)),i=min(faixas-1,Math.floor(u)),s=u-i;
       const a=limites[i]-inicio,b=limites[i+1]-inicio,d=a+(b-a)*s,v=p.z-inicio;
       if(v>d+(l.rua?.04:1e-6))continue;
       if(v>=d)return h1;
       // A diagonal usada por talha56 une (esquerda, fim) à (direita,
       // início). Interpolar a faixa inteira como quadrilátero produz
       // erro nas quinas das rampas, onde a e b diferem.
       const j=min(k-1,Math.floor(k*v/d)),q=k*v-j*d;
       const f=q<=(1-s)*a?q/a:1-(d-q)/b;
       return c.cota+(h1-c.cota)*(j+f)/k
    }
    return null
 }
 function detalhar(l,g){
    const {c}=l,b=talha56.lote(),d=talha56.lote(),t=talha56.lote(),luz=talha56.lote();
    const X=c.w/2,Z=c.d/2,y=c.cota,h=c.h,v=l.varanda,r=l.portico;
    const p=c.pisos[0],cor=l.acento;
    const pedraClara=0xf0ded0,terra=0xe4c1a1;
    const azulejo=[0xfff6e6,0xe8f4ef,0xf1dfc9,0xd2d9d6][c.n%4];
    telhado(l,b,d);
    b.caixa(0,(.15+y)/2,Z+v/2,c.w,y-.15,v,pedraClara,1,null,13);
    // Uma paginação para a entrada inteira. As oito faixas da malha
    // encaixam na divisa, sem alternar de revestimento a cada trecho.
    const tons=soleiras57.perfil(l),tapete=larguraRampa;
    const terreo=[9,6,14,5,5,6,5,14,5][tons.e];
    const piso=tons.i===1&&terreo!==5?5:terreo;
    const caminho=[9,6,14,12,4,5,1,14,5][tons.e];
    const margem=tons.moderno?1:caminho===4?14:12;
    const corP=[0xffeed1,0xeee4d6,0xf5e5d7,0xded9cd,0xffe8cf,0xd6dddb,0xe1e0d7,0xf2d9bf,0xe1e0d5][tons.e];
    const beirada=tons.moderno?0xa69d8d:tons.e===4||tons.e===7?0xd0ab8d:0xbeae98;
    pisoVaranda(l,b,piso===5||piso===6?azulejo:cal,piso);
    const {inicio,h1,limites,k}=rampa(l),n=faixas;
    for(let i=0;i<n;i++){
      const u=(i/n-.5)*tapete,a=u+tapete/n;
      const y0=limites[i],y1=limites[i+1];
      const pt=(x,f,tt)=>[x,h1+(y-h1)*(1-tt),inicio+(f-inicio)*tt];
      for(let j=0;j<k;j++){
        const s=j/k,r=(j+1)/k;
          const lado=i===0||i===n-1;
          b.face(pt(u,y0,r),pt(a,y1,r),pt(a,y1,s),pt(u,y0,s),lado?beirada:corP,lado?margem:caminho);
      }
      const q=[u,h1,y0],w=[a,h1,y1];b.face([u,.15,y0],[a,.15,y1],w,q,terra,1);
      if(!i)b.face([u,.15,inicio],[u,.15,y0],q,[u,y,inicio],terra,1);
      if(i===n-1)b.face([a,.15,y1],[a,.15,inicio],[a,y,inicio],w,terra,1)
    }
    const pedraClara2=tons.moderno?0x90877b:0xe2cbae;
    // A seção dos pilares continua com os 198 mm do colisor. Rodapé,
    // coleira e capitel substituem o trecho correspondente do fuste.
    for(const o of l.porticos){
       const {x,z}=o,pedestal=[.31,.362,.319,.575,.323,.489,.419,.29,.39][c.estilo];
       const cor=tons.moderno?0xb49976:tons.e===1?tons.borda:tons.faixa;
       const material=tons.moderno||[2,5,7].includes(c.estilo)?11:0;
       const altura=h-.178,pe=.033,topo=.079;
       b.caixa(x,y+pedestal/2,z,.239,pedestal,.239,pedraClara2,tons.e===1?8:14,null,15);
       b.caixa(x,y+pedestal+pe/2,z,.253,pe,.253,tons.moderno?borda:cal,12,null,63);
       const livre=altura-pedestal-pe-topo;
       b.caixa(x,y+pedestal+pe+livre/2,z,.198,livre,.198,cor,material,null,15);
       b.caixa(x,y+altura-topo/2,z,.233,topo,.233,tons.e===1?cal:tons.borda,11,null,47);
       if(c.estilo===0||c.estilo===2||c.estilo===4||c.estilo===7){
          // Mão francesa de madeira. O recuo vertical protege a cabeça de
          // quem passa ao lado da coluna mesmo na menor altura da família.
          const folga=min(.358,altura-2.108),s=Math.sign(x);
          if(folga>.135){
             const dx=.379,zf=z+.027;
             d.trecho([x-s*.099,y+altura-folga,zf],[x-s*(.099+dx),y+altura-.044,zf],.054,.088,tons.madeira,11)
          }
       }
    }
    const R=r+.082;
    alpendre(l,b,d,luz);
    const xplaca=l.porticos[1].x,zplaca=l.porticos[1].z+.119;
    // Placa cerâmica nominal de 38 x 19 cm na travessa do pilar.
    d.caixa(xplaca,y+1.569,zplaca-.01,.38,.19,.02,0xf5e3ca,5);
    t.tela(xplaca,y+1.569,zplaca+.001,.363,.18,0,c.n,10,9);
    if(c.andar>1){
       // O revestimento se encontra com a soleira superior na mesma cota.
       const Y=c.pisos[1].y;
       b.caixa(0,Y-.105,Z+v*.5,2*R,.18,v,cal,1,null,13);
       b.caixa(0,Y-.0075,Z+v*.5,2*R,.015,v,azulejo,9,null,29);
       // O peitoril avança 132 mm e as aletas 146 mm. A borda do
       // montante mais próximo começa 170 mm à frente da fachada.
       const V=Z+v-.079,altura=1.064,larg=R-.096,A=Z+.226;
       const trilho=V-A-.112,centro=(A+V)*.5;
       for(const s of dupla){
          const x=s*larg;
          for(const z of [A,V])b.caixa(x,Y+altura*.5,z,.11,altura,.112,borda,13,null,15);
          b.caixa(x,Y+altura+.033,centro,.111,.066,V-A+.112,marcenariaCor(c),11);
          b.caixa(x,Y+.088,centro,.047,.044,trilho,borda,13);
          const na=ceil(trilho/.128);
          for(let j=0;j<na;j++){
             const z=A+.056+trilho*(j+.5)/na;
             d.caixa(x,Y+.587,z,.026,.954,.026,borda,13,null,15)
          }
       }
       const n=ceil(2*(larg-.055)/.128);
       b.caixa(0,Y+altura+.033,V,2*larg-.111,.066,.097,marcenariaCor(c),11);
       b.caixa(0,Y+.088,V,2*larg-.11,.044,.047,borda,13);
       for(let i=0;i<n;i++){
          const x=(larg-.055)*2*((i+.5)/n-.5);
          d.caixa(x,Y+.587,V,.026,.954,.031,borda,13,null,15)
       }
    }
    for(const j of l.jardins)canteiro(l,j,b);
    for(const auto of l.autos){
       const z=auto.inicio,u=auto.fim;
       b.caixa(auto.x,.165,(z+u)/2,auto.w,.03,u-z,cal,1,null,31);
       for(const s of dupla)b.caixa(auto.x+s*(auto.w*.5-.084),.181,(z+u)/2,.1,.002,u-z,cor,9,null,16)
    }
    for(const m of l.muros)alvenaria(l,m,b,d,tons);
    const finos=talha56.lote();
    soleiras57.frente(l,finos,luz,b);
    l.frente57=finos.fechar('Ofícios da fachada • '+c.id,g,pedra);
    b.fechar('Cobertura e jardim • '+c.id,g,pedra);
    d.fechar('Ferragens e brises • '+c.id,g,pedra);
    t.fechar('Endereço • '+c.id,g,jardim56.numeros(),false);
    luz.fechar('Varanda • '+c.id,g,iluminada,false);
    for(const f of l.floreiras){
       const o=mesh(jardim56.floreira(),flor,f.x,y,f.z,g,false);o.name='Floreira • '+c.id
    }
    if(l.redes.length){
       const rede=marcenaria56.mobiliar(c,{...p,mobilia:l.redes.map(r=>({...r,y:0,yaw:0,id:'rede'}))});
       rede.material=pedra;rede.name='Rede • '+c.id;g.add(rede)
    }
 }
 function marcenariaCor(c){return marcenaria56.tintas[c.cor][1]}
 function instalar(l){
    const {c}=l,v=abs(sin(c.ang)),u=abs(cos(c.ang)),o=malha56.global(c,0,l.recuo*.5),d=c.d+l.recuo;
    flora56.reservar(o.x,o.z,c.w*u+d*v,c.w*v+d*u);
    for(const t of l.plantas){
       const p=malha56.global(c,t.x,t.z);flora56.plantar(p.x,p.z,t.tipo,t.porte,.166,c.ang+c.n*1.7)
    }
    for(const a of l.autos){
       const p=malha56.global(c,a.x,a.z);
       const auto=frota56.estacionar(p.x,p.z,c.ang+a.yaw,a.tipo,undefined,a.y);
       scene.add(auto)
    }
 }
 function brilho(){
   janelaFundo.emissive.setHex(noite?0x924622:0);
   iluminada.color.setHex(noite?0xffd485:0xfdf4dd)
 }
 return {instalar,simples,detalhar,brilho,flor,alturaRampa}
})();
