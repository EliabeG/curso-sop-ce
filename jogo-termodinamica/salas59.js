'use strict';
// Costa Clara. As referências a ofícios e paisagens são ficção do cenário.
// A posição de cada detalhe deriva do mobiliário já registrado no pavimento.
const salas59=(()=>{
 const {abs,min,max,ceil,floor,sin,cos,PI}=Math;
 const colecao=[
   ['Projeto',0x47707b,0x245369,0xb98153,0x91bdc7,0xe99e39,0x293d49,0xf5edda],
   ['Barro',0xb7654c,0xb96146,0x986046,0x526f66,0xd99b39,0x493b36,0xf1dfbc],
   ['Cordel',0x62735d,0xdcc59b,0xa96f40,0x466753,0xbc5738,0x273337,0xffefce],
   ['Discos',0x733f42,0x7b3f42,0x874d31,0xdbb674,0x4d837d,0x373338,0xefe3d3],
   ['Maré',0x528d97,0x86b3bc,0xb7824f,0x245a71,0xe58c40,0x31505c,0xfff3db],
   ['Bordado',0xb97972,0xcd8d81,0xad7157,0x688e85,0xaa4a49,0x74504c,0xffebd9],
   ['Leitura',0x435e55,0x536c57,0x8e5839,0xbb703c,0xe4ae62,0x34413e,0xf3dfbf],
   ['Trançado',0x345473,0xcdaa77,0xb3733f,0x263f60,0xca5b3b,0x3a414d,0xf8ecd2]
 ];
 const cache=new WeakMap();
 function perfil(c,p){
    if(cache.has(p))return cache.get(p);
    const n=c.n*35+c.detalhe*11+floor(c.detalhe/17)+p.i*53+(c.apto?29+c.n*3:0),e=n%8;
    const [nome,parede,base,madeira,secundaria,destaque,metal,cru]=colecao[e];
    const t={e,n,nome,parede,base,madeira,secundaria,destaque,metal,cru};
    cache.set(p,t);return t
 }
 const duas=[-1,1],tau=2*PI;
 const tecidos=new Set(['enseada','chaise','cama','camaSol','criado','roupeiro','comoda','rack','estante','estereo','escrivaninha','centro','abajur']);
 // A malha do Blender mantém vértices, posição, apoios e textura. Só a
 // tinta de cada tecido ou madeira é preparada para o endereço.
 function tingir(c,p,o,lista,tons){
    const id=o.origem||o.id;
    if(!tecidos.has(id))return tons;
    const t=perfil(c,p),cama=id==='cama'||id==='camaSol',par=id==='camaSol';
    const troca=t.n>>3&1;
    const pano=cama?(par?t.secundaria:t.base):id==='chaise'?t.secundaria:t.base;
    const friso=cama?t.secundaria:t.cru;
    const cor=new T.Color();
    return lista.map(([a],i)=>{
       let b;
       switch(a){
          case 0xd89b63: b=t.madeira;break;
          case 0xe7d2b2: b=pano;break;
          case 0xa99a84: b=friso;break;
          case 0x19636a: b=cama?t.cru:t.secundaria;break;
          case 0xd26948: b=troca?t.destaque:t.secundaria;break;
          case 0xfff3d9: b=t.cru;break;
          case 0x79b9ae: b=cama?pano:t.secundaria;break;
          case 0xeba539: b=t.destaque;break;
          case 0xf2deac: b=par?t.cru:undefined;break;
          case 0x187d80: b=par?t.base:undefined;break;
          case 0x168082: b=t.destaque;break
       }
       if(b===undefined)return tons[i];
       cor.setHex(b);
       return [cor.r*255+.5,cor.g*255+.5,cor.b*255+.5,tons[i][3]]
    })
 }
 // As peças são geradas no mesmo lote das molduras. Eixo V aponta
 // para a frente do móvel. Para caixas só se usam rotações ortogonais.
 function oficina(p,b,x,z,a=0){
    const s=Math.round(sin(a)),c=Math.round(cos(a));
    const pt=(u,y,v,f=1)=>[x+c*u+s*v,p.y+y,z+c*v-s*u,f];
    const caixa=(u,y,v,w,h,d,tom,k=11,mask=63)=>{
       const q=pt(u,y,v);
       b.caixa(q[0],q[1],q[2],s?d:w,h,s?w:d,tom,k,p,mask)
    };
    const face=(A,B,C,D,tom,k=10)=>b.face(A,B,C,D,tom,k,p);
    return {pt,caixa,face}
 }
 // Lâmina e marcenaria ocupam a espessura verdadeira do divisor,
 // inclusive atrás do quadro que se vê ao entrar. Sem sobrepor faces.
 function suporte(c,p,m,b){
    if(divisoria(c,p,m,b))return true;
    if(m.z<p.div||!((m.w>2&&m.w<2.2&&m.d<.1)||(m.d>2&&m.d<2.2&&m.w<.1)))return false;
    const tv=p.mobilia.find(o=>o.id==='rack');
    if(!tv||Math.hypot(m.x-tv.x,m.z-tv.z)>.30)return false;
    const {caixa}=oficina(p,b,m.x,m.z,tv.yaw),w=max(m.w,m.d),d=min(m.w,m.d);
    const {e,secundaria:acento,madeira,metal,base,cru}=perfil(c,p),v=d/2;
    const esp=.017,faixa=min(.32,w*.157),painel=[0,11,11,3,19,0,11,11][e];
    const ripas=e===1||e===5||e===7;
    const fundo=e===3||e===6?metal:e===1||e===5?base:madeira;
    // Canal de 17 mm na parte que olha para a sala.
    caixa(0,m.h/2,-esp/2,w,m.h,d-esp,fundo,e===3||e===6?0:11);
    const frente=v-esp*.5,cor=[acento,madeira,cru,madeira,0xfaedd9,cru,madeira,acento][e];
    const rod=.108,coroa=.054,meio=(m.h+rod-coroa)/2,h=m.h-rod-coroa;
    caixa(0,m.h-coroa/2,frente,w,coroa,esp,madeira);
    caixa(0,rod/2,frente,w,rod,esp,metal,13);
    if(ripas){
       caixa(0,meio,frente,w-faixa*2,h,esp,cor,painel);
       const n=e===5?5:7;
       for(const s of duas)for(let i=0;i<n;i++){
          const u=w/2-faixa+(i+.5)*faixa/n;
          caixa(s*u,meio,frente,faixa*.64/n,h,esp,i%3?madeira:acento)
       }
    }else if(e===0||e===4||e===6){
       const lado=e===4?1:-1,larg=e===4?.37:.241;
       caixa(-lado*larg/2,meio,frente,w-larg,h,esp,cor,painel);
       const k=lado*(w-larg)/2;
       if(e===6){
          const j=h/8;
          for(let i=0;i<8;i++)caixa(k,rod+j*(i+.5),frente,larg-.012,j-.009,esp,i%2?acento:base,3);
       }else{
          caixa(k,meio,frente,larg-.026,h,esp,acento,0);
          caixa(k+lado*(larg-.013)/2,meio,frente,.013,h,esp,0xdfbb7a,13)
       }
    }else{
       const n=e===2?6:4;
       for(let i=0;i<n;i++)caixa(((i+.5)/n-.5)*w,meio,frente,w/n-.006,h,esp,i===n-2?acento:cor,painel)
    }
    return true
 }
 // Cerâmica de revolução em argila, com pescoço, boca ocada e filete.
 function louca(o,x,y,z,r,h,cor,alto=false){
    const {pt,face}=o,n=10;
    const perfil=alto?[[.67,0],[1,.18],[.92,.58],[.45,.70],[.36,.92],[.44,1]]:
       [[.58,0],[1,.42],[.98,.66],[.71,.86],[.72,.92],[.79,1]];
    const anel=([a,b],i,luz)=>pt(x+r*a*sin(tau*i/n),y+h*b,z+r*a*cos(tau*i/n),luz);
    for(let j=1;j<perfil.length;j++)for(let i=0;i<n;i++){
       const a=perfil[j-1],b=perfil[j],k=j===1?.56:.96;
       face(anel(a,i,k),anel(a,i+1,k),anel(b,i+1,1),anel(b,i,1),j===4?0xf0d8a2:cor,5)
    }
    const a=perfil[5],b=[a[0]-.127,1];
    for(let i=0;i<n;i++){
       face(anel(a,i,1),anel(a,i+1,1),anel(b,i+1,.81),anel(b,i,.81),cor,5);
       face(anel(b,i,.46),anel(b,i+1,.46),pt(x,y+h*.96,z,.32),null,0x462d1d,0)
    }
 }
 function livros(o,t,x,y,z,n,altura=.224){
    const {caixa}=o;
    const cores=[t.destaque,t.cru,t.metal,t.parede,0xc59467,t.secundaria];
    let u=x;
    for(let i=0;i<n;i++){
       const w=.026+.006*((t.n+3*i)%4);
       const h=altura*(.77+.044*((t.n+5*i)%7)),d=.115+.004*(i%4);
       const a=u+w/2,v=z+d/2;
       caixa(a,y+h/2,v,w,h,d,cores[(i+t.n)%6],10);
       caixa(a,y+h*.73,z+d+.001,w*.78,.011,.002,i%4===1?t.metal:0xeedcaa,0);
       if(i%2===0)caixa(a,y+.022,z+d+.001,w,.004,.002,0xb89661,13);
       u+=w+.002
    }
 }
 function jangada(o,t,x,y,z,k){
    const {pt,face,caixa}=o;
    for(let i=-2;i<=2;i++)caixa(x,y+.019*k,z+i*.031*k,(.481-.014*abs(i))*k,.038*k,.03*k,0xb17b42);
    caixa(x-.055*k,y+.228*k,z,.009*k,.38*k,.011*k,t.madeira);
    const a=pt(x-.0505*k,y+.393*k,z),b=pt(x-.0505*k,y+.078*k,z),c=pt(x+.193*k,y+.062*k,z);
    face(a,b,c,null,t.cru);face(b,a,c,null,t.cru);
    const e=pt(x-.0595*k,y+.344*k,z),f=pt(x-.224*k,y+.09*k,z),g=pt(x-.0595*k,y+.085*k,z);
    face(e,f,g,null,t.destaque);face(f,e,g,null,t.destaque)
 }
 function discos(o,t,x,y,z){
    const {caixa,pt,face}=o;
    caixa(x,y+.135,z,.278,.27,.037,t.secundaria,10);
    const f=(r,i)=>pt(x+r*sin(i*tau/18),y+.136+r*cos(i*tau/18),z+.019);
    for(let i=0;i<18;i++){
       face(f(.119,i),f(.026,i),f(.026,i+1),f(.119,i+1),0x282729,13);
       face(f(.026,i),pt(x,y+.136,z+.019),f(.026,i+1),null,t.destaque,5)
    }
 }

 function acervo(c,p,b,t){
    const tv=p.mobilia.find(a=>a.id==='rack');
    if(!tv)return;
    const m=p.fixos.find(m=>Math.hypot(m.x-tv.x,m.z-tv.z)<.3&&max(m.w,m.d)>2);
    if(!m)return;
    const s=sin(tv.yaw),u=cos(tv.yaw),d=min(m.d,m.w)/2;
    const o=oficina(p,b,m.x+s*d,m.z+u*d,tv.yaw),{caixa}=o;
    const alto=m.h>2,modelo=t.e,y=alto?1.724+.032*(t.n%5):1.543;
    const w=1.652,prof=.207;
    caixa(0,y-.019,prof/2,w,.038,prof,t.madeira);
    // Apoios da prateleira presos à frente do divisor, acima da TV.
    for(const a of duas){
       caixa(a*.571,y-.074,.012,.027,.072,.024,t.metal,13);
       caixa(a*.571,y-.044,.112,.027,.012,.176,t.metal,13)
    }
    const lado=(t.n>>4)%2?1:-1;
    if(modelo===0||modelo===4){
       jangada(o,t,lado*.476,y,.102,modelo===0?.894:1.04);
       livros(o,t,-lado*.502-.141,y,.038,8);
       louca(o,0,y,.106,.072,.189,t.destaque)
    }else if(modelo===1||modelo===7){
       louca(o,-.536,y,.102,.089,.279,0xc06c43,true);
       louca(o,-.292,y,.097,.072,.178,t.secundaria);
       louca(o,.424,y,.102,.094,.226,t.cru);
       louca(o,.646,y,.106,.072,.32,t.destaque,true);
       caixa(.077,y+.032,.104,.216,.064,.145,t.madeira)
    }else if(modelo===2){
       // Mostruário de folhetos com impressão em duas cores.
       for(let i=0;i<6;i++){
          const x=(i-2.5)*.227,q=[t.cru,t.destaque,0xefbc78,0xeecdb0,0xa9c2ac,0x96bcc7][i];
          caixa(x,y+.139,.091,.191,.278,.024,q,10);
          for(let j=0;j<3;j++)caixa(x,y+.241-.014*j,.104,.136-.022*j,.006,.002,t.metal,0);
          const {pt,face}=o;
          const pt2=(u,v)=>pt(x+u,y+v,.105);
          face(pt2(-.081,.04),pt2(.049,.04),pt2(-.023,.106+.013*(i%3)),null,t.metal,0);
          face(pt2(.049,.04),pt2(.08,.04),pt2(.051,.13-.013*(i%3)),null,t.metal,0);
          for(let j=0;j<8;j++){
             const a=j*tau/8,d=a+tau/8,u=.032-.014*i;
             face(pt2(u,.166),pt2(u+.023*cos(a),.166+.023*sin(a)),pt2(u+.023*cos(d),.166+.023*sin(d)),null,t.metal,0)
          }
       }
       caixa(0,y+.019,.129,1.454,.038,.018,t.madeira)
    }else if(modelo===3){
       discos(o,t,-.553,y,.082);
       discos(o,{...t,secundaria:t.cru},-.225,y,.121);
       livros(o,t,.107,y,.03,14,.285)
    }else{
       livros(o,t,-.724,y,.033,9);livros(o,t,.371,y,.03,8,.263);
       louca(o,-.148,y,.107,.085,.249,t.destaque,true);
       louca(o,.109,y,.107,.065,.18,t.secundaria)
    }
    if(alto&&(modelo===0||modelo===3||modelo===6)){
       const y2=y+.349+(modelo===0?.067:0);
       const h=y2-y;
       for(const a of duas)caixa(a*.808,y+h*.5,.089,.036,h,.178,t.madeira);
       caixa(0,y2+.014,.09,w,.028,.18,t.madeira)
    }
 }
 function livrosAltos(p,b,t){
    for(const a of p.mobilia)if(a.id==='estante'){
       const o=oficina(p,b,a.x,a.z,a.yaw);
       const y=1.95;
       if(t.e===3||p.planta58==='Sala de música'){
          discos(o,t,.331,y,0);livros(o,t,-.51,y,-.067,11)
       }else if(t.e%2){
          const {caixa}=o;
          for(let i=0;i<3;i++){
             const x=(i-1)*.366;
             caixa(x,y+.08125,0,.323,.1625,.267,i===1?t.secundaria:t.madeira,10);
             caixa(x,y+.183,0,.339,.041,.278,t.cru,10);
             caixa(x,y+.098,.137,.087,.044,.007,t.metal,13);
             caixa(x,y+.098,.141,.074,.031,.001,t.cru,0)
          }
       }else{
          jangada(o,t,-.249,y,0,.945);louca(o,.312,y,0,.129,.362,t.destaque,true)
       }
    }
 }
 // Painel de cabeceira com 19 mm, debaixo do peitoril. O leito duplo
 // começa a 26 mm da parede e o de solteiro a 37 mm na malha compactada.
 function alcovas(c,p,b,t){
    const F=p.d/2-.16;
    for(const a of p.areas58){
       if(a.uso!=='casal'&&a.uso!=='solteiro')continue;
       const lista=p.mobilia.filter(m=>m.x>=a.x0&&m.x<=a.x1&&m.z<p.div);
       const cama=lista.find(m=>m.id==='cama'||m.id==='camaSol');
       if(!cama)continue;
       const dupla=cama.id==='cama',rot=a.transversal61;
       const o=rot?oficina(p,b,rot.face,cama.z,cama.yaw):oficina(p,b,0,-F),{caixa}=o;
       const v=p.vaos.find(v=>v.eixo&&v.s<0&&!v.interno&&v.x>a.x0&&v.x<a.x1);
       const topo=rot?1.211:min(v?v.lo-.057:1.281,dupla?1.211:1.043),baixo=.136;
       const x0=rot?-1.502:max(a.x0+.033,cama.x-(dupla?1.502:1.151)),x1=rot?1.502:min(a.x1-.033,cama.x+(dupla?1.502:1.151));
       const ext=x1-x0,meio=(x0+x1)/2,h=topo-baixo,md=[0,1,2,0,1,3,0,2][t.e];
       caixa(meio,baixo+h/2,.004,ext,h,.008,t.metal,11);
       if(md===3){
          // Almofadado canelado com costura rebatida na vertical.
          const n=ceil(ext/.153),largura=ext/n;
          for(let i=0;i<n;i++){
             const x=x0+(i+.5)*largura;
             caixa(x,baixo+h/2,.0135,largura-.004,h,.011,t.secundaria,10);
             caixa(x+largura/2,baixo+h/2,.011,.004,h,.006,t.cru,10)
          }
       }else{
          const n=md===0?ceil(ext/.065):md===1?ceil(ext/.272):ceil(ext/.516);
          for(let i=0;i<n;i++){
             const largura=ext/n;
             caixa(x0+(i+.5)*largura,baixo+h/2,.0135,largura-(md===0?.019:.004),h,.011,
                md===0?t.madeira:md===1?t.secundaria:i%2?t.cru:t.madeira,md===1?10:11)
          }
       }
       caixa(meio,topo+.008,.01,ext,.016,.02,t.madeira);
       for(const m of lista){
          if(m.id!=='criado'||(rot?abs(m.x-rot.face)>.35:m.z>-F+.35))continue;
          if(lista.some(k=>k.id==='abajur'&&abs(k.x-m.x)<.01&&abs(k.z-m.z)<.01))continue;
          const q=oficina(p,b,m.x,m.z),{caixa,pt}=q;
          const face=(A,B,C,D,tom,k)=>b.face(A,B,C,D,tom,k,p,null,1,k===5||k===10);
          const y=1.295+.074*((t.n+Number(m.x>0))%3),h=.241,alto=p.h-y-h-.053;
          caixa(0,p.h-.023,0,.096,.046,.096,t.metal,13);
          caixa(0,p.h-.046-(alto+.007)/2,0,.009,alto+.007,.009,t.metal,13);
          const n=14;
          // Difusor de vidro leitoso sob bocal de latão nos quartos
          // de bordado e de leitura. As demais peças são cúpulas em tecido.
          if(t.e===5||t.e===6){
             const raio=.115;
             const ponto=(i,j)=>{
                const a=i*tau/n,b=(j/6-.5)*PI;
                return pt(raio*cos(b)*sin(a),y+.115+raio*sin(b),raio*cos(b)*cos(a),.91+.09*sin(b))
             };
             for(let i=0;i<n;i++){
                for(let j=1;j<5;j++)face(ponto(i,j),ponto(i+1,j),ponto(i+1,j+1),ponto(i,j+1),t.cru,5);
                face(ponto(i,1),ponto(i,0),ponto(i+1,1),null,t.cru,5);
                const bocal=k=>pt(.025*sin(k*tau/n),y+h,.025*cos(k*tau/n));
                face(ponto(i,5),ponto(i+1,5),bocal(i+1),bocal(i),0xae7549,13);
                face(bocal(i),bocal(i+1),pt(0,y+h,0),null,0xb8894d,13)
             }
             continue
          }
          for(let i=0;i<n;i++){
             const a=i*tau/n,d=(i+1)*tau/n;
             const vert=(u,l,r)=>pt(r*sin(u),y+l,r*cos(u),.84+.16*(i%2));
             const r=t.e%2?.131:.109;
             const A=vert(a,0,r),B=vert(d,0,r),C=vert(d,h,.042),D=vert(a,h,.042);
             face(A,B,C,D,i%2?t.cru:0xf5c785,10);
             face(B,A,D,C,0xfff0d7,10);
             face(D,C,pt(0,y+h,0),null,t.metal,13);
             face(A,pt(0,y,0),B,null,0xffdb9e,5)
          }
       }
    }
 }

 // A caixa da escada permanece inteira. A face da sala recebe lambril
 // abaixo da linha dos quadros e gravuras estreitas junto aos patamares.
 function divisoria(c,p,m,b){
    const e=p.escada;
    if(!e||p.i||abs(m.d-(e.z1-e.z0))>.001||abs(m.w-.076)>.001)return false;
    const t=perfil(c,p),s=-Math.sign(m.x),o=oficina(p,b,m.x,m.z,s*PI/2);
    const rod=.104,alto=.802+.065*(t.e%3);
    o.caixa(0,rod/2,0,m.d,rod,m.w,t.metal,13);
    o.caixa(0,alto/2+rod,0,m.d,alto,m.w,t.madeira,11);
    o.caixa(0,alto+.019+rod,0,m.d,.038,m.w,t.secundaria,11);
    const friso=.046,h=p.h-rod-alto-.038-friso;
    o.caixa(0,p.h-h/2-friso,0,m.d,h,m.w,t.e%2?t.cru:t.parede,0);
    o.caixa(0,p.h-friso/2,0,m.d,friso,m.w,t.metal,11);
    return true
 }
 function galeria(p,b,tela,t){
    const e=p.escada;
    if(!e||p.i)return;
    const m=p.fixos.find(m=>abs(m.d-e.z1+e.z0)<.001&&abs(m.w-.076)<.001);
    if(!m)return;
    const s=-Math.sign(m.x),a=s*PI/2,ox=m.x+s*m.w/2;
    const o=oficina(p,b,ox,m.z,a);
    const q=p.fixos.find(r=>abs(r.d-2.068)<.001&&abs(r.w-.088)<.001);
    const moldura=(u,y,w,k)=>{
       const h=w*2/3;
       o.caixa(u,y,.006,w+.058,h+.058,.012,t.metal,11);
       tela.tela(ox+s*.0128,p.y+y,m.z-s*u,w,h,a,k%16,4,4)
    };
    if(q){
       for(const d of duas)moldura(1.615*d,1.624,.546,t.n+(d+1)*2)
    }else{
       const grande=.855+.095*(t.e%3);
       moldura(0,1.641,grande,t.n);
       for(const d of duas){
          const duplo=(t.n+Number(d>0))%3===1;
          if(duplo)for(const j of duas)moldura(1.163*d,1.645+j*.238,.499,t.n+5+d+j*3);
          else moldura(1.163*d,1.641,.732,t.n+8+d)
       }
    }
 }
 // A sanca existente não se estende por cima da escada. O friso fecha
 // o perímetro nesse trecho, respeitando o recorte do vazio da laje.
 function cantos(c,p,b){
    const x=p.w/2-.16,z=p.d/2-.16,h=p.h,sem=p.escada&&!p.i;
    const teto=h-(sem?.04:.102),cor=0xc2b5a3,k=.028;
    function moldura(s,vertical){
       const e=p.escada,lim=vertical?z:x-k;
       const vol=p.paredes.filter(m=>m.interno).concat(p.fixos)
         .filter(m=>m.y+m.h/2>teto);
       vol.push({x:e.x,z:(e.z0+e.z1)/2,w:e.w,d:e.z1-e.z0});
       const trechos=vol.filter(m=>(vertical?x-m.w/2-s*m.x:z-m.d/2-s*m.z)<k)
          .map(m=>vertical?[m.z-m.d/2,m.z+m.d/2]:[m.x-m.w/2,m.x+m.w/2])
          .sort((m,n)=>m[0]-n[0]);
       let ini=-lim;
       for(const [a,d] of [...trechos,[lim,lim]]){
          if(a>ini+.0001){
             if(vertical)b.caixa(s*(x-k/2),p.y+h-.02,(a+ini)/2,k,.04,a-ini,cor,0,p,(s>0?8:4)|32);
             else b.caixa((a+ini)/2,p.y+h-.02,s*(z-k/2),a-ini,.04,k,cor,0,p,(s>0?2:1)|32)
          }
          ini=max(ini,d)
       }
    }
    for(const s of duas){
       if(sem){
          moldura(s,true);moldura(s,false)
       }
       for(const a of duas){
          // Meia-cana com um único plano diagonal, alinhada às faces
          // internas em vez de duas superfícies estreitas perpendiculares.
          const vert=(j,y)=>[s*(x-(s*a*j>0?k:0)),p.y+y,a*(z-(s*a*j>0?0:k))];
          b.face(vert(-1,.094),vert(1,.094),vert(1,teto),vert(-1,teto),cor,0,p)
       }
    }
 }
 function janela(c,p,b,t){
    const sofa=p.mobilia.find(a=>a.id==='enseada');
    for(const v of p.vaos){
       if(v.tipo!=='janela'||v.interno)continue;
       const quarto=v.eixo&&v.s<0?p.areas58.find(a=>a.uso!=='banho'&&v.x>a.x0&&v.x<a.x1):null;
       const sala=sofa&&(v.eixo?v.s===1&&abs(sofa.x-v.x)<.88&&p.d/2-.16-sofa.z<1.49:
               abs(sofa.z-v.z)<.73&&abs(sofa.x-v.x)<.87);
       if(!quarto&&!sala)continue;
       if(quarto&&!['casal','solteiro'].includes(quarto.uso))continue;
       const dist=quarto?min(v.x-quarto.x0,quarto.x1-v.x):v.eixo?
          min(p.w/2-.16-abs(v.x),abs(v.x)-p.frente/2):min(v.z-p.div,p.d/2-.16-v.z);
       const largura=min(v.span+.441,2*dist-.16);
       if(largura<v.span+.06)continue;
       const ang=v.eixo?(v.s>0?PI:0):-v.s*PI/2;
       const u=v.eixo?v.x:v.x-v.s*.08,w=v.eixo?v.z-v.s*.08:v.z;
       const o=oficina(p,b,u,w,ang),{caixa,pt,face}=o;
       const alto=min(p.h-.172,v.hi+.156),baixo=max(v.lo-.022,quarto?1.062:.964);
       const valance=[.095,.072,.11,.049,.072,.086,.092,.11][t.e];
       // A sanefa protege a cabeça das pregas e encosta no reboco.
       caixa(0,alto+.012,.065,largura,.024,.13,t.madeira);
       caixa(0,alto-valance/2,.12,largura,valance,.02,t.e%2?t.madeira:t.secundaria);
       for(const s of duas)caixa(s*(largura/2-.013),alto-valance/2,.055,.026,valance,.11,t.madeira);
       const teto=alto-.004,barra=baixo+.041;
       const pano=quarto&&t.e%3===1?t.secundaria:t.cru;
       for(const s of duas){
          const n=20,larg=min(.31,largura*.19);
          function vtx(i,j){
             const f=i/n,v=f*5*tau,livre=1-j*.5;
             const x=s*(largura/2-.039-larg*f*(1+.117*livre));
             const y=barra+j*(teto-barra)*.5;
             return pt(x,y,.061+(.024+.005*livre)*sin(v+.28*livre),.826+.151*sin(v+.66))
          }
          for(let i=0;i<n;i++){
             const a=s<0?i:i+1,d=s<0?i+1:i;
             for(let j=0;j<2;j++)face(vtx(a,j),vtx(d,j),vtx(d,j+1),vtx(a,j+1),pano);
             const A=vtx(a,0),B=vtx(d,0),C=[...A],D=[...B];
             C[1]-=.041;D[1]-=.041;face(C,D,B,A,t.e===5||t.e===2?t.destaque:t.secundaria)
          }
       }
    }
 }
 // O contorno superior do tecido segue o casco convexo do encosto.
 // Uma única seção por modelo evita procurar vértices a cada visita.
 const mantas=new WeakMap();
 function contorno(base){
    if(mantas.has(base))return mantas.get(base);
    const p=base.pos,pontos=[];
    for(let i=0;i<p.length;i+=3)if(abs(p[i])<.738&&p[i+1]>.198)
       pontos.push([p[i+2],p[i+1]]);
    pontos.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
    const h=[];
    for(const c of pontos){
       const ant=h[h.length-1];
       if(ant&&abs(c[0]-ant[0])<.0001)continue;
       while(h.length>=2){
          const a=h[h.length-2],b=h[h.length-1];
          if((b[0]-a[0])*(c[1]-a[1])<(b[1]-a[1])*(c[0]-a[0]))break;
          h.pop()
       }
       h.push(c)
    }
    const topo=[[h[0][0]-.003,.421],[h[0][0]-.003,.456]];
    for(let i=0;i<h.length;i++){
       const [z,y]=h[i];
       if(z>-.12){
          const [a,b]=h[i-1];
          topo.push([-.12,b+(y-b)*(-.12-a)/(z-a)+.004]);break
       }
       if(y>.465)topo.push([z-.003,y+.004])
    }
    mantas.set(base,topo);return topo
 }
 function manta(c,p,b,t){
    if(!marcenaria56.base?.size)return;
    const a=renda57.mobiliario(c,p).find(o=>(o.origem||o.id)==='enseada');
    if(!a)return;
    const base=marcenaria56.base.get(a.id);
    if(!base)return;
    const o=oficina(p,b,a.x,a.z,a.yaw);
    const curva=contorno(base),n=12,largura=.438+(t.n%5)*.036,centro=(t.e%2?1:-1)*.168;
    const pos=(i,j)=>{
       const [z,y]=curva[j],x=centro+largura*(i/n-.5),f=sin(i*1.71);
       return o.pt(x,y+f*.0012,z-.0014*f,.931+.067*f)
    };
    for(let i=0;i<n;i++){
       for(let j=1;j<curva.length;j++){
          const tom=j===1?t.cru:i===1||i===10?t.destaque:t.e%2?t.cru:t.secundaria;
          o.face(pos(i+1,j-1),pos(i,j-1),pos(i,j),pos(i+1,j),tom,10)
       }
    }
 }
 function detalhes(c,p,b,tela){
    const t=perfil(c,p);
    acervo(c,p,b,t);
    livrosAltos(p,b,t);
    alcovas(c,p,b,t);
    galeria(p,b,tela,t);
    janela(c,p,b,t);
    manta(c,p,b,t)
 }
 return {perfil,tingir,suporte,detalhes,cantos}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=salas59;
