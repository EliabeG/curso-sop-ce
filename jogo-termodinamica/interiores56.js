'use strict';
// Interiores à escala do avatar. Todas as juntas partem das dimensões de moradias56.
const interiores56=(()=>{
 const {PI,abs,sin,cos,min,max}=Math;
 const claro=0xfff9ee,madeira=0xc18f67,marcenaria=0xbc8956,marco=0x443735,cimento=0xf3e6d5;
 const lampada=new T.MeshBasicMaterial({color:0xffe7c5});
 const vidro=new T.MeshPhongMaterial({color:0x94c6d6,specular:0xddeeff,shininess:146,opacity:.185,transparent:true,depthWrite:false,side:T.DoubleSide});
 const duplo=[-1,1],parede=[0xfcf2dd,0xe8ede6,0xfff5e8,0xe9e5de,0xf0e8da,0xe0ece8];
 function corpo(l,g){
    const {c}=l,X=c.w/2,Z=c.d/2;
    const b=talha56.lote(),jan=talha56.lote(),ac=talha56.lote(),az=talha56.lote();
    let pp=null;
    for(const p of c.pisos){
       const Y=p.y,T=p.h,F=Z-.16,W=X-.16,es=p.escada;
       if(p.porta58){
          const v=p.porta58,h=v.h,w=v.w,q=talha56.lote(),s=Math.sign(v.curso);
          const tinta=[0xd7b191,0x8c6545,0xb4a483,0x835744,0x395351,0xceb595][p.tipo58];
          b.caixa(v.x+v.curso*.5,Y+h+.043,v.z,v.w+abs(v.curso)+.042,.056,.066,0x494340,13,p);
          q.caixa(v.x,Y+h*.5+.008,v.z,w,h-.016,.034,tinta,11,p);
          for(const f of [-1,1]){
             for(const t of [-1,1])q.caixa(v.x+.407*w*t,Y+h+.007,v.z+f*.009,.046,.016,.009,0x23242c,13,p);
             for(let i=1;i<=5;i++)q.caixa(v.x,Y+i*h/6,v.z+f*.018,w-.07,.007,.002,0x604538,3,p);
             q.caixa(v.x-s*(w/2-.081),Y+1.07,v.z+f*.019,.039,.168,.004,0xe2bd78,13,p);
             q.caixa(v.x-s*(w/2-.081),Y+1.07,v.z+f*.0215,.027,.153,.001,0x403736,13,p)
          }
          const m=q.fechar('Corrediça • '+p.id,g);
          if(m)(l.portas58??=[]).push({m,v,p})
       }
       const acabamento59=typeof revestimentos59!=='undefined'&&typeof salas59!=='undefined'&&revestimentos59.ativo?
          revestimentos59.perfil(c,p):null;
       function piso(x0,x1,z0,z1,k,cor,dy=0){
          if(min(x1-x0,z1-z0)<.0001)return;
          const y=Y+dy;
          const uv=k>=20?revestimentos59.coordenadas(acabamento59,k,x0,x1,z0,z1):null;
          b.face([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],cor,k,p,uv)
       }
       function laje(x0,x1,z0,z1,lados){
          const h=Y-.195;
          if(min(x1-x0,z1-z0)<.0001)return;
          if(pp)b.caixa((x1+x0)*.5,h+.0975,(z0+z1)*.5,x1-x0,.195,z1-z0,claro,0,pp,32);
          b.caixa((x1+x0)*.5,h+.0975,(z0+z1)*.5,x1-x0,.195,z1-z0,c.apto?claro:l.cor,1,null,lados)
       }
       const padrao=c.detalhe%4,taco=acabamento59?.taco??(padrao===1?11:padrao===3?3:17);
       const salao=acabamento59?.salao??(padrao===2?3:padrao===3?17:5);
       // Acabamentos contíguos. O contrapiso do pavimento superior deixa a caixa
       // inteira da escada livre entre dois patamares com a mesma largura.
       const fm=acabamento59?.matiz??(padrao===2?0xeacbb0:0xf6f1e7);
       function fundo(a,inicio,fim){
          const wc=a.uso==='banho';
          piso(inicio,fim,-F,p.div,wc?(p.tipo58%2?16:8):a.aberto?salao:taco,wc?0xd9ece5:a.aberto?fm:taco>=20?0xfef7ee:0xf1dec8)
       }
       if(!p.i){
          for(const a of p.areas58)fundo(a,a.x0-(a.x0>-W+.01?.06:0),a.x1+(a.x1<W-.01?.06:0));
          piso(-W,W,p.div,F,salao,fm);
          if(!c.apto)b.caixa(0,(Y+.15)/2,0,c.w,Y-.15,c.d,0xe3d7c5,14,null,15);
       }else{
          const a=es.x-es.w/2,d=es.x+es.w/2;
          // As arestas da abertura prosseguem até as paredes. Evita a fresta
          // de rasterização na junta em T do teto visto do pavimento inferior.
          const xs=[-X,a,d,X],zs=[-Z,es.z0,es.z1,Z];
          for(let i=0;i<3;i++)for(let j=0;j<3;j++){
             if(i===1&&j===1)continue;
             // Conservar só os quatro lados externos e os quatro do vão.
             const lados=(j===2||i===1&&j===0?1:0)|(j===0||i===1&&j===2?2:0)|
                         (i===2||j===1&&i===0?4:0)|(i===0||j===1&&i===2?8:0);
             laje(xs[i],xs[i+1],zs[j],zs[j+1],lados)
          }
          // O mesmo corte continua até os quartos, respeitando a troca de piso
          // no meio de cada parede. Um dos lados da escada já coincide com W.
          const cortes=[-W,W,...[a,d].filter(x=>abs(x)<W-.0001),
             ...p.areas58.filter(q=>q.x1<W-.01).map(q=>q.x1+.06)].sort((m,n)=>m-n);
          for(let i=1;i<cortes.length;i++){
             const u=cortes[i-1],v=cortes[i],x=(u+v)*.5;
             fundo(p.areas58.find(q=>x>=q.x0-.06&&x<=q.x1+.06),u,v);
             piso(u,v,p.div,es.z0,salao,fm);piso(u,v,es.z1,F,salao,fm);
             if(x<a||x>d)piso(u,v,es.z0,es.z1,salao,fm)
          }
       }
       if(p.i===c.andar-1){
          b.caixa(0,Y+T+.0975,0,c.w,.195,c.d,claro,0,p,32);
          if(!c.apto)b.caixa(0,Y+T+.0975,0,c.w,.195,c.d,l.cor,0,null,31)
       }
       // As faces voltadas para o ambiente recebem os quatro níveis de luz.
       for(const m of p.paredes){
          const k=m.eixo?(m.z>0?1:2):(m.x>0?4:8),faceInterna=m.eixo?(m.z>0?2:1):(m.x>0?8:4);
          const destaque=m.material==='sala'&&m.h>1&&m.x*p.mir<0;
          const neutra=acabamento59?.parede??parede[(c.detalhe+p.i)%parede.length];
          const cor=acabamento59?neutra:destaque?renda57.paredes[(c.n+c.detalhe+p.i)%7]:neutra;
          const cal=acabamento59?28:0;
          if(!m.interno){
             const realce=m.material==='frente'&&m.x>0&&c.estilo%3===2;
             const telha=c.estilo===3&&!m.eixo||c.estilo===7&&m.eixo&&m.z<0;
             const pedra=(m.material==='frente'&&m.x*p.mir<0&&c.estilo%3!==1)||(m.material==='casca'&&m.eixo&&c.estilo===2);
             if(!c.apto&&!soleiras57.pano(l,p,m,b,k))b.caixa(m.x,Y+m.y,m.z,m.w,m.h,m.d,pedra?0xfff8ed:realce?l.acento:telha?0xfff5ee:l.cor,pedra?19:realce?0:telha?4:0,null,k);
             // As travessas de cada caixilho e o reboco vizinho precisam
             // compartilhar os vértices até nos cantos sob o peitoril.
             const vaos=p.vaos.filter(t=>!t.interno&&t.eixo===m.eixo&&abs(t.centro-(m.eixo?m.z:m.x))<.001);
             const ini=m.y-m.h/2,fim=m.y+m.h/2;
             const niveis=[ini,...new Set(vaos.flatMap(t=>[t.lo,t.hi]).filter(h=>h>ini+.001&&h<fim-.001)),fim].sort((a,b)=>a-b);
             const acabamento=(u,w,tom,mat)=>{
                const lado=m.eixo?m.z-Math.sign(m.z)*m.d/2:m.x-Math.sign(m.x)*m.w/2;
                const dir=faceInterna===1||faceInterna===8?1:-1;
                const vertice=(s,v)=>m.eixo?[u+dir*s*w/2,Y+v,lado,.84+.16*v/T]:[lado,Y+v,u+dir*s*w/2,.84+.16*v/T];
                for(let i=1;i<niveis.length;i++){
                   const a=niveis[i-1],d=niveis[i];
                   b.face(vertice(-1,a),vertice(1,a),vertice(1,d),vertice(-1,d),tom,mat,p)
                }
             };
             // Só as faces transversais do rebaixo ficam expostas.
             const meio=m.eixo?m.x:m.z,ext=(m.eixo?m.w:m.d)/2;
             for(const v of vaos){
                if(abs(v.u-meio)<.001){
                   if(abs(fim-v.lo)<.001)b.caixa(m.x,Y+m.y,m.z,m.w,m.h,m.d,cor,cal,p,16);
                   if(abs(ini-v.hi)<.001)b.caixa(m.x,Y+m.y,m.z,m.w,m.h,m.d,cor,cal,p,32)
                }
                for(const s of duplo){
                   if(abs(meio+s*ext-v.u+s*v.span/2)>.001)continue;
                   b.caixa(m.x,Y+v.y,m.z,m.w,v.h,m.d,cor,cal,p,(m.eixo?4:1)*(s===1?1:2))
                }
             }
             if(m.eixo&&m.z<0){
                // A mesma tinta continua nos dois lados e sobre cada vão.
                // A espessura das divisórias esconde a junta entre os ambientes.
                for(const a of p.areas58){
                   const x0=max(m.x-m.w/2,a.x0-(a.x0>-W+.001?.06:.16));
                   const x1=min(m.x+m.w/2,a.x1+(a.x1<W-.001?.06:.16));
                   if(x1-x0<.0001)continue;
                   const banho=a.uso==='banho',leito=a.uso==='casal'||a.uso==='solteiro';
                   const tom=banho?0xebf3ee:acabamento59?(leito?acabamento59[a.uso]:neutra):
                     leito?(c.n+p.i)%4===1?cor:renda57.paredes[(c.cor+(a.uso==='casal'?1:4)+p.i)%7]:0xf3e5d2;
                   acabamento((x0+x1)/2,x1-x0,tom,banho?8:leito&&acabamento59?29:cal)
                }
             }else acabamento(meio,2*ext,cor,cal);
          }else if(m.material==='sala'){
             // Compartilhar as arestas em todas as alturas de vãos. Uma
             // face alta ao lado da verga curta deixava uma fenda luminosa.
             const vaos=p.vaos.filter(v=>v.interno&&v.eixo);
             const y0=m.y-m.h/2,y1=m.y+m.h/2;
             const cortes=[y0,...new Set(vaos.map(v=>v.hi).filter(y=>y>y0+.001&&y<y1-.001)),y1].sort((a,b)=>a-b);
             const face=(s,tom,k)=>{
                const z=m.z+s*m.d/2;
                const pt=(j,y)=>[m.x+s*j*m.w/2,Y+y,z,.84+.16*y/T];
                for(let i=1;i<cortes.length;i++){
                   const a=cortes[i-1],d=cortes[i];
                   b.face(pt(-1,a),pt(1,a),pt(1,d),pt(-1,d),tom,k,p)
                }
             };
             face(1,acabamento59?acabamento59.realce:cor,acabamento59?29:cal);
             face(-1,acabamento59?neutra:cor,cal);
             // A seção transversal só é visível dentro da abertura.
             if(y0>.001)b.caixa(m.x,Y+m.y,m.z,m.w,m.h,m.d,cor,cal,p,32);
             else for(const v of vaos)for(const s of duplo){
                if(abs(m.x+s*m.w/2-v.u+s*v.span/2)>.001)continue;
                b.caixa(m.x,Y+v.y,m.z,m.w,v.h,m.d,cor,cal,p,s===1?4:8)
             }
          }else if(m.material==='ala'&&p.areas58.some(a=>a.uso==='banho'&&min(abs(a.x0-m.x),abs(a.x1-m.x))<.062)){
             const banho=p.areas58.find(a=>a.uso==='banho');
             const lado=m.x>banho.x1?8:4;
             b.caixa(m.x,Y+m.y,m.z,m.w,m.h,m.d,0xe4f4ee,8,p,lado);
             b.caixa(m.x,Y+m.y,m.z,m.w,m.h,m.d,cor,cal,p,63-lado);
          }else b.caixa(m.x,Y+m.y,m.z,m.w,m.h,m.d,cor,cal,p);
          if(m.y-m.h/2<.01&&m.h>.103){
             const roda=(s,mascara)=>{
                 // Rodapé raso nas paredes equipadas. Considerar toda a
                 // extensão de cada lado para não criar degraus nas juntas.
                 const justo=p.mobilia.some(o=>{
                     if(o.y>.094)return false;
                     const folga=m.eixo?s*(o.z-m.z)-(o.d+m.d)*.5:s*(o.x-m.x)-(o.w+m.w)*.5;
                     return folga>-.001&&folga<.011
                 });
                 const t=justo?.004:.01;
                 if(m.eixo)b.caixa(m.x,Y+.047,m.z+s*(m.d+t)*.5,m.w,.094,t,cimento,1,p,mascara|16);
                 else b.caixa(m.x+s*(m.w+t)*.5,Y+.047,m.z,t,.094,m.d,cimento,1,p,mascara|16)
             };
             const f=m.eixo?1:4;
             if(m.interno||faceInterna===f)roda(1,f);
             if(m.interno||faceInterna===f*2)roda(-1,f*2)
          }
       }
       for(const o of p.fixos){
          if(typeof salas59!=='undefined'&&salas59.suporte(c,p,o,b))continue;
          if(!o.biombo58){
             b.caixa(o.x,Y+o.y,o.z,o.w,o.h,o.d,o.mat===11?marcenaria:claro,o.mat,p);
             continue
          }
          // Trilhos contínuos e ripas com o mesmo limite externo do colisor.
          const n=10,ponta=.042,passo=(o.d-ponta)/(n-1);
          for(let j=0;j<n;j++){
             b.caixa(o.x,Y+T/2,o.z-(o.d-ponta)/2+passo*j,o.w,T-.084,ponta,j%3?0xb5794e:0x9f6844,11,p)
          }
          for(const h of [.021,T-.021])b.caixa(o.x,Y+h,o.z,o.w,.042,o.d,marco,11,p)
       }
       for(const v of p.vaos){
          const {eixo,centro,u,lo,hi,span}=v,r=span*.5,h=hi-lo;
          const borda=(x,y,z,w,h,d,cor,k,lista=b,interna=true)=>{
             const a=eixo?[x,Y+y,z,w,h,d]:[z,Y+y,x,d,h,w];
             lista.caixa(...a,cor,k,interna?p:null)
          };
          if(v.tipo==='varanda'){piso(-r,r,F,Z,5,0xefe2d0);continue}
          if(v.tipo==='sacada'){
             // Duas folhas recolhidas para fora do vão no trilho duplo
             // externo. O caminho central tem 1,212 m entre os batentes.
             piso(-r+.054,r-.054,F,Z,12,0xf4ebd9);
             const metal=0x413e39,w=r+.012;
             borda(0,hi+.019,Z+.062,4*r+.174,.068,.124,metal,13,b,false);
             borda(0,.012,Z+.081,4*r+.174,.024,.046,metal,13,b,false);
             for(const s of duplo){
                const x=s*(r+w*.5+.012),z=Z+.081;
                borda(s*(r-.027),v.y,centro,.054,h,.16,madeira,11);
                for(const t of duplo)borda(x+t*(w/2-.03),v.y,z,.06,h-.049,.039,metal,13,b,false);
                for(const y0 of [.079,h-.105])borda(x,y0,z,w-.12,.106,.039,metal,13,b,false);
                borda(x,1.01,z,w-.12,.049,.039,metal,13,b,false);
                for(const [a,b0] of [[.132,.986],[1.035,h-.158]]){
                   const f=(u,t)=>[x+u*(w/2-.06),Y+t,z];
                   jan.face(f(-1,a),f(1,a),f(1,b0),f(-1,b0),0xffffff);
                }
                const gancho=x-s*(w/2-.03);
                for(const t of [.912,1.193])borda(gancho,t,z+.049,.024,.024,.059,0xc7a16c,13,b,false);
                borda(gancho,1.0525,z+.091,.022,.315,.025,0xc7a16c,13,b,false)
             }
             borda(0,hi-.037,centro,2*r-.108,.074,.16,madeira,11);
             continue
          }
          if(v.tipo==='janela'){
             renda57.tecidosDaJanela(c,p,v,ac);
             const caixilho=c.estilo%3===0?0x866348:0x43515a;
             for(const s of duplo)borda(u+s*(r-.029),v.y,centro,.058,h,.128,caixilho,13,b,false);
             for(const y of [lo+.026,hi-.026])borda(u,y,centro,span-.116,.052,.128,caixilho,13,b,false);
             if(span>1.44)borda(u,v.y,centro+v.s*.013,.04,h-.104,.061,caixilho,13,b,false);
             const t=hi-.28;
             if(span<=1.44)borda(u,t,centro,span-.116,.034,.058,caixilho,13,b,false);
             else for(const s of duplo)borda(u+s*(r/2-.019),t,centro,r-.078,.034,.058,caixilho,13,b,false);
             // Vidraças independentes, encaixadas nos vãos sem cruzar os perfis.
             for(const [a0,a1] of span>1.44?[[u-r+.058,u-.02],[u+.02,u+r-.058]]:[[u-r+.058,u+r-.058]]){
               for(const [h0,h1] of [[lo+.052,t-.017],[t+.017,hi-.052]]){
                  const canto=(x,y)=>eixo?[x,Y+y,centro]:[centro,Y+y,x];
                  jan.face(canto(a0,h0),canto(a1,h0),canto(a1,h1),canto(a0,h1),0xffffff)
               }
             }
             borda(u,lo-.028,centro+v.s*.146,span+.132,.056,.132,0xf5e8d1,12,b,false);
             if(eixo&&v.s>0&&c.estilo%3!==1){
                const a=c.estilo%3===0?7:4;
                for(let f=0;f<a;f++)borda(u-r+.115+.077*f,v.y,centro+.153,.031,h,.146,madeira,11,ac,false)
             }
          }else{
             const principal=v.tipo==='entrada',revest=principal?0x916040:0xc59774;
             for(const s of duplo)borda(u+s*(r-.023),v.y,centro,.046,h,principal?.163:.124,revest,11);
             borda(u,hi-.027,centro,span-.092,.054,principal?.163:.124,revest,11);
             if(principal){
                // Pivô na ombreira. Porta social simples ou duas folhas no vão maior.
                const unica=span<1.2,pr=unica?span-.10:r-.056,z=Z+.004+pr*.5;
                piso(-r+.046,r-.046,F,Z,12,0xf4ebd9);
                for(const s of unica?[c.detalhe%2?1:-1]:duplo){
                   // Dobradiças de sobrepor permitem estacionar a folha junto
                   // ao batente. O puxador cava 14 mm de cada lado da madeira.
                   const x=s*(r-.017),a=Z+.004,fim=a+pr,eixo=fim-.103;
                   const folha=(ini,fim,baixo,alto,w=.052,tom=madeira,k=11)=>
                      borda(x,(baixo+alto)/2,(ini+fim)/2,w,alto-baixo,fim-ini,tom,k,ac,false);
                   folha(a,eixo-.035,.012,h-.062);
                   folha(eixo+.035,fim,.012,h-.062);
                   folha(eixo-.035,eixo+.035,.012,.923);
                   folha(eixo-.035,eixo+.035,1.257,h-.062);
                   folha(eixo-.035,eixo+.035,.923,1.257,.024,0x332b27,13);
                   for(const t of duplo){
                      const metal=(y,u,w,alt,d)=>borda(x+t*(.026-w/2),y,eixo+u,w,alt,d,0xc4a16d,13,ac,false);
                      for(const l of duplo){
                         metal(1.09,l*.0325,.014,.334,.005);
                         metal(1.09+l*.1645,0,.014,.005,.06)
                      }
                      metal(1.09,.022,.003,.324,.016)
                   }
                   for(const alt of [.225,1.135,h-.214])
                      borda(x,alt,Z+.00275,.026,.111,.0025,marco,13,ac,false);
                   for(let f=0;f<5;f++){
                      const rec=f===2?.158:.016;
                      borda(x-s*.029,.27+(h-.57)*.25*f,(a+.016+fim-rec)*.5,.006,.022,pr-.016-rec,marco,13,ac,false)
                   }
                }
             }else{
                for(const s of duplo)borda(u+s*(r-.054),v.y,centro,.016,h-.108,.071,0x593d31,3)
             }
          }
       }
       if(es&&!p.i){
         const altura=es.altura/es.passos,fundo=(es.z1-es.z0)/es.passos;
         for(let i=0;i<es.passos;i++){
            const h=(i+1)*altura,z=es.z0+fundo*(i+.5);
            b.caixa(es.x,Y+(h-.034)/2,z,es.w,h-.034,fundo,0xe2cbaf,0,p,3);
            b.caixa(es.x,Y+h-.017,z,es.w,.034,fundo,madeira,11,p,19)
         }
         const x=es.x+Math.sign(es.x)*(es.w*.5-.079);
         b.trecho([x,Y+.944,es.z0],[x,Y+es.altura+.944,es.z1],.053,.065,marco,11,p);
         for(const t of [.073,.316,.604,.854]){
             b.caixa(x+Math.sign(x)*.049,Y+.94+t*es.altura,es.z0+(es.z1-es.z0)*t,.060,.041,.063,marco,13,p)
         }
       }
       for(const [i,v] of p.luzes.entries()){
         if(T-v.y>.22)continue;
         const techo=Y+T,w=i<=2?.269:.4;
         ac.caixa(v.x,techo-.027,v.z,w,.054,w,0xf3eee4,13,p,47);
         az.caixa(v.x,techo-.056,v.z,w-.044,.004,w-.044,claro,0,p,32)
       }
       if(typeof salas59!=='undefined')salas59.cantos(c,p,b);
       renda57.interior(c,p,ac,az);
       pp=p
    }
    b.fechar('Alvenaria • '+c.id,g);
    ac.fechar('Esquadrias • '+c.id,g);
    az.fechar('Embutidos • '+c.id,g,lampada,false);
    jan.fechar('Vidros • '+c.id,g,vidro,false)
 }
 const apoios=new Map();
 // O eixo local +Z dos arquivos compactados aponta para a frente. Unir as
 // arestas que tocam o piso, inclusive os vértices separados por normais UV.
 function calcularApoios(id){
    if(apoios.has(id))return apoios.get(id);
    const {pos,ordem,n}=marcenaria56.base.get(id);
    const ilhas=new Map(),refs=new Int32Array(n).fill(-1),pais=[],pontos=[];
    let fundo=1e5,x0=1e5,x1=-1e5,z0=1e5,z1=-1e5;
    for(let i=1;i<pos.length;i+=3)fundo=min(fundo,pos[i]);
    for(let i=0;i<n;i++){
       const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];
       if(y<=.86){
          x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)
       }
       if(y>fundo+.0081)continue;
       const k=Math.round(x*1000)*8192+Math.round(z*1000);
       if(!ilhas.has(k)){
          ilhas.set(k,pontos.length);pais.push(pontos.length);pontos.push({x,z})
       }
       refs[i]=ilhas.get(k)
    }
    function grupo(i){
       while(i!==pais[i]){pais[i]=pais[pais[i]];i=pais[i]}
       return i
    }
    for(let i=0;i<ordem.length;i+=3){
       for(let j=0;j<3;j++){
          const a=refs[ordem[i+j]],b=refs[ordem[i+(j+1)%3]];
          if(a>=0&&b>=0)pais[grupo(a)]=grupo(b)
       }
    }
    const bases=new Map();
    pontos.forEach(({x,z},i)=>{
       const k=grupo(i);
       if(!bases.has(k))bases.set(k,{x0:x,x1:x,z0:z,z1:z});
       const a=bases.get(k);
       a.x0=min(a.x0,x);a.x1=max(a.x1,x);a.z0=min(a.z0,z);a.z1=max(a.z1,z)
    });
    // Sapatas e ponteiras podem ter malhas separadas para o mesmo apoio.
    const todos=[...bases.values()];
    const pes=todos.filter(a=>!todos.some(b=>a!==b&&a.x0>=b.x0&&a.x1<=b.x1&&a.z0>=b.z0&&a.z1<=b.z1));
    const dados={baixo:{x0,x1,z0,z1},fundo,pes};
    apoios.set(id,dados);return dados
 }
 // Sombra de contato da peça e de cada apoio. As medidas interpoladas são
 // locais em metros, inclusive após recortar nos limites de um tapete.
 const contato=new T.ShaderMaterial({
    name:'Contato dos móveis',transparent:true,depthWrite:false,
    vertexShader:'attribute vec4 suporte56; varying vec4 base56; varying vec2 ponto56;'+
       'void main(){base56=suporte56;ponto56=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
       varying vec4 base56;
       varying vec2 ponto56;
       void main(){
          vec2 b=base56.xy;
          float canto=.57*min(b.x,b.y);
          vec2 p=abs(ponto56)-b+canto;
          float d=length(max(p,0.))+min(max(p.x,p.y),0.)-canto;
          float t=clamp(1.-d/base56.z,0.,1.);
          gl_FragColor=vec4(.008,.005,.003,base56.w*t*t);
          #include <colorspace_fragment>
       }`
 });
 function contatos(c,p,g){
    const pos=[],uv=[],metrica=[],tri=[],W=p.w*.5-.17,F=p.d*.5-.17;
    const panos=p.tapetes.map(r=>[r.x-r.w*.5,r.x+r.w*.5,r.z-r.d*.5,r.z+r.d*.5]);
    // Abaixo do sofá ainda se nota a oclusão larga. Mesas e assentos
    // deixam mais luz passar entre os pés separados.
    for(const o of renda57.mobiliario(c,p)){
       if(o.y>.02)continue;
       const {baixo,pes}=calcularApoios(o.id),s=sin(o.yaw),c=cos(o.yaw);
       let x0=-W,x1=W,z0=-F,z1=F;
       if(o.z<p.div){
          z1=p.div-.07;
          const quarto=p.areas58.find(a=>o.x>=a.x0&&o.x<=a.x1);
          if(quarto){x0=max(x0,quarto.x0+.004);x1=min(x1,quarto.x1-.004)}
       }else z0=p.div+.07;
       // Divisórias do painel, da escada e da bancada do banho.
       for(const f of p.fixos){
          if(f.y-f.h*.5>.01)continue;
          const a=f.x-f.w*.5,b=f.x+f.w*.5,u=f.z-f.d*.5,v=f.z+f.d*.5;
          if(o.z>=u&&o.z<=v){
             if(o.x<a)x1=min(x1,a);else if(o.x>b)x0=max(x0,b)
          }else if(o.x>=a&&o.x<=b){
             if(o.z<u)z1=min(z1,u);else if(o.z>v)z0=max(z0,v)
          }
       }
       function marca(a,escala,borda,peso){
          const u=(a.x0+a.x1)*.5,v=(a.z0+a.z1)*.5;
          const x=o.x+c*u+s*v,z=o.z-s*u+c*v;
          const w=(a.x1-a.x0)*.5*escala,d=(a.z1-a.z0)*.5*escala;
          const dx=abs(c)*(w+borda)+abs(s)*(d+borda),dz=abs(s)*(w+borda)+abs(c)*(d+borda);
          const xa=max(x0,x-dx),xb=min(x1,x+dx),za=max(z0,z-dz),zb=min(z1,z+dz);
          if(xa>=xb||za>=zb)return;
          const xs=[xa,xb],zs=[za,zb];
          for(const [l,r,f,t] of panos)if(l<xb&&r>xa&&f<zb&&t>za){
             for(const k of [l,r])if(xa<k&&k<xb)xs.push(k);
             for(const k of [f,t])if(za<k&&k<zb)zs.push(k)
          }
          xs.sort((m,n)=>m-n);zs.sort((m,n)=>m-n);
          for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
             const l=xs[i-1],r=xs[i],f=zs[j-1],t=zs[j];
             if(r-l<.0001||t-f<.0001)continue;
             const mx=(l+r)*.5,mz=(f+t)*.5;
             const tecido=panos.some(([a,b,u,v])=>mx>a&&mx<b&&mz>u&&mz<v);
             const y=p.y+(tecido?.004:0)+.0008,k=pos.length/3;
             for(const [a,b] of [[l,t],[r,t],[r,f],[l,f]]){
                pos.push(a,y,b);uv.push((a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c);
                metrica.push(w,d,borda,peso)
             }
             tri.push(k,k+1,k+2,k,k+2,k+3)
          }
       }
       const aberta=(o.origem||o.id)==='mesa'||(o.origem||o.id)==='cadeira'||o.id==='banco';
       const densa=(o.origem||o.id)==='cama'||(o.origem||o.id)==='enseada'||o.id==='chaise';
       if(o.id!=='box'){
          const escala=o.id==='planta'?.36:densa?.884:aberta?.66:.77;
          const peso=densa?.356:(o.origem||o.id)==='mesa'?.166:aberta?.114:.245;
          marca(baixo,escala,aberta?.453:.352,peso)
       }
       for(const a of pes){
          const w=a.x1-a.x0,d=a.z1-a.z0,franja=min(.152,.037+.76*min(w,d));
          marca(a,.937,franja,max(w,d)>.28?.584:.539)
       }
    }
    if(!tri.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('suporte56',new T.Float32BufferAttribute(metrica,4));
    geo.setIndex(tri);geo.computeBoundingSphere();
    const obj=new T.Mesh(geo,contato);obj.renderOrder=-1;
    obj.name='Apoios • '+p.id;g.add(obj)
 }
 // Gravuras na reserva de cada moldura. Mesmo lote, orientação, recuo
 // e atlas do quadro grande. As séries combinam litoral, flora, casas
 // e estampas. As três lâminas do panorama recortam a mesma paisagem.
 const series=[[0,10,2,12],[1,6,9,13],[3,4,7,14],[5,8,11,15]];
 function gravuras(c,p,q,i,t,b,tela){
    const s=Math.round(sin(q.a)),r=Math.round(cos(q.a)),Y=p.y+q.y;
    const n=17*c.n+5*c.detalhe+Math.floor(c.detalhe/23)+2*p.i+3*i+(c.apto?3+3*c.n:0);
    const tipo=t?n%5:0,w=q.w,h=w*2/3;
    const serie=series.find(a=>a.includes(q.k)),j=serie.indexOf(q.k);
    const ponto=(u,y,d)=>[q.x+r*u+s*d,Y+y,q.z-s*u+r*d];
    const caixa=(u,y,d,x,l,e,cor,k,mask=63)=>b.caixa(...ponto(u,y,d),s?e:x,l,s?x:e,cor,k,p,mask);
    if(!tipo){
       caixa(0,0,0,w+.065,h+.065,.028,0x744f3b,11);
       tela.tela(...ponto(0,0,.016),w,h,q.a,q.k,4,4);return
    }
    const moldura=tipo===2?t.madeira:t.metal;
    if(tipo===3){
       const k=serie[0]===0?q.k:[0,2,10,12,13,8][n%6];
       // Cada seção conserva a escala da tela inteira. O vão entre
       // quadros tira a mesma fração de imagem que de largura física.
       for(const m of [-1,0,1]){
          const u=w*m/3,d=w/6-.024,e=h*(m?.402:.50);
          caixa(u,0,0,d*2+.024,e*2+.024,.028,moldura,11);
          const x=a=>(k%4+.5+.99*a/w)/4,y=a=>1-(Math.floor(k/4)+.5-.988*a/h)/4;
          const a=x(u-d),z=x(u+d),f=y(-e),g=y(e);
          tela.face(ponto(u-d,-e,.016),ponto(u+d,-e,.016),ponto(u+d,e,.016),ponto(u-d,e,.016),
             0xffffff,0,null,[a,f,z,f,z,g,a,g])
       }
       return
    }
    const fita=(u,y,l,k)=>{
       const d=l*2/3,costas=s?s>0?8:4:r>0?2:1;
       caixa(u,y,-.0015,l+.062,d+.062,.025,moldura,11);
       caixa(u,y,.0125,l+.032,d+.032,.003,t.cru,10,63^costas);
       tela.tela(...ponto(u,y,.016),l,d,q.a,serie[(j+k)%4],4,4)
    };
    const lado=n%2?1:-1;
    if(tipo===1){
       let a=0;
       for(const y of duplo)for(const x of duplo)fita(x*w*.253,y*h*.262,w*.392,a++)
    }else if(tipo===2){
       fita(-lado*w*.18,0,w*.596,0);
       for(const y of duplo)fita(lado*w*.343,y*h*.222,w*.298,y>0?1:2)
    }else{
       fita(-lado*w*.225,h*.105,w*.52,0);
       fita(lado*w*.30,-h*.13,w*.375,2)
    }
 }
 function decorar(c,p,g){
    const b=talha56.lote(),tela=talha56.lote(),a=p.y;
    const tons=typeof salas59!=='undefined'?salas59.perfil(c,p):null;
    for(const [i,q] of p.quadros.entries())gravuras(c,p,q,i,tons,b,tela);
    const x=tons?[tons.secundaria,tons.base,tons.madeira,tons.destaque]:marcenaria56.tintas[c.cor];
    for(const r of p.tapetes){
       const {w,d}=r,t=x[(r.cor+2)%4],u=x[r.cor],h=.004;
       const a0=r.x-w/2,b0=r.z-d/2;
       const pano=(l,z,f,g,cor)=>b.caixa(a0+l+f*.5,a+h*.5,b0+z+g*.5,f,h,g,cor,10,p,16);
       const modelo=(c.n+Math.floor(c.detalhe/7)+p.i+3*r.cor)%7;
       if(modelo===0||modelo===4)
          b.caixa(r.x,a+h*.5,r.z,w-.158,h,d-.158,0xfff9ef,18,p,16);
       else if(modelo===2)pano(.079,.079,w-.158,d-.158,t);
       else{
          const deitado=modelo===1||modelo===5;
          const faixa=deitado?w-.158:d-.158,compr=deitado?d-.158:w-.158;
          const padrao=modelo<4?[t,t,t,0xedddc6,u,0xedddc6,t,t,t]:
             modelo===5?[0xead2b7,t,0xead2b7,0xead2b7,0xead2b7]:[u,0xf8ead4,t,t,t,t,0xf8ead4,u];
          const n=padrao.length*(modelo===3?2:3),passo=compr/n;
          for(let i=0;i<n;i++){
             const cor=padrao[i%padrao.length],j=.079+i*passo;
             if(deitado)pano(.079,j,faixa,passo,cor);else pano(j,.079,passo,faixa,cor)
          }
       }
       for(const s of [0,1]){
          pano(0,s*(d-.079),w,.079,u);pano(s*(w-.079),.079,.079,d-.158,u)
       }
    }
    if(tons)salas59.detalhes(c,p,b,tela);
    b.fechar('Tecidos e molduras • '+p.id,g,marcenaria56.iluminado,false);
    tela.fechar('Painéis • '+p.id,g,jardim56.quadros(),false);
    contatos(c,p,g)
 }
 return {corpo,decorar,vidro}
})();
