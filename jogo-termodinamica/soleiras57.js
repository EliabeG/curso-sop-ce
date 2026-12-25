'use strict';
// Desenho da frente de rua, sem sólidos soltos no caminho até a porta.
// Cotas em metros no referencial da planta. Vidros e paredes permanecem em interiores56.
const soleiras57=(()=>{
 const {min,max,abs,ceil,floor,PI,cos,sin}=Math;
 const lados=[-1,1],branco=0xfff7e8,aco=0x485153,cobre=0xc88754;
 // As famílias definem o partido, não uma cor fixa para o bairro inteiro.
 // 0/2 têm frontão, 4/7 têm beiral de telha virado para o passeio e as
 // demais fecham a cobertura com platibanda. Todas as cores são sRGB.
 const familias=[
   [0xefd6ab,0x8fb6a7,0xc1d4da,0xecd0bd,0xc18c57],
   [0xe9c999,0x99c1b6,0xe6a889,0x92b7cc,0xf4e5c6],
   [0xc2d5b7,0xe8d8b5,0xeab088,0xe8e2c9,0x9ebbb7],
   [0xe7e0ce,0xddd6cf,0xd7d1c1,0xb6c3c1,0xf3ece3],
   [0xedb798,0xc0d2d4,0xf3d6a0,0xcdd9bf,0x89aba0],
   [0xd3e5d3,0xcbcac3,0xe0ddcd,0xf8dec4,0xcfdee6],
   [0xddd9d0,0xf7efe5,0xe9e1d1,0xebe1dc,0xc7d1d5],
   [0xbbceb7,0xeeb18a,0xf1dbad,0xd1d8d9,0xdac2aa],
   [0xc5d8d6,0xefd8ac,0xe4c5aa,0xe2e3ce,0xc3d4dc]
 ];
 const pintura=[0x285656,0x39685f,0x355467,0x6f4640,0x4c5651];
 const barro=[0x9a5338,0xb46743,0x8d543b,0xb05e45,0x9e5a3d];
 const verniz=[0x9c643e,0x955534,0x734326,0xb48150,0x8a5131];
 const ficha=new WeakMap();
 function perfil(l){
    if(ficha.has(l))return ficha.get(l);
    const {c}=l,e=c.estilo;
    const n=(c.detalhe*17+7*c.modelo+c.n*5+9*c.cor)%23807,i=n%5,j=(floor(n/5)+c.cor)%5;
    const madeira=verniz[j],cor=familias[e][i],moderno=e===3||e===6;
    const borda=moderno?[0x4c5250,0x454f53,0x6c5d50,0x56625c,0x434546][i]:
       e===2||e===7?madeira:e===5||e===8?[0x955336,0x677b7d,0x366672,0xa26648,0x427061][j]:pintura[i];
    const faixa=e===0||e===1||e===4?0xf8eedd:e===3?0xe4dbce:e===5||e===8?borda:madeira;
    const estilo={e,n,i,j,cor,borda,madeira,faixa,barro:barro[j],moderno,
       grade:(j+2*e)%4,reboco:e===1||e===4,esq:n%2?1:-1};
    ficha.set(l,estilo);return estilo
 }
 // A face exterior usa exatamente os limites da parede que circunda cada
 // vão. Não sobrepomos painéis decorativos ao plano da parede. Mudanças
 // de tinta, juntas e envelhecimento compartilham o próprio revestimento.
 function pano(l,p,m,b){
    const {c}=l,t=perfil(l),e=t.e;
    const X=c.w/2,H=p.h,frente=m.material==='frente',s=Math.sign(m.eixo?m.z:m.x);
    const plano=m.eixo?m.z+s*m.d/2:m.x+s*m.w/2;
    const u=m.eixo?m.x:m.z,raio=(m.eixo?m.w:m.d)/2,a=u-raio,f=u+raio;
    const lo=m.y-m.h/2,hi=m.y+m.h/2;
    const entrada=p.vaos.find(v=>v.tipo==='entrada'||v.tipo==='sacada');
    const corte=entrada?entrada.span/2:0;
    const rodape=p.i?0:Math.min(.43,[.31,.24,.42,.22,.39,.33,.20,.29,.23][e]+.018*t.i);
    const friso=e===7||e===0?0xb38a67:t.moderno?0x989793:t.borda;
    const lado=frente&&u*t.esq<0,centro=frente&&abs(u)<l.portico+.07;
    const foco=frente&&abs(u)>corte+.04&&!p.i;
    const linhas=[lo,hi],colunas=[a,f],vazado=lo>.001||hi<H-.001;
    const cortar=(v,x,y,z)=>{if(x>y+.002&&x<z-.002&&!v.some(t=>abs(t-x)<.002))v.push(x)};
    const horizontal=x=>cortar(linhas,x,lo,hi);
    if(!p.i){
       horizontal(rodape);horizontal(rodape-.036);
       if(frente)horizontal(.083)
    }
    // Os painéis da mesma fachada têm cortes nos mesmos níveis. Se uma
    // ombreira subdivide a borda do painel vizinho sem o mesmo vértice,
    // o rasterizador pode mostrar um fio de luz em frente à alvenaria.
    const vaos=p.vaos.filter(v=>!v.interno&&v.eixo===m.eixo&&v.s===s);
    for(const v of vaos){
       horizontal(v.lo);horizontal(v.hi);
       if(frente){horizontal(v.lo-.135);horizontal(v.hi+.122)}
    }
    if(frente){
       horizontal(H-.24);
       const r=frente&&vazado?.11:.142;
       if(raio>.27){cortar(colunas,a+r,a,f);cortar(colunas,f-r,a,f)}
       // Fim da faixa sombreada pela marquise.
       if(!p.i)for(const k of lados){
          cortar(colunas,k*(l.portico-.073),a,f);cortar(colunas,k*(l.portico+.19),a,f)
       }
    }else horizontal(H-.23);
    linhas.sort((a,b)=>a-b);colunas.sort((a,b)=>a-b);
    function ponto(x,y){
       const v=max(0,1-(H-y)/.25),emBaixo=max(0,1-y/(p.i?.13:.43));
       let luz=1-(p.i?.066:.225)*emBaixo-.137*v;
       if(frente){
          // A sombra na quina da janela continua dos dois lados da
          // mesma aresta. A linha vertical não atravessa o rodapé.
          for(const o of vaos){
             const dj=abs(x-o.x)-o.span/2;
             if(dj<.018&&dj>-.018&&y>o.lo-.001&&y<o.hi+.001)luz*=.908;
             if(dj<=.001&&o.lo>0&&abs(y-o.lo)<.001)luz*=.756;
             if(dj<=.001&&abs(y-o.hi)<.001)luz*=.855
          }
          if(!p.i){
             const alpendre=min(1,max(0,(l.portico+.19-abs(x))/.263));
             luz*=1-alpendre*(.09+.21*y/H+.122*v);
             if(y<.02)luz*=.79;
          }
       }
       return m.eixo?[x,p.y+y,plano,luz]:[plano,p.y+y,x,luz]
    }
    for(let i=1;i<linhas.length;i++){
       const b0=linhas[i-1],b1=linhas[i],y=(b0+b1)/2;
       let cor=t.cor,k=0;
       if(y<rodape-.036){
          k=t.moderno?12:e===7?4:e===0||e===4?8:1;
          cor=k===8?0xffefd1:k===4?0xe3c7b1:friso
       }else if(y<rodape){
          cor=0xc9b49a;k=12
       }else if(foco&&e===3&&lado){cor=0xfff8e8;k=19}
       else if(foco&&e===6&&!lado){cor=t.madeira;k=11}
       else if(frente&&e===8&&lado){cor=0xf9e8cf;k=8}
       else if(frente&&e===5&&!lado&&u){cor=0xf4e7cf;k=19}
       else if(frente&&e===1&&p.i){cor=(t.i%2)?0xf0e2c8:t.cor}
       else if(frente&&(e===7||e===4)&&lado&&!p.i){cor=0xf8e4ca;k=4}
       else if(frente&&e===2&&centro&&!p.i&&t.j%2){cor=0xfce3be;k=3}
       for(let j=1;j<colunas.length;j++){
          const i0=(m.eixo?s:-s)>0?j-1:j,x0=colunas[i0],x1=colunas[2*j-i0-1];
          b.face(ponto(x0,b0),ponto(x1,b0),ponto(x1,b1),ponto(x0,b1),cor,k)
       }
    }
    return true
 }
 function frente(l,b,az,base){
    const {c}=l,X=c.w*.5,Z=c.d*.5,h=c.h,Y=c.cota,k=c.detalhe,t=perfil(l);
    const {madeira,borda,faixa,barro,e}=t;
    const terreo=c.pisos[0],porta=terreo.vaos.find(v=>v.tipo==='entrada'),r=porta.span*.5;
    const superior=h-.178,lintel=porta.hi,verga=min(.079,superior-lintel-.004);
    const cornija=t.moderno?borda:e===0||e===1||e===4?branco:madeira;
    const guarnicao=min(.078,.057+.005*t.j);
    // A verga acompanha a altura livre da folha. O painel vazado do
    // alpendre ocupa apenas o pano disponível acima do conjunto de entrada.
    if(verga>.004)b.caixa(0,Y+lintel+verga/2,Z+.044,porta.span+2*guarnicao+.048,verga,.088,cornija,11,null,61);
    for(const s of lados){
       b.caixa(s*(r+guarnicao*.5+.015),Y+lintel/2,Z+.03,guarnicao,lintel,.06,cornija,11,null,61);
       b.caixa(s*(r+guarnicao*.5+.015),Y+.102,Z+.073,guarnicao+.008,.204,.026,0xe4cdad,12,null,61)
    }
    const alto=lintel+verga;
    if(superior-alto>.095){
       const w=porta.span-.008,dh=superior-alto-.007;
       b.caixa(0,Y+alto+dh/2,Z+.009,w,dh,.018,0x382d26,11,null,61);
       if(t.moderno||e===5){
          const q=ceil(dh/.068);
          for(let j=0;j<q;j++)b.caixa(0,Y+alto+dh*(j+.5)/q,Z+.039,w,dh*.54/q,.042,madeira,11,null,61)
       }else{
          const q=ceil(w/.098);
          for(let j=0;j<q;j++)b.caixa(w*((j+.5)/q-.5),Y+alto+dh*.5,Z+.04,w*.39/q,dh,.044,t.borda,11,null,61)
       }
    }
    // Arandelas com base comum às duas distâncias. O botão da
    // campainha fica no lado de abrir da porta de uma folha.
    const ladoBotao=c.detalhe%2?-1:1;
    for(const s of lados){
       const v=terreo.vaos.find(v=>v.tipo==='janela'&&v.eixo&&v.s>0&&v.x*s>0);
       const margem=v?abs(v.x)-v.span/2-r:X-r;
       const x=s*(r+margem*.5+.009),a=Y+min(1.902,lintel-.22);
       if(margem<.328)continue;
       if(s===ladoBotao){
          b.caixa(x,Y+1.322,Z+.015,.082,.148,.03,borda,13,null,61);
          b.caixa(x,Y+1.349,Z+.031,.063,.04,.002,0xc7baa2,12,null,61);
          b.caixa(x,Y+1.292,Z+.037,.032,.029,.014,cobre,13,null,61)
       }
       if(t.moderno&&s===ladoBotao)continue;
       const largo=e===5||e===7;
       base.caixa(x,a,Z+.026,.115,.259,.052,borda,13,null,61);
       az.caixa(x,a,Z+.092,.087,.187,.08,branco,0,null,13);
       for(const f of lados)base.caixa(x,a+f*.111,Z+.109,.127,.035,.114,borda,13,null,63);
       if(largo||t.j%3===0){
          for(const i of lados)base.caixa(x+i*.05,a,Z+.137,.009,.187,.009,cobre,13,null,15)
       }
    }
    for(const p of c.pisos){
       for(const v of p.vaos){
          if(!v.eixo||v.tipo!=='janela'||v.s<0)continue;
          const a=v.x,w=v.span,y=p.y+v.hi,z=p.y+v.lo;
          const s=Math.sign(a),externo=X-abs(a)-w/2,interno=abs(a)-w/2;
          const ombreira=min(.069,externo-.008,interno-(p.i?1.413:r+.086));
          if(ombreira<.014)continue;
          const cor=e===0||e===4||e===1?branco:t.moderno?borda:madeira;
          for(const j of lados)b.caixa(a+j*(w+ombreira)*.5,(z+y)*.5,Z+.026,ombreira,y-z,.052,cor,11,null,61);
          b.caixa(a,y+.036,Z+.036,w+2*ombreira,.072,.072,cor,11,null,61);
          // Madeira e ferragens ficam afastadas do peitoril em pedra. Evita
          // a antiga colisão dos tirantes com o acabamento das ombreiras.
          const avanco=min(externo-.028,interno-(p.i?1.419:r+.12),.211);
          const livre=p.i||interno>l.portico+.183+avanco;
          const folga=Hlivre(p,v);
          const sol=(t.j+e+(p.i?1:0))%5;
          if(livre&&avanco>.126&&folga>.217&&sol===3){
             const prof=.486+.023*(k%5),n=2*ceil(w/.404)+1,dx=(w+.19)/n;
             const ponto=(x,d)=>[x,y+.192-d*.47,Z+d];
             for(let i=0;i<n;i++){
                const x=a+dx*(i-n*.5),tom=i%2?branco:borda;
                const A=ponto(x,0),B=ponto(x,prof),C=ponto(x+dx,prof),D=ponto(x+dx,0);
                b.face(A,B,C,D,tom,10);b.face(D,C,B,A,tom,10);
                b.caixa(x+dx*.5,C[1]-.04,C[2],dx,.08,.014,tom,10,null,51)
             }
             for(const j of lados){
                const u=a+j*(w*.5+.098);
                b.caixa(u,y-.222,Z+.016,.041,.094,.032,aco,13,null,61);
                b.trecho([u,y-.222,Z+.032],[u,y+.16-prof*.47,Z+prof-.007],.021,.021,aco,13)
             }
          }else if(livre&&avanco>.078&&folga>.2&&sol!==1){
             const prof=.315+.037*t.i,dim=w+2*avanco-.038;
             const tom=t.moderno||e===1?branco:madeira;
             b.caixa(a,y+.139,Z+prof*.5,dim,.082,prof,tom,t.moderno?1:11,null,61);
             b.caixa(a,y+.136,Z+prof+.015,dim+.036,.064,.03,t.moderno?borda:t.barro,13,null,61);
             if(!t.moderno){
                const n=ceil(w/.348);
                for(let i=0;i<n;i++)b.caixa(a+((i+.5)/n-.5)*w,y+.068,Z+.079+prof*.38,.036,.06,prof*.76,madeira,11,null,47)
             }
          }
          // Venezianas recolhidas na face externa, sempre fora do vidro.
          if((e===0||e===4||e===7||e===2||sol===1)&&externo>.44){
             const u=min(.4,externo-.211),x=a+s*(w/2+.137+u/2),tam=y-z;
             b.caixa(x,(z+y)*.5,Z+.017,u,tam,.034,borda,11,null,61);
             for(const j of lados)b.caixa(x+j*(u/2-.019),(z+y)*.5,Z+.049,.038,tam,.03,faixa,11,null,61);
             const n=ceil(tam/.093);
             for(let j=0;j<n;j++){
                const cy=z+tam/n*(j+.5);
                b.caixa(x,cy,Z+.045,u-.076,tam*.69/n,.022,t.moderno?madeira:borda,11,null,61)
             }
          }
       }
       function Hlivre(p,v){return p.h-v.hi}
       // Friso das lajes, com pingadeira dobrada. O pano central fica
       // reservado à marquise, inclusive quando há acesso ao piso superior.
       const largura=X-l.portico-.153,u=X-largura*.5;
       if(largura>.14){
          for(const s of lados){
             b.caixa(s*u,p.y+h+.086,Z+.029,largura,.151,.058,t.moderno?0xe1dbd1:faixa,1,null,61);
             b.caixa(s*u,p.y+h+.174,Z+.044,largura,.025,.088,borda,13,null,61)
          }
       }
    }
    // Quadro de ventilação da cumeeira. Aletas alojadas dentro da moldura.
    const topo=Y+c.andar*(h+.195);
    if(e===0||e===2){
       const w=.908+.093*t.j,y=topo+.45;
       b.caixa(0,y,Z+.018,w,.468,.036,0x503421,11,null,61);
       for(let j=0;j<6;j++)b.caixa(0,y+.073*(j-2.5),Z+.068,w-.094,.039,.064,borda,11,null,61);
       for(const s of lados){
          b.caixa(s*(w-.046)/2,y,Z+.058,.046,.468,.044,cornija,11,null,61);
          b.caixa(0,y+s*.257,Z+.046,w+.078,.046,.092,cornija,11,null,61)
       }
    }else if(c.telhado<.8){
       const h=.361+.041*(e%3),y=topo+.142+h/2;
       if(e===1){
          // Platibanda escalonada, molduras finas e três sulcos centrais.
          const w=2*l.portico+.27;
          for(const s of lados){
             for(let i=0;i<2;i++)b.caixa(s*(X+w*.5)*.5,y+(i===0?-.052:.055),Z+.036,X-w*.5-.06,.034,.072,i?faixa:borda,1,null,61);
          }
          b.caixa(0,y,Z+.051,w,h-.016,.102,borda,0,null,61);
          for(let i=-1;i<=1;i++)b.caixa(i*.189,y,Z+.126,.087,h*(i?.59:.86),.048,faixa,12,null,61)
       }else if(t.moderno){
          const n=ceil((c.w-.16)/1.31);
          for(let j=1;j<n;j++)b.caixa((j/n-.5)*(c.w-.16),y,Z+.006,.014,h-.022,.012,0x444342,13,null,61);
          const x=t.esq*(X-.549);
          for(let j=-1;j<=1;j++)b.caixa(x+j*.131,y,Z+.044,.082,h-.011,.088,madeira,11,null,61)
       }else{
          // Losangos de cerâmica. As faces laterais e o interior do
          // orifício preservam a espessura do barro contra a luz baixa.
          const n=ceil((c.w-.354)/.44),d=(c.w-.354)/n;
          for(let i=0;i<n;i++){
             const x=d*(i+.5-n*.5),R=min(d,h-.04),f=R*.483,r=R*.298;
             const mat=t.i%2?barro:branco;
             const pt=(j,u,z)=>[x+cos(j*PI/2)*u,y+sin(j*PI/2)*u,Z+z];
             for(let j=0;j<4;j++){
                const a=pt(j,f,.078),b0=pt(j+1,f,.078),p=pt(j+1,r,.078),q=pt(j,r,.078);
                b.face(a,b0,p,q,mat,0);b.face(pt(j,f,0),pt(j+1,f,0),b0,a,mat,0);
                b.face(q,p,pt(j+1,r,0),pt(j,r,0),mat,0)
             }
          }
       }
    }
 }
 return {frente,perfil,pano}
})();
